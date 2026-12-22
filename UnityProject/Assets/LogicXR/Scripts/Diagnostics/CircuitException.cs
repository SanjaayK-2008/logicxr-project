using System;

namespace LogicXR.Diagnostics
{
    public class CircuitException : Exception
    {
        public string ElementId { get; }

        public CircuitException(string message) : base(message) { }

        public CircuitException(string message, string elementId) : base($"[Element:{elementId}] {message}")
        {
            ElementId = elementId;
        }

        public CircuitException(string message, Exception innerException) : base(message, innerException) { }
    }

    public class BusContentionException : CircuitException
    {
        public BusContentionException(string pinId) : base($"Bus contention detected on pin {pinId}. Multiple contradictory low-impedance drivers.", pinId) { }
    }

    public class CircuitCycleLimitException : CircuitException
    {
        public CircuitCycleLimitException(int maxCycles) : base($"Circuit evaluation loop exceeded maximum threshold ({maxCycles} cycles). Probable unstable feedback loop or hazard.") { }
    }
}
