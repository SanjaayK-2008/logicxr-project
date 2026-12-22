using NUnit.Framework;
using UnityEngine;
using LogicXR.Core;
using LogicXR.Serialization;

namespace LogicXR.Tests.Editor
{
    [TestFixture]
    public class SerializationTests
    {
        [Test]
        public void CircuitModel_SerializesAndDeserializesRoundTrip_PreservingTopology()
        {
            // 1. Build original model
            CircuitModel originalModel = new CircuitModel();
            var switchA = new InputNode("switch_a", InputNodeType.ToggleSwitch, new Vector3(1f, 2f, 3f), "Switch A");
            var gateXor = new LogicGate("gate_xor_test", GateType.XOR, new Vector3(4f, 5f, 6f), "XOR Gate");
            var ledOut = new OutputNode("led_out", OutputNodeType.LEDProbe, new Vector3(7f, 8f, 9f), "Output LED");

            originalModel.AddNode(switchA);
            originalModel.AddNode(gateXor);
            originalModel.AddNode(ledOut);

            originalModel.AddWire(switchA.OutputPin.Id, gateXor.InputPins[0].Id, out _);
            originalModel.AddWire(gateXor.OutputPins[0].Id, ledOut.InputPin.Id, out _);

            // 2. Serialize to JSON
            string json = CircuitJsonSerializer.SerializeToJson(originalModel, "circ_test_01", "Roundtrip Test Circuit");
            Assert.IsNotEmpty(json);
            StringAssert.Contains("Roundtrip Test Circuit", json);
            StringAssert.Contains("gate_xor_test", json);

            // 3. Deserialize into clean model
            CircuitModel restoredModel = new CircuitModel();
            bool success = CircuitJsonSerializer.DeserializeFromJson(json, restoredModel, out string restoredName);

            // 4. Validate equivalence
            Assert.IsTrue(success);
            Assert.AreEqual("Roundtrip Test Circuit", restoredName);
            Assert.AreEqual(originalModel.NodeCount, restoredModel.NodeCount);
            Assert.AreEqual(originalModel.WireCount, restoredModel.WireCount);

            var restoredGate = restoredModel.FindNode("gate_xor_test") as LogicGate;
            Assert.IsNotNull(restoredGate);
            Assert.AreEqual(GateType.XOR, restoredGate.GateType);
            Assert.AreEqual(new Vector3(4f, 5f, 6f), restoredGate.Position);
        }
    }
}
