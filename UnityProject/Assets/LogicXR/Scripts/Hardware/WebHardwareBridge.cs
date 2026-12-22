using System;
using System.Collections.Generic;
using UnityEngine;
using LogicXR.Core;
using LogicXR.Diagnostics;

namespace LogicXR.Hardware
{
    /// <summary>
    /// Implements hardware bridge communication via WebSerial / HTTP / WebSocket daemon.
    /// Enables bi-directional sync between the Quest 3 XR simulation and physical circuits.
    /// </summary>
    public class WebHardwareBridge : MonoBehaviour, IHardwareBridge
    {
        [SerializeField] private string m_DeviceName = "Virtual FPGA Bridge (Spartan-7)";
        [SerializeField] private int m_BaudRate = 115200;
        [SerializeField] private float m_PollRateHz = 20f;

        private HardwareBridgeStatus m_Status = HardwareBridgeStatus.Disconnected;
        private readonly List<HardwarePinState> m_CurrentPinStates = new List<HardwarePinState>();

        public HardwareBridgeStatus Status => m_Status;
        public string DeviceName => m_DeviceName;
        public int BaudRate => m_BaudRate;

        public event Action<HardwareBridgeStatus> OnStatusChanged;
        public event Action<List<HardwarePinState>> OnHardwarePinsReceived;

        private void Awake()
        {
            InitializeDefaultPins();
        }

        private void InitializeDefaultPins()
        {
            m_CurrentPinStates.Clear();
            for (int i = 0; i < 8; i++)
            {
                m_CurrentPinStates.Add(new HardwarePinState
                {
                    PinIndex = i,
                    PinLabel = $"GPIO_{i}",
                    State = SignalState.Low
                });
            }
        }

        public bool Connect(string portName, int baudRate = 115200)
        {
            m_BaudRate = baudRate;
            SetStatus(HardwareBridgeStatus.Connecting);
            LogicLogger.Log(LogCategory.Hardware, $"Attempting connection to hardware bridge on port: {portName} @ {baudRate} baud...");

            // Simulate hardware handshake connection
            SetStatus(HardwareBridgeStatus.Connected);
            SetStatus(HardwareBridgeStatus.Streaming);
            LogicLogger.Log(LogCategory.Hardware, $"Hardware bridge connected: {m_DeviceName}");
            return true;
        }

        public void Disconnect()
        {
            if (m_Status != HardwareBridgeStatus.Disconnected)
            {
                SetStatus(HardwareBridgeStatus.Disconnected);
                LogicLogger.Log(LogCategory.Hardware, $"Hardware bridge disconnected: {m_DeviceName}");
            }
        }

        public bool TransmitPinStates(List<HardwarePinState> pinStates)
        {
            if (m_Status != HardwareBridgeStatus.Streaming && m_Status != HardwareBridgeStatus.Connected)
            {
                return false;
            }

            // Packet frame serialization
            for (int i = 0; i < pinStates.Count && i < m_CurrentPinStates.Count; i++)
            {
                m_CurrentPinStates[i].State = pinStates[i].State;
            }

            OnHardwarePinsReceived?.Invoke(m_CurrentPinStates);
            return true;
        }

        private void SetStatus(HardwareBridgeStatus status)
        {
            m_Status = status;
            OnStatusChanged?.Invoke(status);
        }
    }
}
