using System;
using UnityEngine;

namespace LogicXR.Core
{
    public enum WireFault
    {
        None,
        StuckAt0,
        StuckAt1,
        OpenCircuit,
        HighResistance
    }

    /// <summary>
    /// Represents a digital connection net between an output pin and one or more input pins.
    /// Handles signal propagation, configurable delay, and debugging fault injection.
    /// </summary>
    [Serializable]
    public class LogicWire
    {
        [SerializeField] private string m_Id;
        [SerializeField] private string m_SourcePinId;
        [SerializeField] private string m_TargetPinId;
        [SerializeField] private SignalState m_SignalState = SignalState.Low;
        [SerializeField] private float m_PropagationDelayNs = 2.0f;
        [SerializeField] private WireFault m_InjectedFault = WireFault.None;

        public string Id => m_Id;
        public string SourcePinId => m_SourcePinId;
        public string TargetPinId => m_TargetPinId;
        public SignalState SignalState => m_SignalState;
        public float PropagationDelayNs => m_PropagationDelayNs;
        public WireFault InjectedFault => m_InjectedFault;

        public event Action<LogicWire, SignalState> OnSignalTransmitted;
        public event Action<LogicWire, WireFault> OnFaultStateChanged;

        public LogicWire(string id, string sourcePinId, string targetPinId, float delayNs = 2.0f)
        {
            m_Id = string.IsNullOrEmpty(id) ? Guid.NewGuid().ToString() : id;
            m_SourcePinId = sourcePinId;
            m_TargetPinId = targetPinId;
            m_PropagationDelayNs = delayNs;
            m_SignalState = SignalState.Low;
            m_InjectedFault = WireFault.None;
        }

        public SignalState TransmitSignal(SignalState sourceState)
        {
            // Apply debugging fault injection model
            SignalState transmittedState = m_InjectedFault switch
            {
                WireFault.StuckAt0 => SignalState.Low,
                WireFault.StuckAt1 => SignalState.High,
                WireFault.OpenCircuit => SignalState.HighZ,
                _ => sourceState
            };

            m_SignalState = transmittedState;
            OnSignalTransmitted?.Invoke(this, transmittedState);
            return transmittedState;
        }

        public void SetFault(WireFault fault)
        {
            m_InjectedFault = fault;
            OnFaultStateChanged?.Invoke(this, fault);
        }

        public void ClearFault()
        {
            SetFault(WireFault.None);
        }
    }
}
