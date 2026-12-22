using NUnit.Framework;
using UnityEngine;
using LogicXR.Core;
using LogicXR.GateExplorer;

namespace LogicXR.Tests.Editor
{
    [TestFixture]
    public class GateExplorerTests
    {
        [Test]
        public void AllSevenGates_ProduceCorrectBooleanTruthValues()
        {
            // 1. AND
            Assert.AreEqual(SignalState.High, Eval2(GateType.AND, SignalState.High, SignalState.High));
            Assert.AreEqual(SignalState.Low, Eval2(GateType.AND, SignalState.High, SignalState.Low));

            // 2. OR
            Assert.AreEqual(SignalState.High, Eval2(GateType.OR, SignalState.Low, SignalState.High));
            Assert.AreEqual(SignalState.Low, Eval2(GateType.OR, SignalState.Low, SignalState.Low));

            // 3. NOT
            var notGate = new LogicGate("not", GateType.NOT, Vector3.zero);
            notGate.InputPins[0].SetState(SignalState.High);
            notGate.Evaluate();
            Assert.AreEqual(SignalState.Low, notGate.OutputPins[0].CurrentState);

            notGate.InputPins[0].SetState(SignalState.Low);
            notGate.Evaluate();
            Assert.AreEqual(SignalState.High, notGate.OutputPins[0].CurrentState);

            // 4. NAND
            Assert.AreEqual(SignalState.Low, Eval2(GateType.NAND, SignalState.High, SignalState.High));
            Assert.AreEqual(SignalState.High, Eval2(GateType.NAND, SignalState.High, SignalState.Low));

            // 5. NOR
            Assert.AreEqual(SignalState.High, Eval2(GateType.NOR, SignalState.Low, SignalState.Low));
            Assert.AreEqual(SignalState.Low, Eval2(GateType.NOR, SignalState.High, SignalState.Low));

            // 6. XOR
            Assert.AreEqual(SignalState.High, Eval2(GateType.XOR, SignalState.High, SignalState.Low));
            Assert.AreEqual(SignalState.Low, Eval2(GateType.XOR, SignalState.High, SignalState.High));

            // 7. XNOR
            Assert.AreEqual(SignalState.High, Eval2(GateType.XNOR, SignalState.High, SignalState.High));
            Assert.AreEqual(SignalState.Low, Eval2(GateType.XNOR, SignalState.High, SignalState.Low));
        }

        private SignalState Eval2(GateType type, SignalState inA, SignalState inB)
        {
            var gate = new LogicGate("g", type, Vector3.zero);
            gate.InputPins[0].SetState(inA);
            gate.InputPins[1].SetState(inB);
            gate.Evaluate();
            return gate.OutputPins[0].CurrentState;
        }
    }
}
