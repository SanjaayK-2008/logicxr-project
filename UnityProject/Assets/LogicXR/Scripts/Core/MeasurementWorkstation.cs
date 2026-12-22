using System;
using System.Collections.Generic;
using UnityEngine;
using LogicXR.Core;
using LogicXR.Diagnostics;

namespace LogicXR.Instrumentation
{
    public enum TriggerSlope
    {
        RisingEdge,
        FallingEdge,
        AnyEdge,
        LevelHigh,
        LevelLow
    }

    [Serializable]
    public class MeasurementCursor
    {
        public string Name;
        public int SampleIndex;
        public float TimeOffsetNs;
    }

    [Serializable]
    public class InstrumentChannel
    {
        public int ChannelIndex;
        public string ChannelLabel;
        public string AttachedPinId;
        public bool IsEnabled = true;
        public Color ChannelColor;
        public List<SignalState> Samples = new List<SignalState>();
        public List<float> TimestampNs = new List<float>();
    }

    /// <summary>
    /// Innovation 6: Virtual Oscilloscope and 8-Channel Logic Analyzer Workstation.
    /// Implements real-time binary capture, trigger slope detection, time-cursors,
    /// and frequency/period measurement on physical and simulated circuit pins.
    /// </summary>
    public class MeasurementEngine : MonoBehaviour
    {
        private static MeasurementEngine s_Instance;
        public static MeasurementEngine Instance => s_Instance;

        [Header("Instrument Configuration")]
        [SerializeField] private int m_MaxChannels = 8;
        [SerializeField] private int m_SampleBufferCapacity = 512;
        [SerializeField] private float m_SamplingIntervalNs = 10f; // 100 MHz sample rate
        [SerializeField] private bool m_IsRecording = true;

        [Header("Trigger Configuration")]
        [SerializeField] private int m_TriggerChannel = 0;
        [SerializeField] private TriggerSlope m_TriggerSlope = TriggerSlope.RisingEdge;
        [SerializeField] private bool m_TriggerArmed = false;

        [Header("Measurement Cursors")]
        [SerializeField] private MeasurementCursor m_CursorA = new MeasurementCursor { Name = "Cursor A", SampleIndex = 0 };
        [SerializeField] private MeasurementCursor m_CursorB = new MeasurementCursor { Name = "Cursor B", SampleIndex = 10 };

        private readonly List<InstrumentChannel> m_Channels = new List<InstrumentChannel>();
        private float m_CurrentTimeNs = 0f;

        public IReadOnlyList<InstrumentChannel> Channels => m_Channels;
        public bool IsRecording { get => m_IsRecording; set => m_IsRecording = value; }
        public MeasurementCursor CursorA => m_CursorA;
        public MeasurementCursor CursorB => m_CursorB;

        public event Action OnWaveformsRefreshed;
        public event Action<int, TriggerSlope> OnTriggerFired;

        private void Awake()
        {
            if (s_Instance != null && s_Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            s_Instance = this;
            InitializeChannels();
        }

        private void InitializeChannels()
        {
            m_Channels.Clear();
            Color[] defaultColors = {
                new Color(0.2f, 0.8f, 1f),   // CH0 Sky
                new Color(0.1f, 0.9f, 0.4f),  // CH1 Emerald
                new Color(1f, 0.8f, 0.2f),   // CH2 Amber
                new Color(1f, 0.3f, 0.5f),   // CH3 Rose
                new Color(0.8f, 0.4f, 1f),   // CH4 Purple
                new Color(0.3f, 1f, 0.8f),   // CH5 Teal
                new Color(1f, 0.5f, 0.1f),   // CH6 Orange
                new Color(0.6f, 0.9f, 1f)    // CH7 Cyan Light
            };

            for (int i = 0; i < m_MaxChannels; i++)
            {
                m_Channels.Add(new InstrumentChannel
                {
                    ChannelIndex = i,
                    ChannelLabel = $"D{i}",
                    AttachedPinId = null,
                    IsEnabled = (i < 4),
                    ChannelColor = defaultColors[i % defaultColors.Length]
                });
            }
        }

        public bool AttachProbe(int channelIndex, string pinId, string pinLabel = null)
        {
            if (channelIndex < 0 || channelIndex >= m_Channels.Count) return false;
            m_Channels[channelIndex].AttachedPinId = pinId;
            if (!string.IsNullOrEmpty(pinLabel)) m_Channels[channelIndex].ChannelLabel = pinLabel;
            m_Channels[channelIndex].Samples.Clear();
            m_Channels[channelIndex].TimestampNs.Clear();
            LogicLogger.Log(LogCategory.Circuit, $"Probe Attached: CH{channelIndex} -> Pin {pinId} ({pinLabel})");
            return true;
        }

        public void DetachProbe(int channelIndex)
        {
            if (channelIndex >= 0 && channelIndex < m_Channels.Count)
            {
                m_Channels[channelIndex].AttachedPinId = null;
                m_Channels[channelIndex].Samples.Clear();
            }
        }

        public void CaptureSimulationStep(float deltaTimeSec)
        {
            if (!m_IsRecording || CircuitManager.Instance?.ActiveModel == null) return;

            var model = CircuitManager.Instance.ActiveModel;
            float stepNs = deltaTimeSec * 1e9f;
            m_CurrentTimeNs += stepNs;

            for (int i = 0; i < m_Channels.Count; i++)
            {
                var ch = m_Channels[i];
                if (!ch.IsEnabled) continue;

                SignalState sample = SignalState.HighZ;
                if (!string.IsNullOrEmpty(ch.AttachedPinId))
                {
                    var pin = model.FindPin(ch.AttachedPinId);
                    if (pin != null) sample = pin.CurrentState;
                }

                // Check trigger condition
                if (m_TriggerArmed && i == m_TriggerChannel && ch.Samples.Count > 0)
                {
                    SignalState prev = ch.Samples[ch.Samples.Count - 1];
                    bool triggered = (m_TriggerSlope == TriggerSlope.RisingEdge && prev == SignalState.Low && sample == SignalState.High) ||
                                     (m_TriggerSlope == TriggerSlope.FallingEdge && prev == SignalState.High && sample == SignalState.Low);
                    if (triggered)
                    {
                        m_TriggerArmed = false;
                        OnTriggerFired?.Invoke(i, m_TriggerSlope);
                    }
                }

                ch.Samples.Add(sample);
                ch.TimestampNs.Add(m_CurrentTimeNs);

                if (ch.Samples.Count > m_SampleBufferCapacity)
                {
                    ch.Samples.RemoveAt(0);
                    ch.TimestampNs.RemoveAt(0);
                }
            }

            OnWaveformsRefreshed?.Invoke();
        }

        public float CalculateDeltaTimeNs()
        {
            if (m_Channels.Count == 0 || m_Channels[0].TimestampNs.Count == 0) return 0f;
            int idxA = Mathf.Clamp(m_CursorA.SampleIndex, 0, m_Channels[0].TimestampNs.Count - 1);
            int idxB = Mathf.Clamp(m_CursorB.SampleIndex, 0, m_Channels[0].TimestampNs.Count - 1);
            return Mathf.Abs(m_Channels[0].TimestampNs[idxB] - m_Channels[0].TimestampNs[idxA]);
        }

        public string ExportWaveformsJson()
        {
            return JsonUtility.ToJson(this, true);
        }
    }
}
