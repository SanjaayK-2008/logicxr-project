using System;
using System.Collections.Generic;
using UnityEngine;
using LogicXR.Core;
using LogicXR.Diagnostics;

namespace LogicXR.FaultHunter
{
    public enum FaultClass
    {
        StuckAt0,
        StuckAt1,
        OpenWire,
        BridgedShort,
        GateSubstitution,
        InvertedPolarity,
        PropagationDelayHazard
    }

    [Serializable]
    public class FaultScenario
    {
        public string ScenarioId;
        public string Title;
        public string Description;
        public string CircuitPresetName;
        public int DifficultyRating; // 1 to 5
        public FaultClass InjectedClass;
        public string TargetElementId;
        public string HiddenAnswerKey; // Secret fault identification string
        public string ExpectedSymptom;
        public List<string> ProgressiveHints = new List<string>();
    }

    [Serializable]
    public class DiagnosticSubmission
    {
        public string StudentId;
        public string ScenarioId;
        public string IdentifiedFaultyElementId;
        public FaultClass IdentifiedFaultClass;
        public int ProbeCountUsed;
        public float DiagnosisDurationSeconds;
        public bool IsCorrect;
        public float EfficiencyScore;
    }

    /// <summary>
    /// Innovation 7: Hidden Fault Injection and Fault Hunter System.
    /// Injects subtle, invisible electrical faults into live circuits,
    /// tracks student investigation telemetry, and grades diagnosis accuracy without revealing answers.
    /// </summary>
    public class FaultHunterEngine : MonoBehaviour
    {
        private static FaultHunterEngine s_Instance;
        public static FaultHunterEngine Instance => s_Instance;

        [SerializeField] private List<FaultScenario> m_ScenarioDatabase = new List<FaultScenario>();
        private FaultScenario m_ActiveScenario;
        private int m_CurrentProbesUsed = 0;
        private float m_ScenarioStartTime = 0f;

        public FaultScenario ActiveScenario => m_ActiveScenario;
        public int CurrentProbesUsed => m_CurrentProbesUsed;

        public event Action<FaultScenario> OnScenarioStarted;
        public event Action<DiagnosticSubmission> OnDiagnosisEvaluated;

        private void Awake()
        {
            if (s_Instance != null && s_Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            s_Instance = this;
            LoadBuiltInScenarios();
        }

        private void LoadBuiltInScenarios()
        {
            m_ScenarioDatabase = new List<FaultScenario>
            {
                new FaultScenario
                {
                    ScenarioId = "SCN_01_HALF_ADDER_CARRY_SA0",
                    Title = "Challenge 1: Half Adder Silent Carry Failure",
                    Description = "The Half Adder correctly computes 1+0=1 and 0+1=1, but 1+1 produces SUM=0 with no CARRY out.",
                    CircuitPresetName = "half_adder",
                    DifficultyRating = 1,
                    InjectedClass = FaultClass.StuckAt0,
                    TargetElementId = "and_out",
                    HiddenAnswerKey = "AND Gate Output wire stuck at LOW (GND short)",
                    ExpectedSymptom = "CARRY line permanently 0 under A=1, B=1",
                    ProgressiveHints = new List<string> {
                        "Test all 4 input combinations (00, 01, 10, 11).",
                        "Probe the XOR output pin and the AND output pin directly with the logic probe.",
                        "Observe whether the AND gate output toggles when A=1 and B=1."
                    }
                },
                new FaultScenario
                {
                    ScenarioId = "SCN_02_FULL_ADDER_OPEN_CIN",
                    Title = "Challenge 2: Full Adder Floating Carry-In",
                    Description = "Full Adder outputs erratic or floating logic whenever carry propagation is exercised.",
                    CircuitPresetName = "full_adder",
                    DifficultyRating = 3,
                    InjectedClass = FaultClass.OpenWire,
                    TargetElementId = "fa_in_cin",
                    HiddenAnswerKey = "Open-circuit on CIN breadboard trace",
                    ExpectedSymptom = "CIN pin reads High-Z (floating) regardless of switch position",
                    ProgressiveHints = new List<string> {
                        "Activate X-Ray mode to check for disconnected nets.",
                        "Inspect input impedance on the carry input pin.",
                        "Trace the wire between the toggle switch and 74HC283 pin 3."
                    }
                },
                new FaultScenario
                {
                    ScenarioId = "SCN_03_MUX_GATE_SUBSTITUTION",
                    Title = "Challenge 3: Multiplexer Incorrect Gate Substitution",
                    Description = "A technician mistakenly populated a NOR gate instead of an OR gate on the output combiner.",
                    CircuitPresetName = "mux_2to1",
                    DifficultyRating = 4,
                    InjectedClass = FaultClass.GateSubstitution,
                    TargetElementId = "gate_or_combiner",
                    HiddenAnswerKey = "NOR gate mistakenly substituted for OR gate",
                    ExpectedSymptom = "Output is inverted for all selected channels",
                    ProgressiveHints = new List<string> {
                        "Check the truth table against standard 2:1 multiplexer specification.",
                        "Check De Morgan inversion bubble on output IC.",
                        "Probe the inputs to the output combining gate."
                    }
                }
            };
        }

        public bool StartScenario(string scenarioId)
        {
            var scn = m_ScenarioDatabase.Find(s => s.ScenarioId == scenarioId);
            if (scn == null) return false;

            m_ActiveScenario = scn;
            m_CurrentProbesUsed = 0;
            m_ScenarioStartTime = Time.time;

            // Inject the defect into the active circuit
            ApplyInjectedFault(scn);

            LogicLogger.Log(LogCategory.Circuit, $"Fault Hunter: Started Scenario '{scn.Title}'. Fault injected invisibly.");
            OnScenarioStarted?.Invoke(scn);
            return true;
        }

        private void ApplyInjectedFault(FaultScenario scn)
        {
            if (CircuitManager.Instance?.ActiveModel == null) return;
            var model = CircuitManager.Instance.ActiveModel;

            // Apply stuck-at or open wire fault
            if (model.Wires.TryGetValue(scn.TargetElementId, out var wire))
            {
                if (scn.InjectedClass == FaultClass.StuckAt0) wire.SetFault(WireFault.StuckAt0);
                else if (scn.InjectedClass == FaultClass.StuckAt1) wire.SetFault(WireFault.StuckAt1);
                else if (scn.InjectedClass == FaultClass.OpenWire) wire.SetFault(WireFault.OpenCircuit);
            }

            CircuitManager.Instance.StepSimulation();
        }

        public void RecordProbeAction()
        {
            m_CurrentProbesUsed++;
        }

        public DiagnosticSubmission SubmitDiagnosis(string studentId, string suspectedElementId, FaultClass suspectedFault)
        {
            if (m_ActiveScenario == null) return null;

            float duration = Time.time - m_ScenarioStartTime;
            bool isCorrect = (suspectedElementId == m_ActiveScenario.TargetElementId &&
                              suspectedFault == m_ActiveScenario.InjectedClass);

            // Compute diagnostic efficiency penalty for excessive probes
            float probePenalty = Mathf.Max(0f, (m_CurrentProbesUsed - 3) * 5f);
            float timePenalty = Mathf.Max(0f, (duration - 60f) * 0.1f);
            float baseScore = isCorrect ? 100f : 0f;
            float efficiencyScore = Mathf.Clamp(baseScore - probePenalty - timePenalty, 0f, 100f);

            var submission = new DiagnosticSubmission
            {
                StudentId = studentId,
                ScenarioId = m_ActiveScenario.ScenarioId,
                IdentifiedFaultyElementId = suspectedElementId,
                IdentifiedFaultClass = suspectedFault,
                ProbeCountUsed = m_CurrentProbesUsed,
                DiagnosisDurationSeconds = duration,
                IsCorrect = isCorrect,
                EfficiencyScore = efficiencyScore
            };

            OnDiagnosisEvaluated?.Invoke(submission);
            LogicLogger.Log(LogCategory.Assessment, $"Diagnosis submitted: Correct={isCorrect}, Efficiency={efficiencyScore:F1}%");
            return submission;
        }
    }
}
