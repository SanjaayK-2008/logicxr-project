using System;

namespace LogicXR.Core
{
    /// <summary>
    /// Represents the four-state + contention logic model used by LogicXR.
    /// Ensures that physical/visual simulation never compromises digital truth.
    /// </summary>
    [Serializable]
    public enum SignalState
    {
        Low = 0,         // Logical 0 (GND)
        High = 1,        // Logical 1 (VCC / 3.3V / 5V)
        HighZ = 2,       // High impedance / Disconnected / Floating
        Contention = 3,  // Error: Bus contention (e.g. Low and High driven simultaneously)
        Unknown = 4      // Uninitialized / Meta-stable state
    }

    public static class SignalStateExtensions
    {
        public static bool ToBool(this SignalState state)
        {
            return state == SignalState.High;
        }

        public static SignalState FromBool(bool value)
        {
            return value ? SignalState.High : SignalState.Low;
        }

        public static bool IsDeterministic(this SignalState state)
        {
            return state == SignalState.Low || state == SignalState.High;
        }

        public static SignalState Invert(this SignalState state)
        {
            return state switch
            {
                SignalState.Low => SignalState.High,
                SignalState.High => SignalState.Low,
                SignalState.HighZ => SignalState.HighZ,
                SignalState.Contention => SignalState.Contention,
                _ => SignalState.Unknown
            };
        }

        /// <summary>
        /// Resolves two driving signals on a shared wire net.
        /// Resolves tri-state drivers or flags bus contention errors.
        /// </summary>
        public static SignalState ResolveWiredAnd(SignalState a, SignalState b)
        {
            if (a == SignalState.HighZ) return b;
            if (b == SignalState.HighZ) return a;
            if (a == b) return a;
            return SignalState.Contention;
        }
    }

    [Serializable]
    public enum PinDirection
    {
        Input,
        Output,
        Bidirectional
    }

    [Serializable]
    public enum PinType
    {
        StandardDigital,
        Clock,
        ActiveLowEnable,
        PowerVCC,
        GroundGND,
        Bus
    }
}
