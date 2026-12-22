using System;
using System.Collections.Generic;
using UnityEngine;
using LogicXR.Core;
using LogicXR.Events;
using LogicXR.Diagnostics;

namespace LogicXR.Repair
{
    [Serializable]
    public class DiagnosticHypothesis
    {
        public string Id;
        public string ElementId;
        public string ProposedFaultDescription;
        public bool IsEliminated;
        public string EliminationReason;
    }

    [Serializable]
    public class RepairActionRecord
    {
        public string ActionType; // "RemoveWire", "AddWire", "ReplaceGate", "ReconnectPin"
        public string ElementId;
        public string Details;
        public float Timestamp;
    }

    /// <summary>
    /// Innovations 11 & 12: Intelligent Fault Isolation & Physical Circuit Repair Workshop.
    /// Enables evidence-based hypothesis elimination and real physical manipulation
    /// to repair damaged circuits (swapping ICs, rewiring traces, clearing defects).
    /// </summary>
    public class CircuitRepairAndDiagnosis : MonoBehaviour
    {
        private static CircuitRepairAndDiagnosis s_Instance;
        public static CircuitRepairAndDiagnosis Instance => s_Instance;

        [Header("Diagnosis State")]
        [SerializeField] private List<DiagnosticHypothesis> m_ActiveHypotheses = new List<DiagnosticHypothesis>();
        private readonly List<RepairActionRecord> m_RepairHistory = new List<RepairActionRecord>();
        private readonly Stack<RepairActionRecord> m_UndoStack = new Stack<RepairActionRecord>();
        private readonly Stack<RepairActionRecord> m_RedoStack = new Stack<RepairActionRecord>();

        public IReadOnlyList<DiagnosticHypothesis> ActiveHypotheses => m_ActiveHypotheses;
        public IReadOnlyList<RepairActionRecord> RepairHistory => m_RepairHistory;

        public event Action<DiagnosticHypothesis> OnHypothesisUpdated;
        public event Action<RepairActionRecord> OnRepairActionApplied;
        public event Action<bool, string> OnRepairValidationCompleted;

        private void Awake()
        {
            if (s_Instance != null && s_Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            s_Instance = this;
        }

        public void RegisterHypothesis(string elementId, string faultDescription)
        {
            var hyp = new DiagnosticHypothesis
            {
                Id = Guid.NewGuid().ToString().Substring(0, 8),
                ElementId = elementId,
                ProposedFaultDescription = faultDescription,
                IsEliminated = false
            };
            m_ActiveHypotheses.Add(hyp);
            OnHypothesisUpdated?.Invoke(hyp);
            LogicLogger.Log(LogCategory.Assessment, $"Hypothesis recorded: '{faultDescription}' on element {elementId}");
        }

        public void EliminateHypothesis(string hypothesisId, string reason)
        {
            var hyp = m_ActiveHypotheses.Find(h => h.Id == hypothesisId);
            if (hyp != null && !hyp.IsEliminated)
            {
                hyp.IsEliminated = true;
                hyp.EliminationReason = reason;
                OnHypothesisUpdated?.Invoke(hyp);
                LogicLogger.Log(LogCategory.Assessment, $"Hypothesis eliminated: {hyp.ProposedFaultDescription} -> {reason}");
            }
        }

        public bool ExecuteReplaceGate(string oldGateId, GateType newType)
        {
            if (CircuitManager.Instance?.ActiveModel == null) return false;
            var model = CircuitManager.Instance.ActiveModel;

            var oldNode = model.FindNode(oldGateId);
            if (oldNode == null) return false;

            Vector3 pos = oldNode.Position;
            string label = oldNode.Label;

            // Remove faulty gate
            model.RemoveNode(oldGateId);

            // Spawn replacement gate
            var newGate = CircuitManager.Instance.SpawnGate(newType, pos, $"{newType} (Repaired)");

            var record = new RepairActionRecord
            {
                ActionType = "ReplaceGate",
                ElementId = oldGateId,
                Details = $"Replaced {oldGateId} with {newType}",
                Timestamp = Time.time
            };
            m_RepairHistory.Add(record);
            m_UndoStack.Push(record);
            m_RedoStack.Clear();

            OnRepairActionApplied?.Invoke(record);
            LogicLogger.Log(LogCategory.Circuit, $"Circuit Repair: Replaced {oldGateId} with {newType}.");
            return true;
        }

        public bool ExecuteRewire(string oldWireId, string newSourcePinId, string newTargetPinId)
        {
            if (CircuitManager.Instance?.ActiveModel == null) return false;
            var model = CircuitManager.Instance.ActiveModel;

            // Remove broken or shorted wire
            model.RemoveWire(oldWireId);

            // Route clean new wire
            bool connected = CircuitManager.Instance.ConnectPins(newSourcePinId, newTargetPinId, out var newWire);

            var record = new RepairActionRecord
            {
                ActionType = "Rewire",
                ElementId = oldWireId,
                Details = $"Rewired net from {newSourcePinId} to {newTargetPinId}",
                Timestamp = Time.time
            };
            m_RepairHistory.Add(record);
            m_UndoStack.Push(record);
            m_RedoStack.Clear();

            OnRepairActionApplied?.Invoke(record);
            LogicLogger.Log(LogCategory.Circuit, $"Circuit Repair: Replaced wire {oldWireId} with new net.");
            return connected;
        }

        public bool ValidateRepairAgainstReference(Func<bool> truthTableCheck)
        {
            bool passed = truthTableCheck();
            string msg = passed
                ? "Repair Successful! All truth table test vectors match reference engineering specification."
                : "Repair Incomplete: Discrepancy detected during validation testbench.";

            OnRepairValidationCompleted?.Invoke(passed, msg);
            LogicLogger.Log(LogCategory.Assessment, msg);
            return passed;
        }
    }
}
