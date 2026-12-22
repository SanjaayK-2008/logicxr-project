using System;
using System.Collections.Generic;
using UnityEngine;
using LogicXR.Core;
using LogicXR.Diagnostics;

namespace LogicXR.Inspection
{
    public enum XRayRenderMode
    {
        Normal,
        TransparentGhost,
        SignalFlowOnly
    }

    [Serializable]
    public class DependencyTraceResult
    {
        public string TargetNodeId;
        public List<string> UpstreamNodeIds = new List<string>();
        public List<string> DownstreamNodeIds = new List<string>();
        public List<string> TraversedWireIds = new List<string>();
    }

    /// <summary>
    /// Innovation 5: X-Ray Circuit Inspection System.
    /// Traverses the mathematical CircuitModel graph to expose internal node dependencies,
    /// highlight unconnected or floating pins, and project upstream/downstream causal pathways.
    /// </summary>
    public class XRayInspectionController : MonoBehaviour
    {
        private static XRayInspectionController s_Instance;
        public static XRayInspectionController Instance => s_Instance;

        [Header("X-Ray View Configuration")]
        [SerializeField] private XRayRenderMode m_RenderMode = XRayRenderMode.Normal;
        [SerializeField] private bool m_HighlightFloatingPins = true;
        [SerializeField] private bool m_TraceDependenciesOnSelect = true;

        private string m_SelectedNodeId;
        private DependencyTraceResult m_ActiveTrace;

        public XRayRenderMode RenderMode { get => m_RenderMode; set => SetRenderMode(value); }
        public string SelectedNodeId => m_SelectedNodeId;
        public DependencyTraceResult ActiveTrace => m_ActiveTrace;

        public event Action<XRayRenderMode> OnRenderModeChanged;
        public event Action<DependencyTraceResult> OnDependencyTraced;
        public event Action<List<LogicPin>> OnFloatingPinsIdentified;

        private void Awake()
        {
            if (s_Instance != null && s_Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            s_Instance = this;
        }

        public void SetRenderMode(XRayRenderMode mode)
        {
            m_RenderMode = mode;
            LogicLogger.Log(LogCategory.Interaction, $"X-Ray inspection mode set to: {mode}");
            OnRenderModeChanged?.Invoke(mode);
        }

        public DependencyTraceResult InspectNodeDependencies(string nodeId)
        {
            m_SelectedNodeId = nodeId;
            m_ActiveTrace = new DependencyTraceResult { TargetNodeId = nodeId };

            if (CircuitManager.Instance == null || CircuitManager.Instance.ActiveModel == null)
                return m_ActiveTrace;

            var model = CircuitManager.Instance.ActiveModel;
            var targetNode = model.FindNode(nodeId);
            if (targetNode == null) return m_ActiveTrace;

            // 1. Trace Upstream (Sources driving input pins)
            foreach (var inPin in targetNode.InputPins)
            {
                foreach (var wire in model.Wires.Values)
                {
                    if (wire.TargetPinId == inPin.Id)
                    {
                        m_ActiveTrace.TraversedWireIds.Add(wire.Id);
                        var srcPin = model.FindPin(wire.SourcePinId);
                        if (srcPin != null && srcPin.OwnerNode != null && !m_ActiveTrace.UpstreamNodeIds.Contains(srcPin.OwnerNode.Id))
                        {
                            m_ActiveTrace.UpstreamNodeIds.Add(srcPin.OwnerNode.Id);
                        }
                    }
                }
            }

            // 2. Trace Downstream (Sinks driven by output pins)
            foreach (var outPin in targetNode.OutputPins)
            {
                foreach (var wire in model.Wires.Values)
                {
                    if (wire.SourcePinId == outPin.Id)
                    {
                        m_ActiveTrace.TraversedWireIds.Add(wire.Id);
                        var tgtPin = model.FindPin(wire.TargetPinId);
                        if (tgtPin != null && tgtPin.OwnerNode != null && !m_ActiveTrace.DownstreamNodeIds.Contains(tgtPin.OwnerNode.Id))
                        {
                            m_ActiveTrace.DownstreamNodeIds.Add(tgtPin.OwnerNode.Id);
                        }
                    }
                }
            }

            OnDependencyTraced?.Invoke(m_ActiveTrace);
            LogicLogger.Log(LogCategory.Interaction, $"X-Ray Traced Node [{targetNode.Label}]: {m_ActiveTrace.UpstreamNodeIds.Count} Upstream, {m_ActiveTrace.DownstreamNodeIds.Count} Downstream.");
            return m_ActiveTrace;
        }

        public List<LogicPin> ScanForFloatingPins()
        {
            List<LogicPin> floatingPins = new List<LogicPin>();
            if (CircuitManager.Instance?.ActiveModel == null) return floatingPins;

            var model = CircuitManager.Instance.ActiveModel;
            foreach (var node in model.Nodes.Values)
            {
                foreach (var inPin in node.InputPins)
                {
                    if (inPin.ConnectedWireIds.Count == 0)
                    {
                        floatingPins.Add(inPin);
                    }
                }
            }

            OnFloatingPinsIdentified?.Invoke(floatingPins);
            return floatingPins;
        }
    }
}
