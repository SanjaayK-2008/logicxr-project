using System;
using System.Collections.Generic;
using UnityEngine;

namespace LogicXR.Core
{
    /// <summary>
    /// Represents a single digital I/O pin on a logic gate, IC, or breadboard tie-point.
    /// Manages connections, current state, and fan-out constraints.
    /// </summary>
    [Serializable]
    public class LogicPin
    {
        [SerializeField] private string m_Id;
        [SerializeField] private string m_Name;
        [SerializeField] private PinDirection m_Direction;
        [SerializeField] private PinType m_PinType;
        [SerializeField] private SignalState m_CurrentState = SignalState.HighZ;
        [SerializeField] private int m_MaxFanOut = 10;
        [SerializeField] private List<string> m_ConnectedWireIds = new List<string>();

        // Non-serialized logical parent reference
        [NonSerialized] private LogicNode m_OwnerNode;

        public string Id => m_Id;
        public string Name => m_Name;
        public PinDirection Direction => m_Direction;
        public PinType PinType => m_PinType;
        public SignalState CurrentState => m_CurrentState;
        public int MaxFanOut => m_MaxFanOut;
        public IReadOnlyList<string> ConnectedWireIds => m_ConnectedWireIds;
        public LogicNode OwnerNode => m_OwnerNode;

        public event Action<LogicPin, SignalState> OnPinStateChanged;

        public LogicPin(string id, string name, PinDirection direction, PinType pinType = PinType.StandardDigital, int maxFanOut = 10)
        {
            m_Id = string.IsNullOrEmpty(id) ? Guid.NewGuid().ToString() : id;
            m_Name = name;
            m_Direction = direction;
            m_PinType = pinType;
            m_MaxFanOut = maxFanOut;
            m_CurrentState = (direction == PinDirection.Input) ? SignalState.HighZ : SignalState.Low;
        }

        public void BindOwner(LogicNode owner)
        {
            m_OwnerNode = owner;
        }

        public bool SetState(SignalState newState)
        {
            if (m_CurrentState == newState) return false;
            m_CurrentState = newState;
            OnPinStateChanged?.Invoke(this, newState);
            return true;
        }

        public bool ConnectWire(string wireId)
        {
            if (m_ConnectedWireIds.Contains(wireId)) return false;
            if (m_Direction == PinDirection.Output && m_ConnectedWireIds.Count >= m_MaxFanOut)
            {
                Debug.LogWarning($"[LogicPin:{m_Name}] Exceeded maximum fan-out of {m_MaxFanOut} connections.");
                return false;
            }
            m_ConnectedWireIds.Add(wireId);
            return true;
        }

        public bool DisconnectWire(string wireId)
        {
            return m_ConnectedWireIds.Remove(wireId);
        }

        public void ClearConnections()
        {
            m_ConnectedWireIds.Clear();
            if (m_Direction == PinDirection.Input)
            {
                SetState(SignalState.HighZ);
            }
        }
    }
}
