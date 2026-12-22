using LogicXR.Core;

namespace LogicXR.Interaction
{
    /// <summary>
    /// Strict interface decoupling XR 3D visual GameObjects from the underlying CircuitModel.
    /// Guarantees that visual representations never become the source of truth for logic evaluation.
    /// </summary>
    public interface IInteractableLogicElement
    {
        string LogicalElementId { get; }
        LogicNode UnderlyingNode { get; }
        void BindLogicalNode(LogicNode node);
        void RefreshVisualState();
        void OnXRHoverEntered();
        void OnXRHoverExited();
        void OnXRSelectTriggered();
    }
}
