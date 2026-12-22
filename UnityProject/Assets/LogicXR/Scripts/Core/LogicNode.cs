using System;
using System.Collections.Generic;
using UnityEngine;

namespace LogicXR.Core
{
    /// <summary>
    /// Abstract base class for all logical entities within the CircuitModel graph.
    /// Encapsulates pins, position coordinates, and evaluation lifecycle.
    /// ARCHITECTURE PRINCIPLE: The logical node evaluates purely based on pin states
    /// and graph topology; visual transforms never dictate logic evaluation.
    /// </summary>
    [Serializable]
    public abstract class LogicNode
    {
        [SerializeField] protected string m_Id;
        [SerializeField] protected string m_Label;
        [SerializeField] protected Vector3 m_Position;
        [SerializeField] protected Quaternion m_Rotation = Quaternion.identity;
        [SerializeField] protected List<LogicPin> m_InputPins = new List<LogicPin>();
        [SerializeField] protected List<LogicPin> m_OutputPins = new List<LogicPin>();

        protected bool m_IsDirty = true;
        protected CircuitModel m_ContextModel;

        public string Id => m_Id;
        public string Label => m_Label;
        public Vector3 Position { get => m_Position; set => m_Position = value; }
        public Quaternion Rotation { get => m_Rotation; set => m_Rotation = value; }
        public IReadOnlyList<LogicPin> InputPins => m_InputPins;
        public IReadOnlyList<LogicPin> OutputPins => m_OutputPins;
        public bool IsDirty => m_IsDirty;

        public event Action<LogicNode> OnNodeEvaluated;
        public event Action<LogicNode> OnDirtyStateChanged;

        protected LogicNode(string id, string label, Vector3 position)
        {
            m_Id = string.IsNullOrEmpty(id) ? Guid.NewGuid().ToString() : id;
            m_Label = label;
            m_Position = position;
        }

        public void BindCircuitModel(CircuitModel model)
        {
            m_ContextModel = model;
        }

        public void MarkDirty()
        {
            if (!m_IsDirty)
            {
                m_IsDirty = true;
                OnDirtyStateChanged?.Invoke(this);
            }
        }

        public void ClearDirty()
        {
            m_IsDirty = false;
        }

        public LogicPin FindPin(string pinId)
        {
            for (int i = 0; i < m_InputPins.Count; i++)
            {
                if (m_InputPins[i].Id == pinId) return m_InputPins[i];
            }
            for (int i = 0; i < m_OutputPins.Count; i++)
            {
                if (m_OutputPins[i].Id == pinId) return m_OutputPins[i];
            }
            return null;
        }

        protected void AddInputPin(LogicPin pin)
        {
            pin.BindOwner(this);
            m_InputPins.Add(pin);
        }

        protected void AddOutputPin(LogicPin pin)
        {
            pin.BindOwner(this);
            m_OutputPins.Add(pin);
        }

        /// <summary>
        /// Pure evaluation step: reads input pin states and computes output pin states.
        /// Returns true if any output pin state changed during this step.
        /// </summary>
        public abstract bool Evaluate();

        protected void NotifyEvaluated()
        {
            OnNodeEvaluated?.Invoke(this);
        }
    }
}
