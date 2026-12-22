using System;
using System.Collections.Generic;
using UnityEngine;
using LogicXR.Core;
using LogicXR.Diagnostics;

namespace LogicXR.TimeTravel
{
    [Serializable]
    public class PinStateSnapshot
    {
        public string PinId;
        public SignalState State;
    }

    [Serializable]
    public class CircuitStateSnapshot
    {
        public int FrameIndex;
        public float TimestampSeconds;
        public List<PinStateSnapshot> PinStates = new List<PinStateSnapshot>();
        public List<string> ChangedPinIds = new List<string>();
        public string Description;
    }

    /// <summary>
    /// Innovation 8: Deterministic Time-Travel Signal Replay Engine.
    /// Captures full-depth circuit state histories. Enables frame-by-frame forward and backward scrubbing,
    /// isolation of the exact first unexpected signal transition, and non-destructive post-mortem debugging.
    /// </summary>
    public class TimeTravelReplayEngine : MonoBehaviour
    {
        private static TimeTravelReplayEngine s_Instance;
        public static TimeTravelReplayEngine Instance => s_Instance;

        [Header("Timeline Controls")]
        [SerializeField] private bool m_IsRecording = true;
        [SerializeField] private bool m_IsReplaying = false;
        [SerializeField] private int m_CurrentTimelineIndex = 0;
        [SerializeField] private int m_MaxHistoryFrames = 256;

        private readonly List<CircuitStateSnapshot> m_History = new List<CircuitStateSnapshot>();

        public IReadOnlyList<CircuitStateSnapshot> History => m_History;
        public int CurrentTimelineIndex => m_CurrentTimelineIndex;
        public bool IsReplaying => m_IsReplaying;
        public bool IsRecording { get => m_IsRecording; set => m_IsRecording = value; }

        public event Action<CircuitStateSnapshot, int> OnSnapshotRestored;
        public event Action<int> OnFirstAnomalyDetected;

        private void Awake()
        {
            if (s_Instance != null && s_Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            s_Instance = this;
        }

        public void RecordCurrentState(int frame, string description = "")
        {
            if (!m_IsRecording || m_IsReplaying || CircuitManager.Instance?.ActiveModel == null) return;

            var model = CircuitManager.Instance.ActiveModel;
            var snapshot = new CircuitStateSnapshot
            {
                FrameIndex = frame,
                TimestampSeconds = Time.time,
                Description = description
            };

            foreach (var node in model.Nodes.Values)
            {
                foreach (var pin in node.InputPins)
                {
                    snapshot.PinStates.Add(new PinStateSnapshot { PinId = pin.Id, State = pin.CurrentState });
                }
                foreach (var pin in node.OutputPins)
                {
                    snapshot.PinStates.Add(new PinStateSnapshot { PinId = pin.Id, State = pin.CurrentState });
                }
            }

            // Identify changed pins relative to prior snapshot
            if (m_History.Count > 0)
            {
                var prev = m_History[m_History.Count - 1];
                for (int i = 0; i < snapshot.PinStates.Count && i < prev.PinStates.Count; i++)
                {
                    if (snapshot.PinStates[i].State != prev.PinStates[i].State)
                    {
                        snapshot.ChangedPinIds.Add(snapshot.PinStates[i].PinId);
                    }
                }
            }

            m_History.Add(snapshot);
            if (m_History.Count > m_MaxHistoryFrames)
            {
                m_History.RemoveAt(0);
            }

            m_CurrentTimelineIndex = m_History.Count - 1;
        }

        public void SeekToFrame(int historyIndex)
        {
            if (m_History.Count == 0 || CircuitManager.Instance?.ActiveModel == null) return;

            m_CurrentTimelineIndex = Mathf.Clamp(historyIndex, 0, m_History.Count - 1);
            m_IsReplaying = true;

            var snapshot = m_History[m_CurrentTimelineIndex];
            var model = CircuitManager.Instance.ActiveModel;

            // Non-destructively apply snapshot pin states for visual inspection
            foreach (var pinState in snapshot.PinStates)
            {
                var pin = model.FindPin(pinState.PinId);
                if (pin != null)
                {
                    pin.SetState(pinState.State);
                }
            }

            OnSnapshotRestored?.Invoke(snapshot, m_CurrentTimelineIndex);
            LogicLogger.Log(LogCategory.Circuit, $"Time Travel: Restored snapshot @ Frame #{snapshot.FrameIndex} (T={snapshot.TimestampSeconds:F2}s)");
        }

        public void StepBackward()
        {
            if (m_CurrentTimelineIndex > 0)
            {
                SeekToFrame(m_CurrentTimelineIndex - 1);
            }
        }

        public void StepForward()
        {
            if (m_CurrentTimelineIndex < m_History.Count - 1)
            {
                SeekToFrame(m_CurrentTimelineIndex + 1);
            }
        }

        public void ResumeLiveSimulation()
        {
            m_IsReplaying = false;
            if (CircuitManager.Instance?.ActiveModel != null)
            {
                CircuitManager.Instance.ActiveModel.EvaluateCircuit();
            }
            LogicLogger.Log(LogCategory.Circuit, "Time Travel: Resumed live simulation.");
        }

        public int LocateFirstAnomaly(Func<CircuitStateSnapshot, bool> anomalyPredicate)
        {
            for (int i = 0; i < m_History.Count; i++)
            {
                if (anomalyPredicate(m_History[i]))
                {
                    OnFirstAnomalyDetected?.Invoke(i);
                    SeekToFrame(i);
                    return i;
                }
            }
            return -1;
        }

        public void ClearHistory()
        {
            m_History.Clear();
            m_CurrentTimelineIndex = 0;
            m_IsReplaying = false;
        }
    }
}
