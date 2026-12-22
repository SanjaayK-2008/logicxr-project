using System;
using System.Collections.Generic;
using UnityEngine;

namespace LogicXR.Core
{
    public enum OutputNodeType
    {
        LEDProbe,
        SevenSegmentDisplay,
        OscilloscopeProbe,
        AudioLogicBeeper
    }

    /// <summary>
    /// Represents an observable sink for digital signals in the XR laboratory.
    /// Drives visual LED emissions, 7-segment decoded patterns, oscilloscope traces, and audio cues.
    /// </summary>
    [Serializable]
    public class OutputNode : LogicNode
    {
        [SerializeField] private OutputNodeType m_OutputType;
        [SerializeField] private SignalState m_ObservedState = SignalState.Low;
        [SerializeField] private int m_SampleCapacity = 256;

        private readonly List<SignalState> m_WaveformHistory = new List<SignalState>();

        public OutputNodeType OutputType => m_OutputType;
        public SignalState ObservedState => m_ObservedState;
        public IReadOnlyList<SignalState> WaveformHistory => m_WaveformHistory;

        public LogicPin InputPin => m_InputPins.Count > 0 ? m_InputPins[0] : null;

        public event Action<OutputNode, SignalState> OnObservedStateChanged;

        public OutputNode(string id, OutputNodeType outputType, Vector3 position, string label = null)
            : base(id, string.IsNullOrEmpty(label) ? outputType.ToString() : label, position)
        {
            m_OutputType = outputType;
            AddInputPin(new LogicPin($"{Id}_in", "IN", PinDirection.Input));
        }

        public override bool Evaluate()
        {
            if (InputPin == null) return false;

            SignalState incoming = InputPin.CurrentState;
            bool changed = (m_ObservedState != incoming);
            m_ObservedState = incoming;

            // Record into waveform sample history for logic analyzer
            m_WaveformHistory.Add(incoming);
            if (m_WaveformHistory.Count > m_SampleCapacity)
            {
                m_WaveformHistory.RemoveAt(0);
            }

            if (changed)
            {
                OnObservedStateChanged?.Invoke(this, m_ObservedState);
            }

            ClearDirty();
            NotifyEvaluated();
            return changed;
        }

        public void ClearHistory()
        {
            m_WaveformHistory.Clear();
        }
    }
}
