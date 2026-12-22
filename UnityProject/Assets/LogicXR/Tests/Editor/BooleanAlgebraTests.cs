using NUnit.Framework;
using LogicXR.BooleanAlgebra;

namespace LogicXR.Tests.Editor
{
    [TestFixture]
    public class BooleanAlgebraTests
    {
        [Test]
        public void DeMorgansLaw_IsMathematicallyEquivalent()
        {
            var studio = new GameObject().AddComponent<BooleanKMapStudio>();

            // De Morgan Law 1: ~(A · B) == ~A + ~B
            bool law1Equiv = studio.CheckEquivalence(
                inputs => !(inputs[0] && inputs[1]),
                inputs => (!inputs[0]) || (!inputs[1]),
                2
            );
            Assert.IsTrue(law1Equiv, "De Morgan Law 1 must be computationally equivalent.");

            // De Morgan Law 2: ~(A + B) == ~A · ~B
            bool law2Equiv = studio.CheckEquivalence(
                inputs => !(inputs[0] || inputs[1]),
                inputs => (!inputs[0]) && (!inputs[1]),
                2
            );
            Assert.IsTrue(law2Equiv, "De Morgan Law 2 must be computationally equivalent.");
        }

        [Test]
        public void KMapGrayCodeCoordinates_MapCorrectlyToMinterms()
        {
            var studio = new GameObject().AddComponent<BooleanKMapStudio>();
            studio.InitializeKMap(3); // 3-variable map (A on rows, BC on cols with Gray sequence 00, 01, 11, 10)

            // Cell (0, 0) -> A=0, BC=00 -> m0
            Assert.AreEqual(0, studio.CoordinatesToMinterm(0, 0));

            // Cell (0, 1) -> A=0, BC=01 -> m1
            Assert.AreEqual(1, studio.CoordinatesToMinterm(0, 1));

            // Cell (0, 2) -> A=0, BC=11 -> m3 (Gray code ordering!)
            Assert.AreEqual(3, studio.CoordinatesToMinterm(0, 2));

            // Cell (0, 3) -> A=0, BC=10 -> m2 (Gray code ordering!)
            Assert.AreEqual(2, studio.CoordinatesToMinterm(0, 3));

            // Cell (1, 2) -> A=1, BC=11 -> m7
            Assert.AreEqual(7, studio.CoordinatesToMinterm(1, 2));
        }
    }
}
