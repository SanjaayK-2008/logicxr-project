using System;
using System.Collections.Generic;
using UnityEngine;
using LogicXR.Core;

namespace LogicXR.Debugging
{
    [Serializable]
    public class AnalyzerChannel
    {
        public int ChannelIndex;
        public string PinId;
        public string Label;
        public List<SignalState> WaveformSamples = new List<SignalState>();
    }

    /// <summary>
    /// Multi-channel logic analyzer oscilloscope.
    /// Captures temporal signal waveforms at each simulation step to render timing diagrams in XR.
    /// </summary>
    public class LogicAnalyzerProbe : MonoBehaviour
    {
        [SerializeField] private int m_MaxHistorySamples = 64;
        [SerializeField] private List<AnalyzerChannel> m_Channels = new List<AnalyzerChannel>();

        public IReadOnlyList<AnalyzerChannel> Channels => m_Channels;
        public int MaxHistorySamples => m_MaxHistorySamples;

        public event Action OnWaveformsUpdated;

        public void AttachPinToChannel(int channelIndex, string pinId, string label)
        {
            var channel = m_Channels.Find(c => c.ChannelIndex == channelIndex);
            if (channel == null)
            {
                channel = new AnalyzerChannel { ChannelIndex = channelIndex };
                m_Channels.Add(channel);
            }

            channel.PinId = pinId;
            channel.Label = label;
            channel.WaveformSamples.Clear();
        }

        public void CaptureSample()
        {
            if (CircuitManager.Instance == null || CircuitManager.Instance.ActiveModel == null) return;
            var model = CircuitManager.Instance.ActiveModel;

            foreach (var ch in m_Channels)
            {
                SignalState sample = SignalState.HighZ;
                var pin = model.FindPin(ch.PinId);
                if (pin != null)
                {
                    sample = pin.CurrentState;
                }

                ch.WaveformSamples.Add(sample);
                if (ch.WaveformSamples.Count > m_MaxHistorySamples)
                {
                    ch.WaveformSamples.RemoveAt(0);
                }
            }

            OnWaveformsUpdated?.Invoke();
        }

        public void ResetAllChannels()
        {
            foreach (var ch in m_Channels)
            {
                ch.WaveformSamples.Clear();
            }
            OnWaveformsUpdated?.Invoke();
        }
    }
}
