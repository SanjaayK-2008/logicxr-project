using System;
using System.Collections.Generic;
using UnityEngine;

namespace LogicXR.Core
{
    /// <summary>
    /// Pure graph-based mathematical circuit model.
    /// Acts as the single source of truth for all digital logic evaluation in LogicXR.
    /// Independent of Unity GameObjects, XR transforms, or visual meshes.
    /// </summary>
    [Serializable]
    public class CircuitModel
    {
        private readonly Dictionary<string, LogicNode> m_Nodes = new Dictionary<string, LogicNode>();
        private readonly Dictionary<string, LogicWire> m_Wires = new Dictionary<string, LogicWire>();
        private readonly Dictionary<string, LogicPin> m_PinRegistry = new Dictionary<string, LogicPin>();

        [SerializeField] private int m_MaxDeltaCycles = 64;
        private int m_CurrentEvaluationCycle = 0;

        public IReadOnlyDictionary<string, LogicNode> Nodes => m_Nodes;
        public IReadOnlyDictionary<string, LogicWire> Wires => m_Wires;
        public int NodeCount => m_Nodes.Count;
        public int WireCount => m_Wires.Count;
        public int MaxDeltaCycles { get => m_MaxDeltaCycles; set => m_MaxDeltaCycles = value; }

        public event Action<LogicNode> OnNodeAdded;
        public event Action<string> OnNodeRemoved;
        public event Action<LogicWire> OnWireAdded;
        public event Action<string> OnWireRemoved;
        public event Action<CircuitModel> OnCircuitEvaluated;
        public event Action<string> OnEvaluationWarning;

        public CircuitModel(int maxDeltaCycles = 64)
        {
            m_MaxDeltaCycles = maxDeltaCycles;
        }

        public bool AddNode(LogicNode node)
        {
            if (node == null || m_Nodes.ContainsKey(node.Id)) return false;

            m_Nodes.Add(node.Id, node);
            node.BindCircuitModel(this);

            // Register all node pins into pin lookup
            foreach (var pin in node.InputPins)
            {
                m_PinRegistry[pin.Id] = pin;
            }
            foreach (var pin in node.OutputPins)
            {
                m_PinRegistry[pin.Id] = pin;
            }

            node.MarkDirty();
            OnNodeAdded?.Invoke(node);
            return true;
        }

        public bool RemoveNode(string nodeId)
        {
            if (!m_Nodes.TryGetValue(nodeId, out var node)) return false;

            // Remove associated wires first
            List<string> wiresToRemove = new List<string>();
            foreach (var wire in m_Wires.Values)
            {
                if (IsPinOwnedByNode(wire.SourcePinId, nodeId) || IsPinOwnedByNode(wire.TargetPinId, nodeId))
                {
                    wiresToRemove.Add(wire.Id);
                }
            }

            foreach (var wireId in wiresToRemove)
            {
                RemoveWire(wireId);
            }

            // Unregister pins
            foreach (var pin in node.InputPins) m_PinRegistry.Remove(pin.Id);
            foreach (var pin in node.OutputPins) m_PinRegistry.Remove(pin.Id);

            m_Nodes.Remove(nodeId);
            OnNodeRemoved?.Invoke(nodeId);
            return true;
        }

        public bool AddWire(string sourcePinId, string targetPinId, out LogicWire createdWire, float delayNs = 2.0f)
        {
            createdWire = null;

            if (!m_PinRegistry.TryGetValue(sourcePinId, out var srcPin) ||
                !m_PinRegistry.TryGetValue(targetPinId, out var tgtPin))
            {
                OnEvaluationWarning?.Invoke($"Cannot create wire: pins {sourcePinId} or {targetPinId} not found.");
                return false;
            }

            // Source must be Output or Bidirectional, Target must be Input or Bidirectional
            if (srcPin.Direction == PinDirection.Input || tgtPin.Direction == PinDirection.Output)
            {
                OnEvaluationWarning?.Invoke($"Invalid wire direction: {srcPin.Direction} -> {tgtPin.Direction}");
                return false;
            }

            // Prevent duplicate wires between exact same pins
            foreach (var existing in m_Wires.Values)
            {
                if (existing.SourcePinId == sourcePinId && existing.TargetPinId == targetPinId)
                {
                    return false;
                }
            }

            string wireId = Guid.NewGuid().ToString();
            createdWire = new LogicWire(wireId, sourcePinId, targetPinId, delayNs);

            if (!srcPin.ConnectWire(wireId) || !tgtPin.ConnectWire(wireId))
            {
                return false;
            }

            m_Wires.Add(wireId, createdWire);

            // Mark receiving node dirty
            if (tgtPin.OwnerNode != null)
            {
                tgtPin.OwnerNode.MarkDirty();
            }

            OnWireAdded?.Invoke(createdWire);
            return true;
        }

        public bool RemoveWire(string wireId)
        {
            if (!m_Wires.TryGetValue(wireId, out var wire)) return false;

            if (m_PinRegistry.TryGetValue(wire.SourcePinId, out var srcPin))
            {
                srcPin.DisconnectWire(wireId);
            }
            if (m_PinRegistry.TryGetValue(wire.TargetPinId, out var tgtPin))
            {
                tgtPin.DisconnectWire(wireId);
                tgtPin.SetState(SignalState.HighZ);
                if (tgtPin.OwnerNode != null)
                {
                    tgtPin.OwnerNode.MarkDirty();
                }
            }

            m_Wires.Remove(wireId);
            OnWireRemoved?.Invoke(wireId);
            return true;
        }

        public LogicPin FindPin(string pinId)
        {
            m_PinRegistry.TryGetValue(pinId, out var pin);
            return pin;
        }

        public LogicNode FindNode(string nodeId)
        {
            m_Nodes.TryGetValue(nodeId, out var node);
            return node;
        }

        private bool IsPinOwnedByNode(string pinId, string nodeId)
        {
            if (m_PinRegistry.TryGetValue(pinId, out var pin) && pin.OwnerNode != null)
            {
                return pin.OwnerNode.Id == nodeId;
            }
            return false;
        }

        /// <summary>
        /// Executes an event-driven delta cycle evaluation loop.
        /// Continues propagating changed signals until electrical equilibrium is reached,
        /// or until MaxDeltaCycles is exceeded (oscillation / race condition detection).
        /// </summary>
        public int EvaluateCircuit()
        {
            m_CurrentEvaluationCycle++;
            int deltaCycle = 0;
            bool networkChanged = true;

            while (networkChanged && deltaCycle < m_MaxDeltaCycles)
            {
                networkChanged = false;
                deltaCycle++;

                // 1. Propagate signals across all wires
                foreach (var wire in m_Wires.Values)
                {
                    if (m_PinRegistry.TryGetValue(wire.SourcePinId, out var srcPin) &&
                        m_PinRegistry.TryGetValue(wire.TargetPinId, out var tgtPin))
                    {
                        SignalState propagated = wire.TransmitSignal(srcPin.CurrentState);
                        if (tgtPin.CurrentState != propagated)
                        {
                            tgtPin.SetState(propagated);
                            if (tgtPin.OwnerNode != null)
                            {
                                tgtPin.OwnerNode.MarkDirty();
                                networkChanged = true;
                            }
                        }
                    }
                }

                // 2. Evaluate all dirty nodes
                List<LogicNode> dirtySnapshot = new List<LogicNode>();
                foreach (var node in m_Nodes.Values)
                {
                    if (node.IsDirty)
                    {
                        dirtySnapshot.Add(node);
                    }
                }

                foreach (var node in dirtySnapshot)
                {
                    bool outputChanged = node.Evaluate();
                    if (outputChanged)
                    {
                        networkChanged = true;
                    }
                }
            }

            if (deltaCycle >= m_MaxDeltaCycles)
            {
                OnEvaluationWarning?.Invoke($"Circuit evaluation oscillation detected: exceeded {m_MaxDeltaCycles} delta cycles.");
            }

            OnCircuitEvaluated?.Invoke(this);
            return deltaCycle;
        }

        public void Clear()
        {
            List<string> wireIds = new List<string>(m_Wires.Keys);
            foreach (var wid in wireIds) RemoveWire(wid);

            List<string> nodeIds = new List<string>(m_Nodes.Keys);
            foreach (var nid in nodeIds) RemoveNode(nid);

            m_Nodes.Clear();
            m_Wires.Clear();
            m_PinRegistry.Clear();
        }
    }
}
