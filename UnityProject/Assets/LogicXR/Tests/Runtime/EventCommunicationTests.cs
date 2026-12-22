using NUnit.Framework;
using UnityEngine;
using LogicXR.Core;
using LogicXR.Events;

namespace LogicXR.Tests.Runtime
{
    [TestFixture]
    public class EventCommunicationTests
    {
        [TearDown]
        public void Teardown()
        {
            EventBus.Clear();
        }

        [Test]
        public void EventBus_PublishesAndSubscribesStronglyTypedEvents()
        {
            bool eventFired = false;
            string receivedWireId = null;

            EventBus.Subscribe<WireConnectedEvent>(e =>
            {
                eventFired = true;
                receivedWireId = e.Wire.Id;
            });

            var wire = new LogicWire("test_wire_123", "pinA", "pinB");
            EventBus.Publish(new WireConnectedEvent(wire));

            Assert.IsTrue(eventFired);
            Assert.AreEqual("test_wire_123", receivedWireId);
        }
    }
}
