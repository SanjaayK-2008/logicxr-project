using System;
using UnityEngine;

namespace LogicXR.Core
{
    public enum InputNodeType
    {
        ToggleSwitch,
        MomentaryButton,
        ClockGenerator,
        ConstantHigh,
        ConstantLow
    }

    /// <summary>
    /// Represents an interactive source of digital logic signals in the XR laboratory.
    /// Can be manipulated via VR controller poke/pinch, desktop mouse click, or automated testbenches.
    /// </summary>
    [Serializable]
    public class InputNode : LogicNode
    {
        [SerializeField] private InputNodeType m_InputType;
        [SerializeField] private SignalState m_ManualState = SignalState.Low;
        [SerializeField] private float m_ClockFrequencyHz = 1.0f;

        private float m_ClockTimer = 0f;

        public InputNodeType InputType => m_InputType;
        public SignalState ManualState => m_ManualState;
        public float ClockFrequencyHz { get => m_ClockFrequencyHz; set => m_ClockFrequencyHz = value; }

        public LogicPin OutputPin => m_OutputPins.Count > 0 ? m_OutputPins[0] : null;

        public InputNode(string id, InputNodeType inputType, Vector3 position, string label = null)
            : base(id, string.IsNullOrEmpty(label) ? inputType.ToString() : label, position)
        {
            m_InputType = inputType;
            AddOutputPin(new LogicPin($"{Id}_out", "OUT", PinDirection.Output));

            if (inputType == InputNodeType.ConstantHigh)
            {
                m_ManualState = SignalState.High;
                OutputPin.SetState(SignalState.High);
            }
            else if (inputType == InputNodeType.ConstantLow)
            {
                m_ManualState = SignalState.Low;
                OutputPin.SetState(SignalState.Low);
            }
        }

        public void SetManualState(SignalState state)
        {
            if (m_InputType == InputNodeType.ConstantHigh || m_InputType == InputNodeType.ConstantLow) return;
            m_ManualState = state;
            MarkDirty();
        }

        public void Toggle()
        {
            SetManualState(m_ManualState == SignalState.High ? SignalState.Low : SignalState.High);
        }

        public void TickClock(float deltaTime)
        {
            if (m_InputType != InputNodeType.ClockGenerator || m_ClockFrequencyHz <= 0.001f) return;

            m_ClockTimer += deltaTime;
            float period = 1.0f / m_ClockFrequencyHz;
            float halfPeriod = period * 0.5f;

            SignalState targetClockState = (m_ClockTimer % period) < halfPeriod ? SignalState.High : SignalState.Low;
            if (targetClockState != m_ManualState)
            {
                m_ManualState = targetClockState;
                MarkDirty();
            }
        }

        public override bool Evaluate()
        {
            if (OutputPin == null) return false;
            bool changed = OutputPin.SetState(m_ManualState);
            ClearDirty();
            NotifyEvaluated();
            return changed;
        }
    }
}
