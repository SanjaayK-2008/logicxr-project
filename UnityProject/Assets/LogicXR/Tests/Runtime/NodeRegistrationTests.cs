using NUnit.Framework;
using UnityEngine;
using LogicXR.Core;

namespace LogicXR.Tests.Runtime
{
    [TestFixture]
    public class NodeRegistrationTests
    {
        [Test]
        public void NodeRegistry_PreventsDuplicateIds_AndCascadesWireRemoval()
        {
            var model = new CircuitModel();
            var nodeA = new InputNode("node_1", InputNodeType.ToggleSwitch, Vector3.zero);
            var nodeDuplicate = new InputNode("node_1", InputNodeType.ConstantHigh, Vector3.one);
            var nodeB = new OutputNode("node_2", OutputNodeType.LEDProbe, Vector3.zero);

            Assert.IsTrue(model.AddNode(nodeA));
            Assert.IsFalse(model.AddNode(nodeDuplicate), "Duplicate node ID must be rejected.");

            Assert.IsTrue(model.AddNode(nodeB));
            Assert.IsTrue(model.AddWire(nodeA.OutputPin.Id, nodeB.InputPin.Id, out var wire));
            Assert.AreEqual(1, model.WireCount);

            // Removing nodeA should automatically remove connecting wires
            model.RemoveNode("node_1");
            Assert.AreEqual(1, model.NodeCount);
            Assert.AreEqual(0, model.WireCount, "Wire must be removed when attached node is removed.");
        }
    }
}
