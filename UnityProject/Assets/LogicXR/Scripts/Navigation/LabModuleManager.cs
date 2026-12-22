using System;
using System.Collections.Generic;
using UnityEngine;
using LogicXR.Core;
using LogicXR.Diagnostics;

namespace LogicXR.Navigation
{
    [Serializable]
    public class LabModuleDefinition
    {
        public string LabId;
        public string Title;
        public string Description;
        public LogicXRScene TargetScene;
        public int DifficultyStars;
        public List<string> LearningObjectives = new List<string>();
        public string StarterCircuitJson;
    }

    /// <summary>
    /// Manages the structured academic curriculum, objectives, and lab modules.
    /// Bridges student progression and active laboratory scenes.
    /// </summary>
    public class LabModuleManager : MonoBehaviour
    {
        private static LabModuleManager s_Instance;
        public static LabModuleManager Instance => s_Instance;

        [SerializeField] private List<LabModuleDefinition> m_AvailableModules = new List<LabModuleDefinition>();
        private LabModuleDefinition m_ActiveModule;

        public IReadOnlyList<LabModuleDefinition> AvailableModules => m_AvailableModules;
        public LabModuleDefinition ActiveModule => m_ActiveModule;

        public event Action<LabModuleDefinition> OnLabModuleActivated;

        private void Awake()
        {
            if (s_Instance != null && s_Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            s_Instance = this;
            DontDestroyOnLoad(gameObject);

            InitializeDefaultCurriculum();
        }

        private void InitializeDefaultCurriculum()
        {
            m_AvailableModules = new List<LabModuleDefinition>
            {
                new LabModuleDefinition
                {
                    LabId = "LAB_01_HALF_ADDER",
                    Title = "Lab 1: Half Adder Combinational Synthesis",
                    Description = "Build a 1-bit half adder using basic gates. Observe XOR for sum and AND for carry.",
                    TargetScene = LogicXRScene.CircuitLaboratory,
                    DifficultyStars = 1,
                    LearningObjectives = new List<string> { "Analyze truth tables", "Wire XOR & AND gates", "Validate sum and carry outputs" }
                },
                new LabModuleDefinition
                {
                    LabId = "LAB_02_FULL_ADDER",
                    Title = "Lab 2: Cascaded Carry & Full Adder Design",
                    Description = "Extend 1-bit arithmetic to accommodate incoming carry (Cin) using 2 half adders and an OR gate.",
                    TargetScene = LogicXRScene.CircuitLaboratory,
                    DifficultyStars = 2,
                    LearningObjectives = new List<string> { "Implement 3-input addition", "Handle carry propagation delay", "Build hierarchical subcircuits" }
                },
                new LabModuleDefinition
                {
                    LabId = "LAB_03_MUX_2TO1",
                    Title = "Lab 3: Data Routing with Multiplexers",
                    Description = "Construct a 2-to-1 multiplexer using AND-OR-INVERT logic and test select line control.",
                    TargetScene = LogicXRScene.CircuitLaboratory,
                    DifficultyStars = 2,
                    LearningObjectives = new List<string> { "Digital multiplexing concepts", "Data selector bus control", "Timing glitch inspection" }
                },
                new LabModuleDefinition
                {
                    LabId = "LAB_04_D_FLIP_FLOP",
                    Title = "Lab 4: Synchronous Sequential Clocking",
                    Description = "Investigate setup time, hold time, and edge triggering with D-FlipFlops and timing probes.",
                    TargetScene = LogicXRScene.DebuggingLaboratory,
                    DifficultyStars = 3,
                    LearningObjectives = new List<string> { "Rising-edge register storage", "Clock pulse generator tuning", "Setup and hold violation analysis" }
                },
                new LabModuleDefinition
                {
                    LabId = "LAB_05_FAULT_ISOLATION",
                    Title = "Lab 5: Digital Debugging & Fault Diagnosis",
                    Description = "Use the logic probe, oscilloscope, and multimeter to identify hidden stuck-at and open-circuit faults.",
                    TargetScene = LogicXRScene.DebuggingLaboratory,
                    DifficultyStars = 4,
                    LearningObjectives = new List<string> { "Use handheld logic probe", "Inspect multi-channel oscilloscope waveforms", "Isolate stuck-at-0 and stuck-at-1 faults" }
                },
                new LabModuleDefinition
                {
                    LabId = "LAB_06_HARDWARE_BRIDGE",
                    Title = "Lab 6: Hardware-in-the-Loop FPGA Bridge",
                    Description = "Interface your XR virtual breadboard directly with physical FPGA GPIO or Arduino microcontroller.",
                    TargetScene = LogicXRScene.HardwareLaboratory,
                    DifficultyStars = 5,
                    LearningObjectives = new List<string> { "WebSerial / UART protocol streaming", "Hardware pin state mirroring", "Physical-virtual hybrid loopback testing" }
                }
            };
        }

        public void StartLab(string labId)
        {
            var module = m_AvailableModules.Find(m => m.LabId == labId);
            if (module != null)
            {
                m_ActiveModule = module;
                LogicLogger.Log(LogCategory.Navigation, $"Activated academic module: {module.Title}");
                OnLabModuleActivated?.Invoke(module);
                SceneNavigator.Instance?.LoadScene(module.TargetScene);
            }
        }
    }
}
