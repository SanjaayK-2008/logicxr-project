using System;
using UnityEngine;

namespace LogicXR.Config
{
    public enum TargetXRDevice
    {
        MetaQuest3,
        MetaQuest3S,
        OpenXRGenericHeadset,
        DesktopSimulatorOnly
    }

    /// <summary>
    /// Central ScriptableObject configuration for the LogicXR project.
    /// Configures simulation timing, device profiles, physics thresholds, and network endpoints.
    /// </summary>
    [CreateAssetMenu(fileName = "LogicXRConfig", menuName = "LogicXR/Project Configuration")]
    public class LogicXRConfig : ScriptableObject
    {
        [Header("Target Platform & Hardware")]
        public TargetXRDevice TargetDevice = TargetXRDevice.MetaQuest3;
        public bool EnableHandTracking = true;
        public bool EnablePassthroughMR = true;

        [Header("Simulation Engine")]
        [Range(1, 1000)] public int MaxDeltaCycles = 64;
        [Range(1f, 100f)] public float DefaultClockHz = 10f;
        public float GatePropagationDelayNs = 5.0f;
        public float WireDelayNs = 2.0f;

        [Header("Cloud & Backend")]
        public string BackendApiUrl = "http://localhost:8000";
        public float AutoSyncIntervalSeconds = 30f;
        public bool OfflineModeFallback = true;

        [Header("Audio & Haptics")]
        public bool EnableHapticFeedback = true;
        public float LogicProbeAudioVolume = 0.8f;
        public float HighFrequencyPitchHz = 880f;
        public float LowFrequencyPitchHz = 220f;
    }
}
