using System;
using System.Collections.Generic;
using UnityEngine;
using LogicXR.Core;
using LogicXR.Diagnostics;

namespace LogicXR.Timing
{
    public enum HazardType
    {
        None,
        Static1Hazard,  // Expected 1, transiently drops to 0
        Static0Hazard,  // Expected 0, transiently blips to 1
        DynamicHazard,  // Multiple transitions before settling
        SetupViolation, // Data toggled within setup window before clock edge
        HoldViolation   // Data toggled within hold window after clock edge
    }

    [Serializable]
    public class DetectedGlitch
    {
        public string PinId;
        public float TimestampNs;
        public float DurationNs;
        public HazardType Type;
        public string Description;
    }

    /// <summary>
    /// Innovation 9: Propagation Delay & Dynamic Timing Analysis Laboratory.
    /// Simulates nanosecond-scale gate inertial delays, signal path skew,
    /// dynamic hazards/glitches, and setup/hold timing violations on sequential flip-flops.
    /// </summary>
    public class TimingAnalysisEngine : MonoBehaviour
    {
        private static TimingAnalysisEngine s_Instance;
        public static TimingAnalysisEngine Instance => s_Instance;

        [Header("Delay Parameters")]
        [SerializeField] private float m_DefaultGateDelayTplhNs = 5.0f; // Low-to-High delay
        [SerializeField] private float m_DefaultGateDelayTphlNs = 4.5f; // High-to-Low delay
        [SerializeField] private float m_WireDelayPerUnitNs = 1.5f;
        [SerializeField] private float m_SetupWindowNs = 2.0f;
        [SerializeField] private float m_HoldWindowNs = 1.5f;

        private readonly List<DetectedGlitch> m_GlitchLog = new List<DetectedGlitch>();
        private readonly Dictionary<string, float> m_LastTransitionTimes = new Dictionary<string, float>();

        public IReadOnlyList<DetectedGlitch> GlitchLog => m_GlitchLog;
        public float DefaultGateDelayTplhNs { get => m_DefaultGateDelayTplhNs; set => m_DefaultGateDelayTplhNs = value; }
        public float DefaultGateDelayTphlNs { get => m_DefaultGateDelayTphlNs; set => m_DefaultGateDelayTphlNs = value; }

        public event Action<DetectedGlitch> OnGlitchDetected;

        private void Awake()
        {
            if (s_Instance != null && s_Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            s_Instance = this;
        }

        public void RegisterSignalTransition(string pinId, SignalState fromState, SignalState toState, float currentTimeNs)
        {
            if (m_LastTransitionTimes.TryGetValue(pinId, out float lastTime))
            {
                float deltaNs = currentTimeNs - lastTime;
                // If a signal transitions twice within a window shorter than the gate propagation delay, a hazard/glitch occurred
                if (deltaNs > 0.01f && deltaNs < Mathf.Min(m_DefaultGateDelayTplhNs, m_DefaultGateDelayTphlNs))
                {
                    HazardType hType = (toState == SignalState.High) ? HazardType.Static0Hazard : HazardType.Static1Hazard;
                    var glitch = new DetectedGlitch
                    {
                        PinId = pinId,
                        TimestampNs = currentTimeNs,
                        DurationNs = deltaNs,
                        Type = hType,
                        Description = $"Transient {hType} detected: {deltaNs:F2}ns spike on pin {pinId}"
                    };
                    m_GlitchLog.Add(glitch);
                    OnGlitchDetected?.Invoke(glitch);
                    LogicLogger.LogWarning(LogCategory.Circuit, glitch.Description);
                }
            }

            m_LastTransitionTimes[pinId] = currentTimeNs;
        }

        public bool CheckSetupHoldViolation(string dPinId, string clkPinId, float clkEdgeTimeNs, float dTransitionTimeNs)
        {
            float diff = clkEdgeTimeNs - dTransitionTimeNs;

            // Setup violation: Data changed within setup window before clock edge
            if (diff >= 0f && diff < m_SetupWindowNs)
            {
                var glitch = new DetectedGlitch
                {
                    PinId = dPinId,
                    TimestampNs = clkEdgeTimeNs,
                    DurationNs = diff,
                    Type = HazardType.SetupViolation,
                    Description = $"Setup Violation: Data toggled {diff:F2}ns before clock edge (Min setup = {m_SetupWindowNs}ns)"
                };
                m_GlitchLog.Add(glitch);
                OnGlitchDetected?.Invoke(glitch);
                return true;
            }

            // Hold violation: Data changed within hold window after clock edge
            float holdDiff = dTransitionTimeNs - clkEdgeTimeNs;
            if (holdDiff >= 0f && holdDiff < m_HoldWindowNs)
            {
                var glitch = new DetectedGlitch
                {
                    PinId = dPinId,
                    TimestampNs = dTransitionTimeNs,
                    DurationNs = holdDiff,
                    Type = HazardType.HoldViolation,
                    Description = $"Hold Violation: Data toggled {holdDiff:F2}ns after clock edge (Min hold = {m_HoldWindowNs}ns)"
                };
                m_GlitchLog.Add(glitch);
                OnGlitchDetected?.Invoke(glitch);
                return true;
            }

            return false;
        }

        public void ClearLog()
        {
            m_GlitchLog.Clear();
            m_LastTransitionTimes.Clear();
        }
    }
}
