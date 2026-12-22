using System;
using UnityEngine;
using LogicXR.Events;
using LogicXR.Diagnostics;

namespace LogicXR.Core
{
    public enum SimulationMode
    {
        Continuous,
        Paused,
        StepByStep
    }

    /// <summary>
    /// Central manager for the LogicXR laboratory environment.
    /// Manages the authoritative CircuitModel, simulation clock loop, and cross-subsystem orchestration.
    /// Guarantees that visual representations never become the source of truth.
    /// </summary>
    public class CircuitManager : MonoBehaviour
    {
        private static CircuitManager s_Instance;
        public static CircuitManager Instance => s_Instance;

        [Header("Simulation Configuration")]
        [SerializeField] private SimulationMode m_Mode = SimulationMode.Continuous;
        [SerializeField] [Range(0.1f, 100f)] private float m_SimulationClockHz = 10f;
        [SerializeField] private int m_MaxDeltaCycles = 64;
        [SerializeField] private bool m_EvaluateOnAwake = true;

        private CircuitModel m_ActiveModel;
        private float m_StepTimer = 0f;
        private int m_TotalEvaluationFrames = 0;

        public CircuitModel ActiveModel => m_ActiveModel;
        public SimulationMode Mode { get => m_Mode; set => SetSimulationMode(value); }
        public float SimulationClockHz { get => m_SimulationClockHz; set => m_SimulationClockHz = Mathf.Clamp(value, 0.1f, 1000f); }
        public int TotalEvaluationFrames => m_TotalEvaluationFrames;

        private void Awake()
        {
            if (s_Instance != null && s_Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            s_Instance = this;
            DontDestroyOnLoad(gameObject);

            InitializeModel();
        }

        private void InitializeModel()
        {
            m_ActiveModel = new CircuitModel(m_MaxDeltaCycles);
            m_ActiveModel.OnEvaluationWarning += HandleEvaluationWarning;
            LogicLogger.Log(LogCategory.Circuit, "Authoritative CircuitModel initialized.");
        }

        private void Update()
        {
            if (m_ActiveModel == null) return;

            // Tick clocks on input nodes
            float dt = Time.deltaTime;
            foreach (var node in m_ActiveModel.Nodes.Values)
            {
                if (node is InputNode inputNode)
                {
                    inputNode.TickClock(dt);
                }
            }

            if (m_Mode == SimulationMode.Continuous)
            {
                m_StepTimer += dt;
                float stepInterval = 1.0f / m_SimulationClockHz;
                if (m_StepTimer >= stepInterval)
                {
                    m_StepTimer = 0f;
                    StepSimulation();
                }
            }
        }

        public void StepSimulation()
        {
            if (m_ActiveModel == null) return;

            int cyclesUsed = m_ActiveModel.EvaluateCircuit();
            m_TotalEvaluationFrames++;

            EventBus.Publish(new CircuitEvaluatedEvent(m_TotalEvaluationFrames, cyclesUsed));
        }

        public void SetSimulationMode(SimulationMode mode)
        {
            m_Mode = mode;
            LogicLogger.Log(LogCategory.Circuit, $"Simulation mode changed to: {mode}");
            EventBus.Publish(new SimulationModeChangedEvent(mode));
        }

        public LogicGate SpawnGate(GateType type, Vector3 position, string label = null)
        {
            string gateId = $"gate_{type}_{Guid.NewGuid().ToString().Substring(0, 8)}";
            LogicGate gate = new LogicGate(gateId, type, position, label);
            m_ActiveModel.AddNode(gate);
            EventBus.Publish(new NodeAddedEvent(gate));
            return gate;
        }

        public InputNode SpawnInputNode(InputNodeType type, Vector3 position, string label = null)
        {
            string nodeId = $"input_{type}_{Guid.NewGuid().ToString().Substring(0, 8)}";
            InputNode inputNode = new InputNode(nodeId, type, position, label);
            m_ActiveModel.AddNode(inputNode);
            EventBus.Publish(new NodeAddedEvent(inputNode));
            return inputNode;
        }

        public OutputNode SpawnOutputNode(OutputNodeType type, Vector3 position, string label = null)
        {
            string nodeId = $"output_{type}_{Guid.NewGuid().ToString().Substring(0, 8)}";
            OutputNode outputNode = new OutputNode(nodeId, type, position, label);
            m_ActiveModel.AddNode(outputNode);
            EventBus.Publish(new NodeAddedEvent(outputNode));
            return outputNode;
        }

        public bool ConnectPins(string sourcePinId, string targetPinId, out LogicWire createdWire)
        {
            bool success = m_ActiveModel.AddWire(sourcePinId, targetPinId, out createdWire);
            if (success && createdWire != null)
            {
                EventBus.Publish(new WireConnectedEvent(createdWire));
            }
            return success;
        }

        public bool RemoveElement(string elementId)
        {
            if (m_ActiveModel.Nodes.ContainsKey(elementId))
            {
                bool removed = m_ActiveModel.RemoveNode(elementId);
                if (removed) EventBus.Publish(new NodeRemovedEvent(elementId));
                return removed;
            }
            if (m_ActiveModel.Wires.ContainsKey(elementId))
            {
                bool removed = m_ActiveModel.RemoveWire(elementId);
                if (removed) EventBus.Publish(new WireRemovedEvent(elementId));
                return removed;
            }
            return false;
        }

        public void ResetCircuit()
        {
            m_ActiveModel.Clear();
            m_TotalEvaluationFrames = 0;
            EventBus.Publish(new CircuitResetEvent());
            LogicLogger.Log(LogCategory.Circuit, "Circuit model reset to blank state.");
        }

        private void HandleEvaluationWarning(string warning)
        {
            LogicLogger.LogWarning(LogCategory.Circuit, warning);
        }
    }
}
