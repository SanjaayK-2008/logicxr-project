import React, { useState, useEffect, useRef } from 'react';
import { CircuitEngine } from './engine/CircuitEngine';
import {
  SignalState,
  GateType,
  InputNodeType,
  OutputNodeType,
  LogicNode,
  PinDirection,
} from './types/circuit';
import { Navbar, LabScene } from './components/Navbar';
import { CanvasWorkbench } from './components/CanvasWorkbench';
import { DebuggingLab } from './components/DebuggingLab';
import { HardwareLab } from './components/HardwareLab';
import { AssessmentLab } from './components/AssessmentLab';
import { MainMenuLab } from './components/MainMenuLab';
import { CodeExplorer } from './components/CodeExplorer';
import { GateExplorerLab } from './components/GateExplorerLab';
import { XRayInspectionLab } from './components/XRayInspectionLab';
import { TimeTravelLab } from './components/TimeTravelLab';
import { TimingLab } from './components/TimingLab';
import { BooleanKMapLab } from './components/BooleanKMapLab';
import { CircuitRepairLab } from './components/CircuitRepairLab';
import { DigitalTwinLab } from './components/DigitalTwinLab';

export default function App() {
  const [engine] = useState<CircuitEngine>(() => new CircuitEngine(64));
  const [currentScene, setCurrentScene] = useState<LabScene>('MainMenu');
  const [isSimulating, setIsSimulating] = useState<boolean>(true);
  const [simulationClockHz, setSimulationClockHz] = useState<number>(10);
  const [targetDevice, setTargetDevice] = useState<'quest3' | 'quest3s' | 'desktop'>('quest3');
  const [deltaCycles, setDeltaCycles] = useState<number>(1);
  const [totalFrames, setTotalFrames] = useState<number>(0);
  const [versionCounter, setVersionCounter] = useState<number>(0);
  const [activeWireTool, setActiveWireTool] = useState<boolean>(true);

  // Student progression scores
  const [studentScores, setStudentScores] = useState<Record<string, number>>({
    LAB_01_HALF_ADDER: 95,
    LAB_02_FULL_ADDER: 82.5,
  });

  // Seed default Half Adder circuit on startup
  useEffect(() => {
    const swA: LogicNode = {
      id: 'sw_a',
      label: 'Input Switch A',
      kind: 'input',
      inputType: InputNodeType.ToggleSwitch,
      manualState: SignalState.High,
      x: 120,
      y: 140,
      inputPins: [],
      outputPins: [
        {
          id: 'sw_a_out',
          name: 'OUT',
          direction: PinDirection.Output,
          state: SignalState.High,
          maxFanOut: 10,
          connectedWireIds: [],
          ownerNodeId: 'sw_a',
        },
      ],
      isDirty: true,
    };

    const swB: LogicNode = {
      id: 'sw_b',
      label: 'Input Switch B',
      kind: 'input',
      inputType: InputNodeType.ToggleSwitch,
      manualState: SignalState.Low,
      x: 120,
      y: 280,
      inputPins: [],
      outputPins: [
        {
          id: 'sw_b_out',
          name: 'OUT',
          direction: PinDirection.Output,
          state: SignalState.Low,
          maxFanOut: 10,
          connectedWireIds: [],
          ownerNodeId: 'sw_b',
        },
      ],
      isDirty: true,
    };

    const gateXor: LogicNode = {
      id: 'gate_xor',
      label: 'XOR (SUM)',
      kind: 'gate',
      gateType: GateType.XOR,
      x: 380,
      y: 150,
      inputPins: [
        {
          id: 'xor_in_a',
          name: 'A',
          direction: PinDirection.Input,
          state: SignalState.High,
          maxFanOut: 1,
          connectedWireIds: [],
          ownerNodeId: 'gate_xor',
        },
        {
          id: 'xor_in_b',
          name: 'B',
          direction: PinDirection.Input,
          state: SignalState.Low,
          maxFanOut: 1,
          connectedWireIds: [],
          ownerNodeId: 'gate_xor',
        },
      ],
      outputPins: [
        {
          id: 'xor_out',
          name: 'SUM',
          direction: PinDirection.Output,
          state: SignalState.High,
          maxFanOut: 10,
          connectedWireIds: [],
          ownerNodeId: 'gate_xor',
        },
      ],
      isDirty: true,
    };

    const gateAnd: LogicNode = {
      id: 'gate_and',
      label: 'AND (CARRY)',
      kind: 'gate',
      gateType: GateType.AND,
      x: 380,
      y: 310,
      inputPins: [
        {
          id: 'and_in_a',
          name: 'A',
          direction: PinDirection.Input,
          state: SignalState.High,
          maxFanOut: 1,
          connectedWireIds: [],
          ownerNodeId: 'gate_and',
        },
        {
          id: 'and_in_b',
          name: 'B',
          direction: PinDirection.Input,
          state: SignalState.Low,
          maxFanOut: 1,
          connectedWireIds: [],
          ownerNodeId: 'gate_and',
        },
      ],
      outputPins: [
        {
          id: 'and_out',
          name: 'CARRY',
          direction: PinDirection.Output,
          state: SignalState.Low,
          maxFanOut: 10,
          connectedWireIds: [],
          ownerNodeId: 'gate_and',
        },
      ],
      isDirty: true,
    };

    const ledSum: LogicNode = {
      id: 'led_sum',
      label: 'LED: SUM (S)',
      kind: 'output',
      outputType: OutputNodeType.LEDProbe,
      observedState: SignalState.High,
      x: 640,
      y: 150,
      inputPins: [
        {
          id: 'led_sum_in',
          name: 'IN',
          direction: PinDirection.Input,
          state: SignalState.High,
          maxFanOut: 1,
          connectedWireIds: [],
          ownerNodeId: 'led_sum',
        },
      ],
      outputPins: [],
      isDirty: true,
    };

    const ledCarry: LogicNode = {
      id: 'led_carry',
      label: 'LED: CARRY (C)',
      kind: 'output',
      outputType: OutputNodeType.LEDProbe,
      observedState: SignalState.Low,
      x: 640,
      y: 310,
      inputPins: [
        {
          id: 'led_carry_in',
          name: 'IN',
          direction: PinDirection.Input,
          state: SignalState.Low,
          maxFanOut: 1,
          connectedWireIds: [],
          ownerNodeId: 'led_carry',
        },
      ],
      outputPins: [],
      isDirty: true,
    };

    engine.addNode(swA);
    engine.addNode(swB);
    engine.addNode(gateXor);
    engine.addNode(gateAnd);
    engine.addNode(ledSum);
    engine.addNode(ledCarry);

    engine.addWire('sw_a_out', 'xor_in_a');
    engine.addWire('sw_b_out', 'xor_in_b');
    engine.addWire('sw_a_out', 'and_in_a');
    engine.addWire('sw_b_out', 'and_in_b');
    engine.addWire('xor_out', 'led_sum_in');
    engine.addWire('and_out', 'led_carry_in');

    const cycles = engine.evaluateCircuit();
    setDeltaCycles(cycles);
    setTotalFrames(engine.totalFrames);
  }, [engine]);

  // Simulation Clock Runner
  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      // Tick clock generators if any exist
      for (const node of engine.nodes.values()) {
        if (node.kind === 'input' && node.inputType === InputNodeType.ClockGenerator) {
          const cur = node.manualState === SignalState.High ? SignalState.Low : SignalState.High;
          node.manualState = cur;
          node.isDirty = true;
        }
      }

      const cycles = engine.evaluateCircuit();
      setDeltaCycles(cycles);
      setTotalFrames(engine.totalFrames);
      setVersionCounter(c => c + 1);
    }, 1000 / simulationClockHz);

    return () => clearInterval(interval);
  }, [isSimulating, simulationClockHz, engine]);

  // Keyboard Shortcuts (Desktop Mode)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;

      if (e.code === 'Space') {
        e.preventDefault();
        stepSimulation();
      } else if (e.key.toLowerCase() === 'p') {
        setIsSimulating(prev => !prev);
      } else if (e.key.toLowerCase() === 'r') {
        resetCircuit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const stepSimulation = () => {
    const cycles = engine.evaluateCircuit();
    setDeltaCycles(cycles);
    setTotalFrames(engine.totalFrames);
    setVersionCounter(c => c + 1);
  };

  const resetCircuit = () => {
    engine.clear();
    setDeltaCycles(0);
    setTotalFrames(0);
    setVersionCounter(c => c + 1);
  };

  const handleCircuitModified = () => {
    setVersionCounter(c => c + 1);
    setTotalFrames(engine.totalFrames);
  };

  const recordStudentScore = (labId: string, score: number, feedback: string) => {
    setStudentScores(prev => ({
      ...prev,
      [labId]: score,
    }));
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans">
      {/* Central Header & Navigation */}
      <Navbar
        currentScene={currentScene}
        onSelectScene={setCurrentScene}
        isSimulating={isSimulating}
        onToggleSimulating={() => setIsSimulating(!isSimulating)}
        onStepSimulation={stepSimulation}
        onResetCircuit={resetCircuit}
        simulationClockHz={simulationClockHz}
        onChangeClockHz={setSimulationClockHz}
        targetDevice={targetDevice}
        onChangeDevice={setTargetDevice}
        deltaCycles={deltaCycles}
        totalFrames={totalFrames}
      />

      {/* Main Laboratory View Area */}
      <main className="flex-1 relative overflow-hidden">
        {currentScene === 'MainMenu' && (
          <MainMenuLab onLaunchLab={setCurrentScene} studentScores={studentScores} />
        )}

        {currentScene === 'GateExplorer' && <GateExplorerLab />}

        {currentScene === 'CircuitLaboratory' && (
          <CanvasWorkbench
            engine={engine}
            onCircuitModified={handleCircuitModified}
            activeWireTool={activeWireTool}
            onToggleWireTool={() => setActiveWireTool(!activeWireTool)}
          />
        )}

        {currentScene === 'XRayInspection' && <XRayInspectionLab engine={engine} />}

        {currentScene === 'MeasurementWorkstation' && (
          <DebuggingLab engine={engine} onCircuitModified={handleCircuitModified} />
        )}

        {currentScene === 'FaultHunter' && (
          <DebuggingLab engine={engine} onCircuitModified={handleCircuitModified} />
        )}

        {currentScene === 'TimeTravelReplay' && <TimeTravelLab engine={engine} />}

        {currentScene === 'TimingLaboratory' && <TimingLab engine={engine} />}

        {currentScene === 'BooleanKMap' && <BooleanKMapLab />}

        {currentScene === 'CircuitRepair' && (
          <CircuitRepairLab engine={engine} onRepairCompleted={handleCircuitModified} />
        )}

        {currentScene === 'VerificationBench' && (
          <AssessmentLab engine={engine} onRecordScore={recordStudentScore} />
        )}

        {currentScene === 'HardwareLaboratory' && <HardwareLab />}

        {currentScene === 'DigitalTwin' && <DigitalTwinLab />}

        {currentScene === 'ArchitectureExplorer' && <CodeExplorer />}
      </main>
    </div>
  );
}
