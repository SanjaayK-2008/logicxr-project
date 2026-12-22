using NUnit.Framework;
using UnityEngine;
using LogicXR.Core;

namespace LogicXR.Tests.Editor
{
    [TestFixture]
    public class CircuitModelTests
    {
        private CircuitModel m_Model;

        [SetUp]
        public void Setup()
        {
            m_Model = new CircuitModel(maxDeltaCycles: 64);
        }

        [TearDown]
        public void Teardown()
        {
            m_Model?.Clear();
        }

        [Test]
        public void AndGate_WithBothInputsHigh_ProducesHighOutput()
        {
            // Arrange
            var inA = new InputNode("in_a", InputNodeType.ToggleSwitch, Vector3.zero);
            var inB = new InputNode("in_b", InputNodeType.ToggleSwitch, Vector3.zero);
            var gateAnd = new LogicGate("gate_and", GateType.AND, Vector3.zero);
            var outProbe = new OutputNode("out_probe", OutputNodeType.LEDProbe, Vector3.zero);

            m_Model.AddNode(inA);
            m_Model.AddNode(inB);
            m_Model.AddNode(gateAnd);
            m_Model.AddNode(outProbe);

            m_Model.AddWire(inA.OutputPin.Id, gateAnd.InputPins[0].Id, out _);
            m_Model.AddWire(inB.OutputPin.Id, gateAnd.InputPins[1].Id, out _);
            m_Model.AddWire(gateAnd.OutputPins[0].Id, outProbe.InputPin.Id, out _);

            // Act 1: Both Low -> Output Low
            inA.SetManualState(SignalState.Low);
            inB.SetManualState(SignalState.Low);
            m_Model.EvaluateCircuit();
            Assert.AreEqual(SignalState.Low, outProbe.ObservedState);

            // Act 2: A High, B Low -> Output Low
            inA.SetManualState(SignalState.High);
            inB.SetManualState(SignalState.Low);
            m_Model.EvaluateCircuit();
            Assert.AreEqual(SignalState.Low, outProbe.ObservedState);

            // Act 3: Both High -> Output High
            inA.SetManualState(SignalState.High);
            inB.SetManualState(SignalState.High);
            m_Model.EvaluateCircuit();
            Assert.AreEqual(SignalState.High, outProbe.ObservedState);
        }

        [Test]
        public void XorGate_WithComplementaryInputs_ProducesHighOutput()
        {
            var inA = new InputNode("in_a", InputNodeType.ToggleSwitch, Vector3.zero);
            var inB = new InputNode("in_b", InputNodeType.ToggleSwitch, Vector3.zero);
            var gateXor = new LogicGate("gate_xor", GateType.XOR, Vector3.zero);
            var outProbe = new OutputNode("out_probe", OutputNodeType.LEDProbe, Vector3.zero);

            m_Model.AddNode(inA);
            m_Model.AddNode(inB);
            m_Model.AddNode(gateXor);
            m_Model.AddNode(outProbe);

            m_Model.AddWire(inA.OutputPin.Id, gateXor.InputPins[0].Id, out _);
            m_Model.AddWire(inB.OutputPin.Id, gateXor.InputPins[1].Id, out _);
            m_Model.AddWire(gateXor.OutputPins[0].Id, outProbe.InputPin.Id, out _);

            // 0 ^ 1 = 1
            inA.SetManualState(SignalState.Low);
            inB.SetManualState(SignalState.High);
            m_Model.EvaluateCircuit();
            Assert.AreEqual(SignalState.High, outProbe.ObservedState);

            // 1 ^ 1 = 0
            inA.SetManualState(SignalState.High);
            inB.SetManualState(SignalState.High);
            m_Model.EvaluateCircuit();
            Assert.AreEqual(SignalState.Low, outProbe.ObservedState);
        }

        [Test]
        public void DFlipFlop_LatchesDataOnRisingClockEdgeOnly()
        {
            var gateDff = new LogicGate("dff", GateType.D_FLIP_FLOP, Vector3.zero);
            m_Model.AddNode(gateDff);

            var dPin = gateDff.InputPins[0];
            var clkPin = gateDff.InputPins[1];
            var rstPin = gateDff.InputPins[2];
            var qPin = gateDff.OutputPins[0];
            var qBarPin = gateDff.OutputPins[1];

            // Initialize clock low, D high
            dPin.SetState(SignalState.High);
            clkPin.SetState(SignalState.Low);
            rstPin.SetState(SignalState.Low);
            gateDff.Evaluate();

            // Q should remain initial (Low) until rising clock edge
            Assert.AreEqual(SignalState.Low, qPin.CurrentState);

            // Pulse clock: Low -> High
            clkPin.SetState(SignalState.High);
            gateDff.Evaluate();

            // Q should now latch High, ~Q should be Low
            Assert.AreEqual(SignalState.High, qPin.CurrentState);
            Assert.AreEqual(SignalState.Low, qBarPin.CurrentState);

            // Lower D, but keep clock High (no edge) -> Q remains High
            dPin.SetState(SignalState.Low);
            gateDff.Evaluate();
            Assert.AreEqual(SignalState.High, qPin.CurrentState);
        }
    }
}
