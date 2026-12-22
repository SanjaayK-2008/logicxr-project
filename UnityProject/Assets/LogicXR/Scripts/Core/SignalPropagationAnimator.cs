using System;
using System.Collections.Generic;
using UnityEngine;
using LogicXR.Core;
using LogicXR.Events;

namespace LogicXR.Visualization
{
    [Serializable]
    public class WirePropagationPulse
    {
        public string WireId;
        public Vector3 StartPoint;
        public Vector3 EndPoint;
        public SignalState State;
        public float Progress;      // 0.0 to 1.0
        public float Speed;         // Units per second
        public Color PulseColor;
    }

    /// <summary>
    /// Innovation 3: Live Signal Propagation Simulator.
    /// Animates physical wave transitions along wire nets, intermediate IC pins,
    /// and multi-stage cascaded digital gates. Strictly derived from CircuitModel events.
    /// </summary>
    public class SignalPropagationAnimator : MonoBehaviour
    {
        private static SignalPropagationAnimator s_Instance;
        public static SignalPropagationAnimator Instance => s_Instance;

        [Header("Animation Settings")]
        [SerializeField] private float m_PropagationSpeed = 4.0f; // Metres per second
        [SerializeField] private bool m_EnablePulses = true;
        [SerializeField] private Color m_HighColor = new Color(0.06f, 0.72f, 0.51f, 1f); // Emerald
        [SerializeField] private Color m_LowColor = new Color(0.01f, 0.52f, 0.78f, 1f);  // Cyan
        [SerializeField] private Color m_HighZColor = new Color(0.39f, 0.45f, 0.54f, 1f); // Gray
        [SerializeField] private Color m_ContentionColor = new Color(0.94f, 0.27f, 0.27f, 1f); // Red

        private readonly List<WirePropagationPulse> m_ActivePulses = new List<WirePropagationPulse>();
        private readonly Queue<WirePropagationPulse> m_PulsePool = new Queue<WirePropagationPulse>();

        public IReadOnlyList<WirePropagationPulse> ActivePulses => m_ActivePulses;
        public float PropagationSpeed { get => m_PropagationSpeed; set => m_PropagationSpeed = Mathf.Max(0.1f, value); }

        public event Action<WirePropagationPulse> OnPulseCompleted;

        private void Awake()
        {
            if (s_Instance != null && s_Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            s_Instance = this;

            // Prewarm pulse pool
            for (int i = 0; i < 32; i++)
            {
                m_PulsePool.Enqueue(new WirePropagationPulse());
            }
        }

        private void OnEnable()
        {
            EventBus.Subscribe<WireConnectedEvent>(HandleWireConnected);
            EventBus.Subscribe<CircuitEvaluatedEvent>(HandleCircuitEvaluated);
        }

        private void OnDisable()
        {
            EventBus.Unsubscribe<WireConnectedEvent>(HandleWireConnected);
            EventBus.Unsubscribe<CircuitEvaluatedEvent>(HandleCircuitEvaluated);
        }

        private void Update()
        {
            if (!m_EnablePulses || m_ActivePulses.Count == 0) return;

            float dt = Time.deltaTime;
            for (int i = m_ActivePulses.Count - 1; i >= 0; i--)
            {
                var pulse = m_ActivePulses[i];
                pulse.Progress += pulse.Speed * dt;

                if (pulse.Progress >= 1.0f)
                {
                    OnPulseCompleted?.Invoke(pulse);
                    m_ActivePulses.RemoveAt(i);
                    m_PulsePool.Enqueue(pulse);
                }
            }
        }

        public void SpawnSignalPulse(string wireId, Vector3 start, Vector3 end, SignalState state)
        {
            WirePropagationPulse pulse = (m_PulsePool.Count > 0) ? m_PulsePool.Dequeue() : new WirePropagationPulse();
            pulse.WireId = wireId;
            pulse.StartPoint = start;
            pulse.EndPoint = end;
            pulse.State = state;
            pulse.Progress = 0f;
            float distance = Vector3.Distance(start, end);
            pulse.Speed = m_PropagationSpeed / Mathf.Max(0.1f, distance);
            pulse.PulseColor = GetSignalColor(state);

            m_ActivePulses.Add(pulse);
        }

        public Color GetSignalColor(SignalState state)
        {
            return state switch
            {
                SignalState.High => m_HighColor,
                SignalState.Low => m_LowColor,
                SignalState.HighZ => m_HighZColor,
                SignalState.Contention => m_ContentionColor,
                _ => m_HighZColor
            };
        }

        private void HandleWireConnected(WireConnectedEvent e)
        {
            // Trigger visual pulse when a new wire is connected
            SpawnSignalPulse(e.Wire.Id, Vector3.zero, Vector3.forward, e.Wire.SignalState);
        }

        private void HandleCircuitEvaluated(CircuitEvaluatedEvent e)
        {
            // Circuit evaluated step
        }
    }
}
