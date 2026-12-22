using System;
using System.Collections.Generic;
using UnityEngine;
using LogicXR.Core;
using LogicXR.Diagnostics;

namespace LogicXR.Assessment
{
    [Serializable]
    public struct TestVector
    {
        public int[] InputStates;     // Array of 0 or 1
        public int[] ExpectedOutputs; // Array of 0 or 1
    }

    [Serializable]
    public struct VectorResult
    {
        public int VectorIndex;
        public int[] Inputs;
        public int[] Expected;
        public int[] Actual;
        public bool Passed;
    }

    [Serializable]
    public class AssessmentReport
    {
        public string LabId;
        public string Title;
        public int TotalVectors;
        public int PassedVectors;
        public float GradePercent;
        public bool IsPassed;
        public List<VectorResult> Results = new List<VectorResult>();
    }

    /// <summary>
    /// Evaluates circuit correctness by driving exhaustive 2^N truth table vectors
    /// and comparing against formal mathematical boolean specifications.
    /// </summary>
    public static class TruthTableVerifier
    {
        public static AssessmentReport VerifyCombinationalCircuit(
            CircuitModel model,
            string labId,
            string title,
            List<InputNode> inputs,
            List<OutputNode> outputs,
            List<TestVector> testbench)
        {
            var report = new AssessmentReport
            {
                LabId = labId,
                Title = title,
                TotalVectors = testbench.Count,
                PassedVectors = 0
            };

            for (int i = 0; i < testbench.Count; i++)
            {
                var vec = testbench[i];

                // 1. Apply inputs
                for (int inIdx = 0; inIdx < inputs.Count && inIdx < vec.InputStates.Length; inIdx++)
                {
                    inputs[inIdx].SetManualState(vec.InputStates[inIdx] == 1 ? SignalState.High : SignalState.Low);
                }

                // 2. Settle circuit
                model.EvaluateCircuit();

                // 3. Sample outputs
                int[] actualOutputs = new int[outputs.Count];
                bool vectorMatches = true;

                for (int outIdx = 0; outIdx < outputs.Count; outIdx++)
                {
                    actualOutputs[outIdx] = (outputs[outIdx].ObservedState == SignalState.High) ? 1 : 0;
                    if (outIdx < vec.ExpectedOutputs.Length && actualOutputs[outIdx] != vec.ExpectedOutputs[outIdx])
                    {
                        vectorMatches = false;
                    }
                }

                if (vectorMatches) report.PassedVectors++;

                report.Results.Add(new VectorResult
                {
                    VectorIndex = i,
                    Inputs = vec.InputStates,
                    Expected = vec.ExpectedOutputs,
                    Actual = actualOutputs,
                    Passed = vectorMatches
                });
            }

            report.GradePercent = report.TotalVectors > 0 ? ((float)report.PassedVectors / report.TotalVectors) * 100f : 0f;
            report.IsPassed = report.GradePercent >= 80f;

            LogicLogger.Log(LogCategory.Assessment, $"Assessment '{title}' complete: {report.PassedVectors}/{report.TotalVectors} passed ({report.GradePercent:F1}%)");
            return report;
        }
    }
}
