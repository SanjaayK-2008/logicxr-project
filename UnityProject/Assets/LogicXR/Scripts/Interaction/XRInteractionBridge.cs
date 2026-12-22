using System;
using UnityEngine;
using LogicXR.Core;
using LogicXR.Diagnostics;

namespace LogicXR.Interaction
{
    public enum ActiveToolMode
    {
        Selector,
        WireTool,
        LogicProbe,
        FaultInjector,
        Eraser
    }

    /// <summary>
    /// Connects Unity XR Interaction Toolkit (OpenXR) interactors with LogicXR operations.
    /// Manages ray/direct interactors, active tool state, and breadboard socket placement.
    /// </summary>
    public class XRInteractionBridge : MonoBehaviour
    {
        [Header("XR Tool Configuration")]
        [SerializeField] private ActiveToolMode m_ActiveTool = ActiveToolMode.Selector;
        [SerializeField] private LayerMask m_InteractableLayer;

        private LogicPin m_PendingWireSourcePin;

        public ActiveToolMode ActiveTool { get => m_ActiveTool; set => SetActiveTool(value); }
        public LogicPin PendingWireSourcePin => m_PendingWireSourcePin;

        public event Action<ActiveToolMode> OnToolChanged;
        public event Action<LogicPin> OnWireStartStarted;
        public event Action OnWireCancelled;

        public void SetActiveTool(ActiveToolMode tool)
        {
            m_ActiveTool = tool;
            CancelWireDrawing();
            LogicLogger.Log(LogCategory.Interaction, $"XR active tool changed to: {tool}");
            OnToolChanged?.Invoke(tool);
        }

        public void OnPinInteracted(LogicPin pin)
        {
            if (pin == null) return;

            if (m_ActiveTool == ActiveToolMode.WireTool)
            {
                if (m_PendingWireSourcePin == null)
                {
                    // Start wire from output pin
                    if (pin.Direction == PinDirection.Output || pin.Direction == PinDirection.Bidirectional)
                    {
                        m_PendingWireSourcePin = pin;
                        OnWireStartStarted?.Invoke(pin);
                        LogicLogger.Log(LogCategory.Interaction, $"Started wire from pin: {pin.Name} ({pin.Id})");
                    }
                    else
                    {
                        LogicLogger.LogWarning(LogCategory.Interaction, "Cannot start wire from an input pin. Select an output pin first.");
                    }
                }
                else
                {
                    // Finish wire on input pin
                    if (pin.Direction == PinDirection.Input || pin.Direction == PinDirection.Bidirectional)
                    {
                        if (CircuitManager.Instance.ConnectPins(m_PendingWireSourcePin.Id, pin.Id, out var wire))
                        {
                            LogicLogger.Log(LogCategory.Interaction, $"Wire completed between {m_PendingWireSourcePin.Name} and {pin.Name}");
                        }
                    }
                    else
                    {
                        LogicLogger.LogWarning(LogCategory.Interaction, "Target pin must be an input pin.");
                    }
                    m_PendingWireSourcePin = null;
                }
            }
            else if (m_ActiveTool == ActiveToolMode.LogicProbe)
            {
                LogicLogger.Log(LogCategory.Interaction, $"Logic Probe on Pin [{pin.Name}]: State = {pin.CurrentState}");
            }
        }

        public void CancelWireDrawing()
        {
            if (m_PendingWireSourcePin != null)
            {
                m_PendingWireSourcePin = null;
                OnWireCancelled?.Invoke();
            }
        }
    }
}
