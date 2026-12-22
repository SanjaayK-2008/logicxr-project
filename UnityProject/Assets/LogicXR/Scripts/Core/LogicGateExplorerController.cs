using System;
using System.Collections.Generic;
using UnityEngine;
using LogicXR.Core;
using LogicXR.Events;
using LogicXR.Diagnostics;

namespace LogicXR.GateExplorer
{
    [Serializable]
    public class GateSpecification
    {
        public GateType GateType;
        public string StandardName;
        public string IEEESymbol;
        public string BooleanFormula;
        public string Description;
        public int DefaultInputCount;
        public string TruthTableHeaders;
        public int[,] TruthTableRows; // Inputs followed by output(s)
    }

    /// <summary>
    /// Innovation 2: Interactive 3D Logic Gate Explorer Controller.
    /// Manages standalone 3D gate inspection, real-time binary switch manipulation,
    /// dynamic truth table highlighting, and Boolean expression decomposition.
    /// </summary>
    public class LogicGateExplorerController : MonoBehaviour
    {
        private static LogicGateExplorerController s_Instance;
        public static LogicGateExplorerController Instance => s_Instance;

        [Header("Active Gate Inspection")]
        [SerializeField] private GateType m_CurrentGateType = GateType.AND;
        [SerializeField] private bool m_InputA = false;
        [SerializeField] private bool m_InputB = false;
        [SerializeField] private bool m_InputC = false;

        private LogicGate m_InspectedGate;
        private CircuitModel m_IsolatedModel;

        public GateType CurrentGateType => m_CurrentGateType;
        public bool InputA { get => m_InputA; set { m_InputA = value; EvaluateActiveGate(); } }
        public bool InputB { get => m_InputB; set { m_InputB = value; EvaluateActiveGate(); } }
        public bool InputC { get => m_InputC; set { m_InputC = value; EvaluateActiveGate(); } }
        public LogicGate InspectedGate => m_InspectedGate;

        public event Action<GateSpecification, SignalState, int> OnGateEvaluated;

        private static readonly Dictionary<GateType, GateSpecification> s_Specifications = new Dictionary<GateType, GateSpecification>
        {
            {
                GateType.AND,
                new GateSpecification
                {
                    GateType = GateType.AND,
                    StandardName = "AND Gate (Conjunction)",
                    IEEESymbol = "&",
                    BooleanFormula = "Y = A · B",
                    Description = "Output is HIGH (1) if and only if all inputs are HIGH.",
                    DefaultInputCount = 2,
                    TruthTableHeaders = "A,B,Y",
                    TruthTableRows = new int[,] { { 0, 0, 0 }, { 0, 1, 0 }, { 1, 0, 0 }, { 1, 1, 1 } }
                }
            },
            {
                GateType.OR,
                new GateSpecification
                {
                    GateType = GateType.OR,
                    StandardName = "OR Gate (Disjunction)",
                    IEEESymbol = "≥1",
                    BooleanFormula = "Y = A + B",
                    Description = "Output is HIGH (1) if at least one input is HIGH.",
                    DefaultInputCount = 2,
                    TruthTableHeaders = "A,B,Y",
                    TruthTableRows = new int[,] { { 0, 0, 0 }, { 0, 1, 1 }, { 1, 0, 1 }, { 1, 1, 1 } }
                }
            },
            {
                GateType.NOT,
                new GateSpecification
                {
                    GateType = GateType.NOT,
                    StandardName = "NOT Gate (Inverter)",
                    IEEESymbol = "1 (Invert bubble)",
                    BooleanFormula = "Y = ~A",
                    Description = "Output is the logical complement of the single input.",
                    DefaultInputCount = 1,
                    TruthTableHeaders = "A,Y",
                    TruthTableRows = new int[,] { { 0, 1 }, { 1, 0 } }
                }
            },
            {
                GateType.NAND,
                new GateSpecification
                {
                    GateType = GateType.NAND,
                    StandardName = "NAND Gate (Universal)",
                    IEEESymbol = "& (Invert bubble)",
                    BooleanFormula = "Y = ~(A · B)",
                    Description = "Output is LOW only when all inputs are HIGH. Universal logic element.",
                    DefaultInputCount = 2,
                    TruthTableHeaders = "A,B,Y",
                    TruthTableRows = new int[,] { { 0, 0, 1 }, { 0, 1, 1 }, { 1, 0, 1 }, { 1, 1, 0 } }
                }
            },
            {
                GateType.NOR,
                new GateSpecification
                {
                    GateType = GateType.NOR,
                    StandardName = "NOR Gate (Universal)",
                    IEEESymbol = "≥1 (Invert bubble)",
                    BooleanFormula = "Y = ~(A + B)",
                    Description = "Output is HIGH only when all inputs are LOW. Universal logic element.",
                    DefaultInputCount = 2,
                    TruthTableHeaders = "A,B,Y",
                    TruthTableRows = new int[,] { { 0, 0, 1 }, { 0, 1, 0 }, { 1, 0, 0 }, { 1, 1, 0 } }
                }
            },
            {
                GateType.XOR,
                new GateSpecification
                {
                    GateType = GateType.XOR,
                    StandardName = "XOR Gate (Exclusive OR)",
                    IEEESymbol = "=1",
                    BooleanFormula = "Y = A ⊕ B = A·~B + ~A·B",
                    Description = "Output is HIGH when inputs are complementary (odd parity).",
                    DefaultInputCount = 2,
                    TruthTableHeaders = "A,B,Y",
                    TruthTableRows = new int[,] { { 0, 0, 0 }, { 0, 1, 1 }, { 1, 0, 1 }, { 1, 1, 0 } }
                }
            },
            {
                GateType.XNOR,
                new GateSpecification
                {
                    GateType = GateType.XNOR,
                    StandardName = "XNOR Gate (Equivalence)",
                    IEEESymbol = "=1 (Invert bubble)",
                    BooleanFormula = "Y = ~(A ⊕ B) = A·B + ~A·~B",
                    Description = "Output is HIGH when both inputs have identical logical values.",
                    DefaultInputCount = 2,
                    TruthTableHeaders = "A,B,Y",
                    TruthTableRows = new int[,] { { 0, 0, 1 }, { 0, 1, 0 }, { 1, 0, 0 }, { 1, 1, 1 } }
                }
            }
        };

        private void Awake()
        {
            if (s_Instance != null && s_Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            s_Instance = this;
            InitializeExplorer();
        }

        public void InitializeExplorer()
        {
            m_IsolatedModel = new CircuitModel();
            SelectGate(m_CurrentGateType);
        }

        public void SelectGate(GateType type)
        {
            m_CurrentGateType = type;
            m_IsolatedModel.Clear();

            int inCount = (type == GateType.NOT) ? 1 : 2;
            m_InspectedGate = new LogicGate("explorer_gate", type, Vector3.zero, type.ToString(), inCount);
            m_IsolatedModel.AddNode(m_InspectedGate);

            EvaluateActiveGate();
            LogicLogger.Log(LogCategory.Interaction, $"Gate Explorer: Selected {type} gate.");
        }

        public void EvaluateActiveGate()
        {
            if (m_InspectedGate == null) return;

            if (m_InspectedGate.InputPins.Count > 0)
                m_InspectedGate.InputPins[0].SetState(m_InputA ? SignalState.High : SignalState.Low);

            if (m_InspectedGate.InputPins.Count > 1)
                m_InspectedGate.InputPins[1].SetState(m_InputB ? SignalState.High : SignalState.Low);

            if (m_InspectedGate.InputPins.Count > 2)
                m_InspectedGate.InputPins[2].SetState(m_InputC ? SignalState.High : SignalState.Low);

            m_InspectedGate.Evaluate();

            SignalState outputState = (m_InspectedGate.OutputPins.Count > 0)
                ? m_InspectedGate.OutputPins[0].CurrentState
                : SignalState.Unknown;

            // Determine active truth table row
            int activeRowIndex = 0;
            if (m_CurrentGateType == GateType.NOT)
            {
                activeRowIndex = m_InputA ? 1 : 0;
            }
            else
            {
                int a = m_InputA ? 1 : 0;
                int b = m_InputB ? 1 : 0;
                activeRowIndex = (a << 1) | b;
            }

            if (s_Specifications.TryGetValue(m_CurrentGateType, out var spec))
            {
                OnGateEvaluated?.Invoke(spec, outputState, activeRowIndex);
            }
        }

        public GateSpecification GetSpecification(GateType type)
        {
            s_Specifications.TryGetValue(type, out var spec);
            return spec;
        }
    }
}
