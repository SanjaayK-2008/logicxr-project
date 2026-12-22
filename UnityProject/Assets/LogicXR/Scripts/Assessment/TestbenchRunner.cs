using System;
using System.Collections.Generic;
using UnityEngine;
using LogicXR.Core;
using LogicXR.Progression;
using LogicXR.Diagnostics;

namespace LogicXR.Assessment
{
    /// <summary>
    /// Executes automated testbench evaluations during student lab submissions in the AssessmentLaboratory.
    /// Bridges results with the ProgressionManager and reports feedback into the XR HUD.
    /// </summary>
    public class TestbenchRunner : MonoBehaviour
    {
        [SerializeField] private string m_CurrentLabId = "LAB_01_HALF_ADDER";
        private AssessmentReport m_LatestReport;

        public AssessmentReport LatestReport => m_LatestReport;

        public event Action<AssessmentReport> OnAssessmentFinished;

        public void RunHalfAdderTestbench()
        {
            if (CircuitManager.Instance == null || CircuitManager.Instance.ActiveModel == null) return;
            var model = CircuitManager.Instance.ActiveModel;

            // Locate input nodes and output nodes
            List<InputNode> inputs = new List<InputNode>();
            List<OutputNode> outputs = new List<OutputNode>();

            foreach (var node in model.Nodes.Values)
            {
                if (node is InputNode inNode) inputs.Add(inNode);
                if (node is OutputNode outNode) outputs.Add(outNode);
            }

            // 4 test vectors for Half Adder: A, B -> SUM (XOR), CARRY (AND)
            List<TestVector> vectors = new List<TestVector>
            {
                new TestVector { InputStates = new int[] { 0, 0 }, ExpectedOutputs = new int[] { 0, 0 } },
                new TestVector { InputStates = new int[] { 0, 1 }, ExpectedOutputs = new int[] { 1, 0 } },
                new TestVector { InputStates = new int[] { 1, 0 }, ExpectedOutputs = new int[] { 1, 0 } },
                new TestVector { InputStates = new int[] { 1, 1 }, ExpectedOutputs = new int[] { 0, 1 } }
            };

            m_LatestReport = TruthTableVerifier.VerifyCombinationalCircuit(
                model,
                "LAB_01_HALF_ADDER",
                "Half Adder Truth Table Verification",
                inputs,
                outputs,
                vectors
            );

            // Record into student progression
            if (ProgressionManager.Instance != null)
            {
                string feedback = m_LatestReport.IsPassed
                    ? "Exemplary work! All combinational test vectors passed with zero electrical faults."
                    : "Truth table discrepancy detected. Verify XOR and AND gate wiring.";
                ProgressionManager.Instance.RecordLabScore("LAB_01_HALF_ADDER", m_LatestReport.GradePercent, feedback);
            }

            OnAssessmentFinished?.Invoke(m_LatestReport);
        }
    }
}
