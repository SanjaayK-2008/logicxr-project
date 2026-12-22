using System;
using System.Collections.Generic;
using UnityEngine;
using LogicXR.Core;
using LogicXR.Diagnostics;

namespace LogicXR.Debugging
{
    /// <summary>
    /// Debugging laboratory engine for injecting hardware defects.
    /// Simulates stuck-at faults, solder bridge shorts, and broken traces for student diagnosis.
    /// </summary>
    public class FaultInjector : MonoBehaviour
    {
        private static FaultInjector s_Instance;
        public static FaultInjector Instance => s_Instance;

        [Serializable]
        public struct ActiveFaultRecord
        {
            public string WireId;
            public WireFault FaultType;
            public string Description;
        }

        private readonly List<ActiveFaultRecord> m_ActiveFaults = new List<ActiveFaultRecord>();
        public IReadOnlyList<ActiveFaultRecord> ActiveFaults => m_ActiveFaults;

        public event Action<ActiveFaultRecord> OnFaultInjected;
        public event Action<string> OnFaultCleared;

        private void Awake()
        {
            if (s_Instance != null && s_Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            s_Instance = this;
        }

        public bool InjectFaultOnWire(string wireId, WireFault fault, string description = "")
        {
            if (CircuitManager.Instance == null || CircuitManager.Instance.ActiveModel == null) return false;

            var model = CircuitManager.Instance.ActiveModel;
            if (model.Wires.TryGetValue(wireId, out var wire))
            {
                wire.SetFault(fault);
                var record = new ActiveFaultRecord
                {
                    WireId = wireId,
                    FaultType = fault,
                    Description = description
                };
                m_ActiveFaults.Add(record);
                LogicLogger.Log(LogCategory.Circuit, $"Injected fault {fault} on Wire {wireId}: {description}");
                OnFaultInjected?.Invoke(record);
                CircuitManager.Instance.StepSimulation();
                return true;
            }

            return false;
        }

        public void ClearFault(string wireId)
        {
            if (CircuitManager.Instance?.ActiveModel != null &&
                CircuitManager.Instance.ActiveModel.Wires.TryGetValue(wireId, out var wire))
            {
                wire.ClearFault();
                m_ActiveFaults.RemoveAll(f => f.WireId == wireId);
                OnFaultCleared?.Invoke(wireId);
                CircuitManager.Instance.StepSimulation();
            }
        }

        public void ClearAllFaults()
        {
            if (CircuitManager.Instance?.ActiveModel != null)
            {
                foreach (var wire in CircuitManager.Instance.ActiveModel.Wires.Values)
                {
                    wire.ClearFault();
                }
            }
            m_ActiveFaults.Clear();
            LogicLogger.Log(LogCategory.Circuit, "All injected faults cleared.");
        }
    }
}
