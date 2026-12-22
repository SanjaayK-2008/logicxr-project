using System;
using UnityEngine;

namespace LogicXR.Core
{
    public enum GateType
    {
        AND,
        OR,
        NOT,
        NAND,
        NOR,
        XOR,
        XNOR,
        BUFFER,
        TRISTATE_BUFFER,
        D_FLIP_FLOP,
        SR_LATCH,
        MUX_2TO1,
        HALF_ADDER,
        FULL_ADDER
    }

    /// <summary>
    /// Implements standard combinational and sequential digital logic primitives.
    /// Evaluates strictly via formal boolean truth functions.
    /// </summary>
    [Serializable]
    public class LogicGate : LogicNode
    {
        [SerializeField] private GateType m_GateType;
        [SerializeField] private float m_PropagationDelayNs = 5.0f;

        // Sequential state memory
        private SignalState m_StoredQ = SignalState.Low;
        private SignalState m_PrevClock = SignalState.Low;

        public GateType GateType => m_GateType;
        public float PropagationDelayNs => m_PropagationDelayNs;
        public SignalState StoredQ => m_StoredQ;

        public LogicGate(string id, GateType gateType, Vector3 position, string label = null, int inputCount = 2)
            : base(id, string.IsNullOrEmpty(label) ? gateType.ToString() : label, position)
        {
            m_GateType = gateType;
            InitializePins(inputCount);
        }

        private void InitializePins(int inputCount)
        {
            switch (m_GateType)
            {
                case GateType.NOT:
                case GateType.BUFFER:
                    AddInputPin(new LogicPin($"{Id}_in0", "A", PinDirection.Input));
                    AddOutputPin(new LogicPin($"{Id}_out0", "Y", PinDirection.Output));
                    break;

                case GateType.TRISTATE_BUFFER:
                    AddInputPin(new LogicPin($"{Id}_in_data", "Data", PinDirection.Input));
                    AddInputPin(new LogicPin($"{Id}_in_enable", "Enable", PinDirection.Input, PinType.ActiveLowEnable));
                    AddOutputPin(new LogicPin($"{Id}_out", "Y", PinDirection.Output));
                    break;

                case GateType.D_FLIP_FLOP:
                    AddInputPin(new LogicPin($"{Id}_in_d", "D", PinDirection.Input));
                    AddInputPin(new LogicPin($"{Id}_in_clk", "CLK", PinDirection.Input, PinType.Clock));
                    AddInputPin(new LogicPin($"{Id}_in_rst", "RESET", PinDirection.Input));
                    AddOutputPin(new LogicPin($"{Id}_out_q", "Q", PinDirection.Output));
                    AddOutputPin(new LogicPin($"{Id}_out_qbar", "~Q", PinDirection.Output));
                    break;

                case GateType.MUX_2TO1:
                    AddInputPin(new LogicPin($"{Id}_in_d0", "D0", PinDirection.Input));
                    AddInputPin(new LogicPin($"{Id}_in_d1", "D1", PinDirection.Input));
                    AddInputPin(new LogicPin($"{Id}_in_sel", "SEL", PinDirection.Input));
                    AddOutputPin(new LogicPin($"{Id}_out_y", "Y", PinDirection.Output));
                    break;

                case GateType.HALF_ADDER:
                    AddInputPin(new LogicPin($"{Id}_in_a", "A", PinDirection.Input));
                    AddInputPin(new LogicPin($"{Id}_in_b", "B", PinDirection.Input));
                    AddOutputPin(new LogicPin($"{Id}_out_sum", "SUM", PinDirection.Output));
                    AddOutputPin(new LogicPin($"{Id}_out_cout", "CARRY", PinDirection.Output));
                    break;

                case GateType.FULL_ADDER:
                    AddInputPin(new LogicPin($"{Id}_in_a", "A", PinDirection.Input));
                    AddInputPin(new LogicPin($"{Id}_in_b", "B", PinDirection.Input));
                    AddInputPin(new LogicPin($"{Id}_in_cin", "CIN", PinDirection.Input));
                    AddOutputPin(new LogicPin($"{Id}_out_sum", "SUM", PinDirection.Output));
                    AddOutputPin(new LogicPin($"{Id}_out_cout", "COUT", PinDirection.Output));
                    break;

                default: // Standard 2-input or N-input gates: AND, OR, NAND, NOR, XOR, XNOR
                    for (int i = 0; i < inputCount; i++)
                    {
                        char pinName = (char)('A' + i);
                        AddInputPin(new LogicPin($"{Id}_in{i}", pinName.ToString(), PinDirection.Input));
                    }
                    AddOutputPin(new LogicPin($"{Id}_out0", "Y", PinDirection.Output));
                    break;
            }
        }

        public override bool Evaluate()
        {
            bool anyOutputChanged = false;

            switch (m_GateType)
            {
                case GateType.AND:
                case GateType.OR:
                case GateType.NAND:
                case GateType.NOR:
                case GateType.XOR:
                case GateType.XNOR:
                case GateType.BUFFER:
                case GateType.NOT:
                    anyOutputChanged = EvaluateStandardCombinational();
                    break;

                case GateType.TRISTATE_BUFFER:
                    anyOutputChanged = EvaluateTriStateBuffer();
                    break;

                case GateType.D_FLIP_FLOP:
                    anyOutputChanged = EvaluateDFlipFlop();
                    break;

                case GateType.MUX_2TO1:
                    anyOutputChanged = EvaluateMux();
                    break;

                case GateType.HALF_ADDER:
                    anyOutputChanged = EvaluateHalfAdder();
                    break;

                case GateType.FULL_ADDER:
                    anyOutputChanged = EvaluateFullAdder();
                    break;
            }

            ClearDirty();
            NotifyEvaluated();
            return anyOutputChanged;
        }

        private bool EvaluateStandardCombinational()
        {
            if (m_InputPins.Count == 0 || m_OutputPins.Count == 0) return false;

            // Check for floating or contention inputs
            for (int i = 0; i < m_InputPins.Count; i++)
            {
                if (m_InputPins[i].CurrentState == SignalState.Contention)
                {
                    return m_OutputPins[0].SetState(SignalState.Contention);
                }
            }

            SignalState computed;

            switch (m_GateType)
            {
                case GateType.NOT:
                    computed = m_InputPins[0].CurrentState.Invert();
                    break;

                case GateType.BUFFER:
                    computed = m_InputPins[0].CurrentState;
                    break;

                case GateType.AND:
                {
                    bool allHigh = true;
                    bool hasHighZ = false;
                    foreach (var pin in m_InputPins)
                    {
                        if (pin.CurrentState == SignalState.Low) { allHigh = false; break; }
                        if (pin.CurrentState == SignalState.HighZ) hasHighZ = true;
                        if (pin.CurrentState != SignalState.High) allHigh = false;
                    }
                    computed = allHigh ? SignalState.High : (hasHighZ ? SignalState.HighZ : SignalState.Low);
                    break;
                }

                case GateType.NAND:
                {
                    bool allHigh = true;
                    foreach (var pin in m_InputPins)
                    {
                        if (pin.CurrentState != SignalState.High) { allHigh = false; break; }
                    }
                    computed = allHigh ? SignalState.Low : SignalState.High;
                    break;
                }

                case GateType.OR:
                {
                    bool anyHigh = false;
                    foreach (var pin in m_InputPins)
                    {
                        if (pin.CurrentState == SignalState.High) { anyHigh = true; break; }
                    }
                    computed = anyHigh ? SignalState.High : SignalState.Low;
                    break;
                }

                case GateType.NOR:
                {
                    bool anyHigh = false;
                    foreach (var pin in m_InputPins)
                    {
                        if (pin.CurrentState == SignalState.High) { anyHigh = true; break; }
                    }
                    computed = anyHigh ? SignalState.Low : SignalState.High;
                    break;
                }

                case GateType.XOR:
                {
                    int highCount = 0;
                    foreach (var pin in m_InputPins)
                    {
                        if (pin.CurrentState == SignalState.High) highCount++;
                    }
                    computed = (highCount % 2 == 1) ? SignalState.High : SignalState.Low;
                    break;
                }

                case GateType.XNOR:
                {
                    int highCount = 0;
                    foreach (var pin in m_InputPins)
                    {
                        if (pin.CurrentState == SignalState.High) highCount++;
                    }
                    computed = (highCount % 2 == 0) ? SignalState.High : SignalState.Low;
                    break;
                }

                default:
                    computed = SignalState.Unknown;
                    break;
            }

            return m_OutputPins[0].SetState(computed);
        }

        private bool EvaluateTriStateBuffer()
        {
            var dataPin = m_InputPins[0];
            var enablePin = m_InputPins[1];
            var outPin = m_OutputPins[0];

            // If enable is active (High), pass data; otherwise float HighZ
            SignalState targetState = (enablePin.CurrentState == SignalState.High)
                ? dataPin.CurrentState
                : SignalState.HighZ;

            return outPin.SetState(targetState);
        }

        private bool EvaluateDFlipFlop()
        {
            var dPin = m_InputPins[0];
            var clkPin = m_InputPins[1];
            var rstPin = m_InputPins[2];
            var qPin = m_OutputPins[0];
            var qBarPin = m_OutputPins[1];

            // Asynchronous Reset
            if (rstPin.CurrentState == SignalState.High)
            {
                m_StoredQ = SignalState.Low;
            }
            // Rising edge detection (CLK transitioned from Low to High)
            else if (m_PrevClock == SignalState.Low && clkPin.CurrentState == SignalState.High)
            {
                m_StoredQ = dPin.CurrentState;
            }

            m_PrevClock = clkPin.CurrentState;

            bool c1 = qPin.SetState(m_StoredQ);
            bool c2 = qBarPin.SetState(m_StoredQ.Invert());
            return c1 || c2;
        }

        private bool EvaluateMux()
        {
            var d0 = m_InputPins[0];
            var d1 = m_InputPins[1];
            var sel = m_InputPins[2];
            var y = m_OutputPins[0];

            SignalState target = (sel.CurrentState == SignalState.High) ? d1.CurrentState : d0.CurrentState;
            return y.SetState(target);
        }

        private bool EvaluateHalfAdder()
        {
            bool a = m_InputPins[0].CurrentState == SignalState.High;
            bool b = m_InputPins[1].CurrentState == SignalState.High;

            bool sum = a ^ b;
            bool carry = a && b;

            bool c1 = m_OutputPins[0].SetState(sum ? SignalState.High : SignalState.Low);
            bool c2 = m_OutputPins[1].SetState(carry ? SignalState.High : SignalState.Low);
            return c1 || c2;
        }

        private bool EvaluateFullAdder()
        {
            bool a = m_InputPins[0].CurrentState == SignalState.High;
            bool b = m_InputPins[1].CurrentState == SignalState.High;
            bool cin = m_InputPins[2].CurrentState == SignalState.High;

            bool sum = a ^ b ^ cin;
            bool cout = (a && b) || (b && cin) || (a && cin);

            bool c1 = m_OutputPins[0].SetState(sum ? SignalState.High : SignalState.Low);
            bool c2 = m_OutputPins[1].SetState(cout ? SignalState.High : SignalState.Low);
            return c1 || c2;
        }
    }
}
