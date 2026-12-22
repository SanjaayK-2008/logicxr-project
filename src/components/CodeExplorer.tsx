import React, { useState } from 'react';
import {
  Code2,
  FileCode,
  Check,
  Copy,
  Folder,
  Layers,
  ChevronRight,
  ChevronDown,
  Terminal,
  Cpu,
} from 'lucide-react';

interface CodeFileItem {
  id: string;
  name: string;
  path: string;
  category: 'Core' | 'Events' | 'Serialization' | 'Interaction' | 'Hardware' | 'Debugging' | 'Assessment' | 'Tests' | 'Backend';
  description: string;
}

export const CodeExplorer: React.FC = () => {
  const [selectedFileId, setSelectedFileId] = useState<string>('CircuitModel');
  const [copied, setCopied] = useState<boolean>(false);

  const fileList: CodeFileItem[] = [
    {
      id: 'CircuitModel',
      name: 'CircuitModel.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Core/CircuitModel.cs',
      category: 'Core',
      description: 'Central mathematical graph data structure with event-driven delta cycle evaluation loop.',
    },
    {
      id: 'CircuitManager',
      name: 'CircuitManager.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Core/CircuitManager.cs',
      category: 'Core',
      description: 'Singleton orchestrator managing simulation clock (Run, Pause, Step) and active circuit.',
    },
    {
      id: 'LogicGate',
      name: 'LogicGate.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Core/LogicGate.cs',
      category: 'Core',
      description: 'Standard combinational & sequential boolean gates (AND, OR, NOT, NAND, NOR, XOR, D-FF, MUX, FullAdder).',
    },
    {
      id: 'SignalState',
      name: 'SignalState.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Core/SignalState.cs',
      category: 'Core',
      description: '4-State digital logic model (Low, High, HighZ, Contention, Unknown) and wired-AND resolver.',
    },
    {
      id: 'EventBus',
      name: 'EventBus.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Events/EventBus.cs',
      category: 'Events',
      description: 'High-performance, decoupled Pub/Sub broker for typed circuit events.',
    },
    {
      id: 'CircuitJsonSerializer',
      name: 'CircuitJsonSerializer.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Serialization/CircuitJsonSerializer.cs',
      category: 'Serialization',
      description: 'Bidirectional JSON serialization matching versioned CircuitDataDTO schemas.',
    },
    {
      id: 'DesktopSimulatorController',
      name: 'DesktopSimulatorController.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Interaction/DesktopSimulatorController.cs',
      category: 'Interaction',
      description: 'WASD movement, mouse look, raycast wiring, and keys 1-9 for development without a headset.',
    },
    {
      id: 'XRHandsAdapter',
      name: 'XRHandsAdapter.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Interaction/XRHandsAdapter.cs',
      category: 'Interaction',
      description: 'Meta Quest 3/3S optical hand tracking gestures (index pinch wiring and finger poke).',
    },
    {
      id: 'IHardwareBridge',
      name: 'IHardwareBridge.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Hardware/IHardwareBridge.cs',
      category: 'Hardware',
      description: 'Extensible interface for physical FPGA (Spartan-7/Artix-7), Arduino, and WebSerial GPIO sync.',
    },
    {
      id: 'FaultInjector',
      name: 'FaultInjector.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Debugging/FaultInjector.cs',
      category: 'Debugging',
      description: 'Injects stuck-at-0, stuck-at-1, open-circuit, and jitter faults for digital troubleshooting labs.',
    },
    {
      id: 'TruthTableVerifier',
      name: 'TruthTableVerifier.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Assessment/TruthTableVerifier.cs',
      category: 'Assessment',
      description: 'Exercises exhaustive 2^N input vectors to auto-grade combinational and sequential designs.',
    },
    {
      id: 'LogicGateExplorerController',
      name: 'LogicGateExplorerController.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Core/LogicGateExplorerController.cs',
      category: 'Core',
      description: 'Innovation 2: Interactive 3D gate inspector with live truth tables and formal boolean expressions.',
    },
    {
      id: 'SignalPropagationAnimator',
      name: 'SignalPropagationAnimator.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Core/SignalPropagationAnimator.cs',
      category: 'Core',
      description: 'Innovation 3: Object-pooled signal wave propagation animator along wire nets.',
    },
    {
      id: 'XRayInspectionController',
      name: 'XRayInspectionController.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Core/XRayInspectionController.cs',
      category: 'Core',
      description: 'Innovation 5: X-Ray internal causal dependency tracer and floating pin scanner.',
    },
    {
      id: 'MeasurementWorkstation',
      name: 'MeasurementWorkstation.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Core/MeasurementWorkstation.cs',
      category: 'Debugging',
      description: 'Innovation 6: 8-Channel virtual oscilloscope & logic analyzer with cursors and edge trigger.',
    },
    {
      id: 'FaultHunterEngine',
      name: 'FaultHunterEngine.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Core/FaultHunterEngine.cs',
      category: 'Debugging',
      description: 'Innovation 7: Hidden fault injector with instructor challenge key and diagnostic efficiency scoring.',
    },
    {
      id: 'TimeTravelReplayEngine',
      name: 'TimeTravelReplayEngine.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Core/TimeTravelReplayEngine.cs',
      category: 'Debugging',
      description: 'Innovation 8: Deterministic time-travel replay engine and first anomaly detector.',
    },
    {
      id: 'TimingAnalysisEngine',
      name: 'TimingAnalysisEngine.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Core/TimingAnalysisEngine.cs',
      category: 'Core',
      description: 'Innovation 9: Inertial delay simulator, race condition detector, and setup/hold violation checker.',
    },
    {
      id: 'BooleanKMapStudio',
      name: 'BooleanKMapStudio.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Core/BooleanKMapStudio.cs',
      category: 'Core',
      description: 'Innovation 10: 2, 3, 4-variable Karnaugh mapping with Gray code indexing and De Morgan verification.',
    },
    {
      id: 'CircuitRepairAndDiagnosis',
      name: 'CircuitRepairAndDiagnosis.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Core/CircuitRepairAndDiagnosis.cs',
      category: 'Core',
      description: 'Innovations 11 & 12: Evidence-based hypothesis tracker and physical circuit repair workshop.',
    },
    {
      id: 'AutomatedVerificationBench',
      name: 'AutomatedVerificationBench.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Core/AutomatedVerificationBench.cs',
      category: 'Assessment',
      description: 'Innovation 13: Exhaustive 2^N test vector generator and fault coverage analyzer.',
    },
    {
      id: 'ESP32HardwareManager',
      name: 'ESP32HardwareManager.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Hardware/ESP32HardwareManager.cs',
      category: 'Hardware',
      description: 'Innovation 14: Real ESP32 serial bridge, GPIO mapping, and physical 74HC IC testbenches.',
    },
    {
      id: 'DigitalTwinManager',
      name: 'DigitalTwinManager.cs',
      path: 'UnityProject/Assets/LogicXR/Scripts/Progression/DigitalTwinManager.cs',
      category: 'Assessment',
      description: 'Innovation 15: Persistent student digital twin portfolio across all 15 innovations.',
    },
    {
      id: 'ESP32Firmware',
      name: 'esp32_logicxr_bridge.ino',
      path: 'firmware/esp32_logicxr_bridge.ino',
      category: 'Hardware',
      description: 'Innovation 14: ESP32 Arduino C++ firmware for safe 3.3V GPIO driving and 74HC IC testing.',
    },
    {
      id: 'CircuitModelTests',
      name: 'CircuitModelTests.cs',
      path: 'UnityProject/Assets/LogicXR/Tests/Editor/CircuitModelTests.cs',
      category: 'Tests',
      description: 'NUnit test suite verifying AND, XOR, D-FF edge triggering and feedback loops.',
    },
    {
      id: 'FastAPIMain',
      name: 'main.py (FastAPI)',
      path: 'backend/main.py',
      category: 'Backend',
      description: 'Python FastAPI server with SQLite persistence for student profiles, progression, and circuits.',
    },
  ];

  const codeSnippets: Record<string, string> = {
    CircuitModel: `using System;
using System.Collections.Generic;
using UnityEngine;

namespace LogicXR.Core
{
    /// <summary>
    /// Pure graph-based mathematical circuit model.
    /// Acts as the single source of truth for all digital logic evaluation in LogicXR.
    /// Independent of Unity GameObjects, XR transforms, or visual meshes.
    /// </summary>
    [Serializable]
    public class CircuitModel
    {
        private readonly Dictionary<string, LogicNode> m_Nodes = new Dictionary<string, LogicNode>();
        private readonly Dictionary<string, LogicWire> m_Wires = new Dictionary<string, LogicWire>();
        private readonly Dictionary<string, LogicPin> m_PinRegistry = new Dictionary<string, LogicPin>();

        [SerializeField] private int m_MaxDeltaCycles = 64;

        public IReadOnlyDictionary<string, LogicNode> Nodes => m_Nodes;
        public IReadOnlyDictionary<string, LogicWire> Wires => m_Wires;

        public int EvaluateCircuit()
        {
            int deltaCycle = 0;
            bool networkChanged = true;

            while (networkChanged && deltaCycle < m_MaxDeltaCycles)
            {
                networkChanged = false;
                deltaCycle++;

                // 1. Propagate signals across all wires
                foreach (var wire in m_Wires.Values)
                {
                    if (m_PinRegistry.TryGetValue(wire.SourcePinId, out var srcPin) &&
                        m_PinRegistry.TryGetValue(wire.TargetPinId, out var tgtPin))
                    {
                        SignalState propagated = wire.TransmitSignal(srcPin.CurrentState);
                        if (tgtPin.CurrentState != propagated)
                        {
                            tgtPin.SetState(propagated);
                            tgtPin.OwnerNode?.MarkDirty();
                            networkChanged = true;
                        }
                    }
                }

                // 2. Evaluate all dirty nodes
                foreach (var node in m_Nodes.Values)
                {
                    if (node.IsDirty && node.Evaluate())
                    {
                        networkChanged = true;
                    }
                }
            }
            return deltaCycle;
        }
    }
}`,
    CircuitManager: `using System;
using UnityEngine;
using LogicXR.Events;
using LogicXR.Diagnostics;

namespace LogicXR.Core
{
    public class CircuitManager : MonoBehaviour
    {
        private static CircuitManager s_Instance;
        public static CircuitManager Instance => s_Instance;

        [SerializeField] private SimulationMode m_Mode = SimulationMode.Continuous;
        [SerializeField] [Range(0.1f, 100f)] private float m_SimulationClockHz = 10f;
        private CircuitModel m_ActiveModel;

        public void StepSimulation()
        {
            if (m_ActiveModel == null) return;
            int cyclesUsed = m_ActiveModel.EvaluateCircuit();
            EventBus.Publish(new CircuitEvaluatedEvent(Time.frameCount, cyclesUsed));
        }

        public LogicGate SpawnGate(GateType type, Vector3 position, string label = null)
        {
            string gateId = $"gate_{type}_{Guid.NewGuid().ToString().Substring(0, 8)}";
            LogicGate gate = new LogicGate(gateId, type, position, label);
            m_ActiveModel.AddNode(gate);
            EventBus.Publish(new NodeAddedEvent(gate));
            return gate;
        }
    }
}`,
    FastAPIMain: `from fastapi import FastAPI, HTTPException
from database import init_db, get_connection
from models import CircuitDataDTO, StudentCreate, AssessmentSubmission

app = FastAPI(title="LOGICXR Laboratory Services", version="1.0.0")

@app.post("/api/assessment/verify")
def verify_assessment(submission: AssessmentSubmission):
    # Evaluates truth table vectors against formal boolean specifications
    # Returns vector discrepancies, total passed, and rubric percentage score
    pass`,
  };

  const selectedFile = fileList.find(f => f.id === selectedFileId) || fileList[0];
  const activeSnippet = codeSnippets[selectedFile.id] || `// Full source code available in repository:\n// ${selectedFile.path}`;

  const copyCode = () => {
    navigator.clipboard.writeText(activeSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="h-full bg-slate-950 p-4 overflow-y-auto">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Code2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <span>Unity 6 C# Architecture Explorer</span>
                <span className="text-xs px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-800/40">
                  OpenXR / C# 12
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Explore the modular C# classes, assembly definitions, NUnit test fixtures, and FastAPI backend models.
              </p>
            </div>
          </div>
        </div>

        {/* Explorer Workspace */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* File Navigation Tree */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-2 pb-2 border-b border-slate-800">
              Architecture Files & Modules
            </div>

            <div className="space-y-1 max-h-[500px] overflow-y-auto">
              {fileList.map(file => {
                const isSelected = selectedFileId === file.id;
                return (
                  <button
                    key={file.id}
                    onClick={() => setSelectedFileId(file.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs transition flex items-center justify-between ${
                      isSelected
                        ? 'bg-cyan-950 border border-cyan-500/60 text-cyan-200'
                        : 'hover:bg-slate-800/60 text-slate-300 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileCode className={`w-4 h-4 shrink-0 ${isSelected ? 'text-cyan-400' : 'text-slate-500'}`} />
                      <span className="font-mono font-medium truncate">{file.name}</span>
                    </div>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 uppercase">
                      {file.category}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Code Viewer Panel */}
          <div className="md:col-span-2 bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-col space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div>
                <div className="font-mono text-sm font-bold text-slate-100">{selectedFile.name}</div>
                <div className="text-[11px] text-slate-400 font-mono">{selectedFile.path}</div>
              </div>
              <button
                onClick={copyCode}
                className="flex items-center gap-1 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs border border-slate-700 transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="text-xs text-slate-300 bg-slate-950 p-2.5 rounded border border-slate-800/80">
              {selectedFile.description}
            </div>

            <pre className="flex-1 bg-[#05080f] p-4 rounded-lg font-mono text-xs text-slate-200 overflow-x-auto border border-slate-900 leading-relaxed max-h-[420px]">
              <code>{activeSnippet}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
