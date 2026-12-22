using LogicXR.Core;

namespace LogicXR.Events
{
    public interface ICircuitEvent { }

    public readonly struct NodeAddedEvent : ICircuitEvent
    {
        public readonly LogicNode Node;
        public NodeAddedEvent(LogicNode node) => Node = node;
    }

    public readonly struct NodeRemovedEvent : ICircuitEvent
    {
        public readonly string NodeId;
        public NodeRemovedEvent(string nodeId) => NodeId = nodeId;
    }

    public readonly struct WireConnectedEvent : ICircuitEvent
    {
        public readonly LogicWire Wire;
        public WireConnectedEvent(LogicWire wire) => Wire = wire;
    }

    public readonly struct WireRemovedEvent : ICircuitEvent
    {
        public readonly string WireId;
        public WireRemovedEvent(string wireId) => WireId = wireId;
    }

    public readonly struct CircuitEvaluatedEvent : ICircuitEvent
    {
        public readonly int FrameNumber;
        public readonly int DeltaCyclesUsed;
        public CircuitEvaluatedEvent(int frame, int cycles)
        {
            FrameNumber = frame;
            DeltaCyclesUsed = cycles;
        }
    }

    public readonly struct CircuitResetEvent : ICircuitEvent { }

    public readonly struct SimulationModeChangedEvent : ICircuitEvent
    {
        public readonly SimulationMode NewMode;
        public SimulationModeChangedEvent(SimulationMode mode) => NewMode = mode;
    }

    public readonly struct PinStateChangedEvent : ICircuitEvent
    {
        public readonly string PinId;
        public readonly SignalState NewState;
        public PinStateChangedEvent(string pinId, SignalState newState)
        {
            PinId = pinId;
            NewState = newState;
        }
    }

    public readonly struct FaultInjectedEvent : ICircuitEvent
    {
        public readonly string ElementId;
        public readonly WireFault Fault;
        public FaultInjectedEvent(string elementId, WireFault fault)
        {
            ElementId = elementId;
            Fault = fault;
        }
    }
}
