using System;
using System.Collections.Generic;
using LogicXR.Core;

namespace LogicXR.Hardware
{
    public enum HardwareBridgeStatus
    {
        Disconnected,
        Connecting,
        Connected,
        Streaming,
        Error
    }

    [Serializable]
    public class HardwarePinState
    {
        public int PinIndex;
        public string PinLabel;
        public SignalState State;
    }

    /// <summary>
    /// Extensible interface for physical FPGA (Xilinx Spartan/Artix, Intel Cyclone),
    /// Arduino/ESP32, logic analyzers, and virtual hardware emulators.
    /// </summary>
    public interface IHardwareBridge
    {
        HardwareBridgeStatus Status { get; }
        string DeviceName { get; }
        int BaudRate { get; }

        event Action<HardwareBridgeStatus> OnStatusChanged;
        event Action<List<HardwarePinState>> OnHardwarePinsReceived;

        bool Connect(string portName, int baudRate = 115200);
        void Disconnect();
        bool TransmitPinStates(List<HardwarePinState> pinStates);
    }
}
