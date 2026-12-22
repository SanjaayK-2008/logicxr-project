import React, { useState, useRef } from 'react';
import {
  CircuitEngine,
} from '../engine/CircuitEngine';
import {
  SignalState,
  GateType,
  InputNodeType,
  OutputNodeType,
  LogicNode,
  LogicPin,
  PinDirection,
  WireFault,
} from '../types/circuit';
import {
  Plus,
  Trash2,
  Share2,
  Download,
  Upload,
  Info,
  Maximize2,
  MousePointer,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';

interface CanvasWorkbenchProps {
  engine: CircuitEngine;
  onCircuitModified: () => void;
  activeWireTool: boolean;
  onToggleWireTool: () => void;
}

export const CanvasWorkbench: React.FC<CanvasWorkbenchProps> = ({
  engine,
  onCircuitModified,
  activeWireTool,
  onToggleWireTool,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [wireSourcePin, setWireSourcePin] = useState<LogicPin | null>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDraggingNode, setIsDraggingNode] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const svgRef = useRef<SVGSVGElement | null>(null);

  // Quick preset loader
  const loadPreset = (presetName: string) => {
    engine.clear();

    if (presetName === 'half_adder') {
      const swA: LogicNode = {
        id: 'sw_a',
        label: 'Input A',
        kind: 'input',
        inputType: InputNodeType.ToggleSwitch,
        manualState: SignalState.Low,
        x: 120,
        y: 140,
        inputPins: [],
        outputPins: [{ id: 'sw_a_out', name: 'OUT', direction: PinDirection.Output, state: SignalState.Low, maxFanOut: 10, connectedWireIds: [], ownerNodeId: 'sw_a' }],
        isDirty: true,
      };

      const swB: LogicNode = {
        id: 'sw_b',
        label: 'Input B',
        kind: 'input',
        inputType: InputNodeType.ToggleSwitch,
        manualState: SignalState.Low,
        x: 120,
        y: 280,
        inputPins: [],
        outputPins: [{ id: 'sw_b_out', name: 'OUT', direction: PinDirection.Output, state: SignalState.Low, maxFanOut: 10, connectedWireIds: [], ownerNodeId: 'sw_b' }],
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
          { id: 'xor_in_a', name: 'A', direction: PinDirection.Input, state: SignalState.Low, maxFanOut: 1, connectedWireIds: [], ownerNodeId: 'gate_xor' },
          { id: 'xor_in_b', name: 'B', direction: PinDirection.Input, state: SignalState.Low, maxFanOut: 1, connectedWireIds: [], ownerNodeId: 'gate_xor' },
        ],
        outputPins: [
          { id: 'xor_out', name: 'SUM', direction: PinDirection.Output, state: SignalState.Low, maxFanOut: 10, connectedWireIds: [], ownerNodeId: 'gate_xor' },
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
          { id: 'and_in_a', name: 'A', direction: PinDirection.Input, state: SignalState.Low, maxFanOut: 1, connectedWireIds: [], ownerNodeId: 'gate_and' },
          { id: 'and_in_b', name: 'B', direction: PinDirection.Input, state: SignalState.Low, maxFanOut: 1, connectedWireIds: [], ownerNodeId: 'gate_and' },
        ],
        outputPins: [
          { id: 'and_out', name: 'CARRY', direction: PinDirection.Output, state: SignalState.Low, maxFanOut: 10, connectedWireIds: [], ownerNodeId: 'gate_and' },
        ],
        isDirty: true,
      };

      const ledSum: LogicNode = {
        id: 'led_sum',
        label: 'LED: SUM (S)',
        kind: 'output',
        outputType: OutputNodeType.LEDProbe,
        observedState: SignalState.Low,
        x: 640,
        y: 150,
        inputPins: [
          { id: 'led_sum_in', name: 'IN', direction: PinDirection.Input, state: SignalState.Low, maxFanOut: 1, connectedWireIds: [], ownerNodeId: 'led_sum' },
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
          { id: 'led_carry_in', name: 'IN', direction: PinDirection.Input, state: SignalState.Low, maxFanOut: 1, connectedWireIds: [], ownerNodeId: 'led_carry' },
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

      // Connect wires
      engine.addWire('sw_a_out', 'xor_in_a');
      engine.addWire('sw_b_out', 'xor_in_b');
      engine.addWire('sw_a_out', 'and_in_a');
      engine.addWire('sw_b_out', 'and_in_b');
      engine.addWire('xor_out', 'led_sum_in');
      engine.addWire('and_out', 'led_carry_in');
    } else if (presetName === 'full_adder') {
      const swA: LogicNode = {
        id: 'fa_sw_a', label: 'Input A', kind: 'input', inputType: InputNodeType.ToggleSwitch, manualState: SignalState.High,
        x: 100, y: 120, inputPins: [],
        outputPins: [{ id: 'fa_a_out', name: 'A', direction: PinDirection.Output, state: SignalState.High, maxFanOut: 10, connectedWireIds: [], ownerNodeId: 'fa_sw_a' }], isDirty: true
      };
      const swB: LogicNode = {
        id: 'fa_sw_b', label: 'Input B', kind: 'input', inputType: InputNodeType.ToggleSwitch, manualState: SignalState.High,
        x: 100, y: 220, inputPins: [],
        outputPins: [{ id: 'fa_b_out', name: 'B', direction: PinDirection.Output, state: SignalState.High, maxFanOut: 10, connectedWireIds: [], ownerNodeId: 'fa_sw_b' }], isDirty: true
      };
      const swCin: LogicNode = {
        id: 'fa_sw_cin', label: 'Carry In (CIN)', kind: 'input', inputType: InputNodeType.ToggleSwitch, manualState: SignalState.Low,
        x: 100, y: 320, inputPins: [],
        outputPins: [{ id: 'fa_cin_out', name: 'CIN', direction: PinDirection.Output, state: SignalState.Low, maxFanOut: 10, connectedWireIds: [], ownerNodeId: 'fa_sw_cin' }], isDirty: true
      };
      const faGate: LogicNode = {
        id: 'fa_gate_1', label: 'Full Adder 74HC283', kind: 'gate', gateType: GateType.FULL_ADDER,
        x: 360, y: 200,
        inputPins: [
          { id: 'fa_in_a', name: 'A', direction: PinDirection.Input, state: SignalState.High, maxFanOut: 1, connectedWireIds: [], ownerNodeId: 'fa_gate_1' },
          { id: 'fa_in_b', name: 'B', direction: PinDirection.Input, state: SignalState.High, maxFanOut: 1, connectedWireIds: [], ownerNodeId: 'fa_gate_1' },
          { id: 'fa_in_cin', name: 'CIN', direction: PinDirection.Input, state: SignalState.Low, maxFanOut: 1, connectedWireIds: [], ownerNodeId: 'fa_gate_1' },
        ],
        outputPins: [
          { id: 'fa_out_sum', name: 'SUM', direction: PinDirection.Output, state: SignalState.Low, maxFanOut: 10, connectedWireIds: [], ownerNodeId: 'fa_gate_1' },
          { id: 'fa_out_cout', name: 'COUT', direction: PinDirection.Output, state: SignalState.High, maxFanOut: 10, connectedWireIds: [], ownerNodeId: 'fa_gate_1' },
        ],
        isDirty: true
      };
      const ledSum: LogicNode = {
        id: 'fa_led_s', label: 'SUM Output (S)', kind: 'output', outputType: OutputNodeType.LEDProbe, observedState: SignalState.Low,
        x: 620, y: 160, inputPins: [{ id: 'fa_led_s_in', name: 'IN', direction: PinDirection.Input, state: SignalState.Low, maxFanOut: 1, connectedWireIds: [], ownerNodeId: 'fa_led_s' }], outputPins: [], isDirty: true
      };
      const ledCout: LogicNode = {
        id: 'fa_led_cout', label: 'CARRY Output (Cout)', kind: 'output', outputType: OutputNodeType.LEDProbe, observedState: SignalState.High,
        x: 620, y: 280, inputPins: [{ id: 'fa_led_c_in', name: 'IN', direction: PinDirection.Input, state: SignalState.High, maxFanOut: 1, connectedWireIds: [], ownerNodeId: 'fa_led_cout' }], outputPins: [], isDirty: true
      };

      engine.addNode(swA);
      engine.addNode(swB);
      engine.addNode(swCin);
      engine.addNode(faGate);
      engine.addNode(ledSum);
      engine.addNode(ledCout);

      engine.addWire('fa_a_out', 'fa_in_a');
      engine.addWire('fa_b_out', 'fa_in_b');
      engine.addWire('fa_cin_out', 'fa_in_cin');
      engine.addWire('fa_out_sum', 'fa_led_s_in');
      engine.addWire('fa_out_cout', 'fa_led_c_in');
    } else if (presetName === 'mux_2to1') {
      const swD0: LogicNode = {
        id: 'mux_d0', label: 'Input D0', kind: 'input', inputType: InputNodeType.ToggleSwitch, manualState: SignalState.High,
        x: 100, y: 120, inputPins: [], outputPins: [{ id: 'mux_d0_out', name: 'OUT', direction: PinDirection.Output, state: SignalState.High, maxFanOut: 10, connectedWireIds: [], ownerNodeId: 'mux_d0' }], isDirty: true
      };
      const swD1: LogicNode = {
        id: 'mux_d1', label: 'Input D1', kind: 'input', inputType: InputNodeType.ToggleSwitch, manualState: SignalState.Low,
        x: 100, y: 220, inputPins: [], outputPins: [{ id: 'mux_d1_out', name: 'OUT', direction: PinDirection.Output, state: SignalState.Low, maxFanOut: 10, connectedWireIds: [], ownerNodeId: 'mux_d1' }], isDirty: true
      };
      const swSel: LogicNode = {
        id: 'mux_sel', label: 'Select (SEL)', kind: 'input', inputType: InputNodeType.ToggleSwitch, manualState: SignalState.Low,
        x: 100, y: 320, inputPins: [], outputPins: [{ id: 'mux_sel_out', name: 'OUT', direction: PinDirection.Output, state: SignalState.Low, maxFanOut: 10, connectedWireIds: [], ownerNodeId: 'mux_sel' }], isDirty: true
      };
      const muxGate: LogicNode = {
        id: 'gate_mux2', label: '2:1 MUX (74HC157)', kind: 'gate', gateType: GateType.MUX_2TO1,
        x: 360, y: 200,
        inputPins: [
          { id: 'mux_in_d0', name: 'D0', direction: PinDirection.Input, state: SignalState.High, maxFanOut: 1, connectedWireIds: [], ownerNodeId: 'gate_mux2' },
          { id: 'mux_in_d1', name: 'D1', direction: PinDirection.Input, state: SignalState.Low, maxFanOut: 1, connectedWireIds: [], ownerNodeId: 'gate_mux2' },
          { id: 'mux_in_sel', name: 'SEL', direction: PinDirection.Input, state: SignalState.Low, maxFanOut: 1, connectedWireIds: [], ownerNodeId: 'gate_mux2' },
        ],
        outputPins: [
          { id: 'mux_out_y', name: 'Y', direction: PinDirection.Output, state: SignalState.High, maxFanOut: 10, connectedWireIds: [], ownerNodeId: 'gate_mux2' }
        ],
        isDirty: true
      };
      const ledY: LogicNode = {
        id: 'mux_led_y', label: 'Selected Output (Y)', kind: 'output', outputType: OutputNodeType.LEDProbe, observedState: SignalState.High,
        x: 620, y: 200, inputPins: [{ id: 'mux_led_y_in', name: 'IN', direction: PinDirection.Input, state: SignalState.High, maxFanOut: 1, connectedWireIds: [], ownerNodeId: 'mux_led_y' }], outputPins: [], isDirty: true
      };
      engine.addNode(swD0); engine.addNode(swD1); engine.addNode(swSel); engine.addNode(muxGate); engine.addNode(ledY);
      engine.addWire('mux_d0_out', 'mux_in_d0'); engine.addWire('mux_d1_out', 'mux_in_d1'); engine.addWire('mux_sel_out', 'mux_in_sel'); engine.addWire('mux_out_y', 'mux_led_y_in');
    } else if (presetName === 'decoder_2to4') {
      const swA0: LogicNode = {
        id: 'dec_a0', label: 'Address A0', kind: 'input', inputType: InputNodeType.ToggleSwitch, manualState: SignalState.Low,
        x: 100, y: 150, inputPins: [], outputPins: [{ id: 'dec_a0_out', name: 'OUT', direction: PinDirection.Output, state: SignalState.Low, maxFanOut: 10, connectedWireIds: [], ownerNodeId: 'dec_a0' }], isDirty: true
      };
      const swA1: LogicNode = {
        id: 'dec_a1', label: 'Address A1', kind: 'input', inputType: InputNodeType.ToggleSwitch, manualState: SignalState.Low,
        x: 100, y: 270, inputPins: [], outputPins: [{ id: 'dec_a1_out', name: 'OUT', direction: PinDirection.Output, state: SignalState.Low, maxFanOut: 10, connectedWireIds: [], ownerNodeId: 'dec_a1' }], isDirty: true
      };
      const not0: LogicNode = {
        id: 'dec_not0', label: 'NOT A0', kind: 'gate', gateType: GateType.NOT, x: 280, y: 110,
        inputPins: [{ id: 'n0_in', name: 'A', direction: PinDirection.Input, state: SignalState.Low, maxFanOut: 1, connectedWireIds: [], ownerNodeId: 'dec_not0' }],
        outputPins: [{ id: 'n0_out', name: 'Y', direction: PinDirection.Output, state: SignalState.High, maxFanOut: 10, connectedWireIds: [], ownerNodeId: 'dec_not0' }], isDirty: true
      };
      const and0: LogicNode = {
        id: 'dec_and0', label: 'Y0 = ~A1·~A0', kind: 'gate', gateType: GateType.AND, x: 460, y: 140,
        inputPins: [
          { id: 'and0_a', name: 'A', direction: PinDirection.Input, state: SignalState.High, maxFanOut: 1, connectedWireIds: [], ownerNodeId: 'dec_and0' },
          { id: 'and0_b', name: 'B', direction: PinDirection.Input, state: SignalState.High, maxFanOut: 1, connectedWireIds: [], ownerNodeId: 'dec_and0' }
        ],
        outputPins: [{ id: 'and0_out', name: 'Y0', direction: PinDirection.Output, state: SignalState.High, maxFanOut: 10, connectedWireIds: [], ownerNodeId: 'dec_and0' }], isDirty: true
      };
      const ledY0: LogicNode = {
        id: 'dec_led0', label: 'Y0 Active', kind: 'output', outputType: OutputNodeType.LEDProbe, observedState: SignalState.High,
        x: 660, y: 140, inputPins: [{ id: 'led0_in', name: 'IN', direction: PinDirection.Input, state: SignalState.High, maxFanOut: 1, connectedWireIds: [], ownerNodeId: 'dec_led0' }], outputPins: [], isDirty: true
      };
      engine.addNode(swA0); engine.addNode(swA1); engine.addNode(not0); engine.addNode(and0); engine.addNode(ledY0);
      engine.addWire('dec_a0_out', 'n0_in'); engine.addWire('n0_out', 'and0_a'); engine.addWire('dec_a1_out', 'and0_b'); engine.addWire('and0_out', 'led0_in');
    }

    engine.evaluateCircuit();
    onCircuitModified();
  };

  // Add Gate handler
  const handleAddGate = (type: GateType) => {
    const id = `gate_${type.toLowerCase()}_${Math.random().toString(36).substring(2, 6)}`;
    const x = 320 + Math.random() * 80;
    const y = 160 + Math.random() * 80;

    let inCount = 2;
    if (type === GateType.NOT || type === GateType.BUFFER) inCount = 1;
    if (type === GateType.FULL_ADDER || type === GateType.MUX_2TO1) inCount = 3;

    const inputPins: LogicPin[] = [];
    for (let i = 0; i < inCount; i++) {
      const pinName = String.fromCharCode(65 + i);
      inputPins.push({
        id: `${id}_in_${i}`,
        name: pinName,
        direction: PinDirection.Input,
        state: SignalState.Low,
        maxFanOut: 1,
        connectedWireIds: [],
        ownerNodeId: id,
      });
    }

    const outputPins: LogicPin[] = [
      {
        id: `${id}_out_0`,
        name: type === GateType.HALF_ADDER || type === GateType.FULL_ADDER ? 'SUM' : 'Y',
        direction: PinDirection.Output,
        state: SignalState.Low,
        maxFanOut: 10,
        connectedWireIds: [],
        ownerNodeId: id,
      },
    ];

    if (type === GateType.HALF_ADDER || type === GateType.FULL_ADDER) {
      outputPins.push({
        id: `${id}_out_carry`,
        name: 'COUT',
        direction: PinDirection.Output,
        state: SignalState.Low,
        maxFanOut: 10,
        connectedWireIds: [],
        ownerNodeId: id,
      });
    } else if (type === GateType.D_FLIP_FLOP) {
      outputPins.push({
        id: `${id}_out_qbar`,
        name: '~Q',
        direction: PinDirection.Output,
        state: SignalState.High,
        maxFanOut: 10,
        connectedWireIds: [],
        ownerNodeId: id,
      });
    }

    const node: LogicNode = {
      id,
      label: `${type} Gate`,
      kind: 'gate',
      gateType: type,
      x,
      y,
      inputPins,
      outputPins,
      isDirty: true,
    };

    engine.addNode(node);
    engine.evaluateCircuit();
    onCircuitModified();
  };

  // Add Input / Output element
  const handleAddInput = (type: InputNodeType) => {
    const id = `input_${Math.random().toString(36).substring(2, 6)}`;
    const node: LogicNode = {
      id,
      label: type === InputNodeType.ToggleSwitch ? 'Toggle Switch' : 'Clock Generator',
      kind: 'input',
      inputType: type,
      manualState: SignalState.Low,
      clockHz: 1.0,
      x: 100,
      y: 180 + Math.random() * 80,
      inputPins: [],
      outputPins: [
        {
          id: `${id}_out`,
          name: 'OUT',
          direction: PinDirection.Output,
          state: SignalState.Low,
          maxFanOut: 10,
          connectedWireIds: [],
          ownerNodeId: id,
        },
      ],
      isDirty: true,
    };
    engine.addNode(node);
    engine.evaluateCircuit();
    onCircuitModified();
  };

  const handleAddOutput = (type: OutputNodeType) => {
    const id = `output_${Math.random().toString(36).substring(2, 6)}`;
    const node: LogicNode = {
      id,
      label: 'LED Probe',
      kind: 'output',
      outputType: type,
      observedState: SignalState.Low,
      x: 620,
      y: 180 + Math.random() * 80,
      inputPins: [
        {
          id: `${id}_in`,
          name: 'IN',
          direction: PinDirection.Input,
          state: SignalState.Low,
          maxFanOut: 1,
          connectedWireIds: [],
          ownerNodeId: id,
        },
      ],
      outputPins: [],
      isDirty: true,
    };
    engine.addNode(node);
    engine.evaluateCircuit();
    onCircuitModified();
  };

  // Pin click handler for wiring
  const handlePinClick = (pin: LogicPin, e: React.MouseEvent) => {
    e.stopPropagation();

    if (!wireSourcePin) {
      if (pin.direction === PinDirection.Output || pin.direction === PinDirection.Bidirectional) {
        setWireSourcePin(pin);
      }
    } else {
      if (pin.direction === PinDirection.Input || pin.direction === PinDirection.Bidirectional) {
        engine.addWire(wireSourcePin.id, pin.id);
        engine.evaluateCircuit();
        onCircuitModified();
      }
      setWireSourcePin(null);
    }
  };

  // Toggle switch click
  const handleToggleSwitch = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const node = engine.nodes.get(nodeId);
    if (node && node.kind === 'input') {
      node.manualState = node.manualState === SignalState.High ? SignalState.Low : SignalState.High;
      node.isDirty = true;
      engine.evaluateCircuit();
      onCircuitModified();
    }
  };

  // SVG Mouse handlers for dragging nodes
  const handleMouseDownNode = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedNodeId(nodeId);
    const node = engine.nodes.get(nodeId);
    if (node && svgRef.current) {
      const rect = svgRef.current.getBoundingClientRect();
      setIsDraggingNode(nodeId);
      setDragOffset({
        x: e.clientX - rect.left - node.x,
        y: e.clientY - rect.top - node.y,
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const curX = e.clientX - rect.left;
    const curY = e.clientY - rect.top;
    setMousePos({ x: curX, y: curY });

    if (isDraggingNode) {
      const node = engine.nodes.get(isDraggingNode);
      if (node) {
        node.x = Math.max(40, Math.min(rect.width - 140, curX - dragOffset.x));
        node.y = Math.max(30, Math.min(rect.height - 80, curY - dragOffset.y));
        onCircuitModified();
      }
    }
  };

  const handleMouseUp = () => {
    setIsDraggingNode(null);
  };

  const getPinCoordinates = (pin: LogicPin): { x: number; y: number } => {
    const node = engine.nodes.get(pin.ownerNodeId);
    if (!node) return { x: 0, y: 0 };

    const isInput = pin.direction === PinDirection.Input;
    const pinList = isInput ? node.inputPins : node.outputPins;
    const idx = pinList.findIndex(p => p.id === pin.id);
    const count = pinList.length;

    const nodeWidth = 140;
    const nodeHeight = Math.max(64, Math.max(node.inputPins.length, node.outputPins.length) * 24 + 20);

    const x = isInput ? node.x : node.x + nodeWidth;
    const step = nodeHeight / (count + 1);
    const y = node.y + step * (idx + 1);

    return { x, y };
  };

  // Color helper for digital logic levels
  const getSignalColor = (state: SignalState, fault: WireFault = WireFault.None) => {
    if (fault !== WireFault.None) return '#f43f5e'; // Rose / error
    switch (state) {
      case SignalState.High:
        return '#10b981'; // Emerald 1
      case SignalState.Low:
        return '#0284c7'; // Sky 0
      case SignalState.HighZ:
        return '#64748b'; // Slate High-Z
      case SignalState.Contention:
        return '#ef4444'; // Red Contention
      default:
        return '#475569';
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-200">
      {/* Workbench Toolbar */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Component Spawners */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-semibold text-slate-400 mr-1 text-[11px] uppercase tracking-wider">Gates:</span>
          {[
            GateType.AND,
            GateType.OR,
            GateType.NOT,
            GateType.NAND,
            GateType.NOR,
            GateType.XOR,
            GateType.D_FLIP_FLOP,
            GateType.MUX_2TO1,
            GateType.HALF_ADDER,
          ].map(gt => (
            <button
              key={gt}
              onClick={() => handleAddGate(gt)}
              className="bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-300 px-2 py-1 rounded border border-slate-700/80 transition flex items-center gap-1 font-mono text-[11px]"
            >
              <Plus className="w-3 h-3 text-cyan-400" />
              <span>{gt}</span>
            </button>
          ))}

          <div className="h-4 w-px bg-slate-800 mx-1 hidden sm:block" />

          <span className="font-semibold text-slate-400 mr-1 text-[11px] uppercase tracking-wider">I/O:</span>
          <button
            onClick={() => handleAddInput(InputNodeType.ToggleSwitch)}
            className="bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 px-2 py-1 rounded border border-emerald-800/60 transition"
          >
            + Switch
          </button>
          <button
            onClick={() => handleAddInput(InputNodeType.ClockGenerator)}
            className="bg-cyan-950/60 hover:bg-cyan-900/60 text-cyan-300 px-2 py-1 rounded border border-cyan-800/60 transition"
          >
            + Clock
          </button>
          <button
            onClick={() => handleAddOutput(OutputNodeType.LEDProbe)}
            className="bg-amber-950/60 hover:bg-amber-900/60 text-amber-300 px-2 py-1 rounded border border-amber-800/60 transition"
          >
            + LED Probe
          </button>
        </div>

        {/* Presets & Actions */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded p-0.5">
            <span className="text-[10px] text-slate-400 px-1.5 uppercase font-semibold">Preset:</span>
            <button
              onClick={() => loadPreset('half_adder')}
              className="px-2 py-0.5 rounded text-[11px] hover:bg-slate-800 text-slate-300"
            >
              Half Adder
            </button>
            <button
              onClick={() => loadPreset('full_adder')}
              className="px-2 py-0.5 rounded text-[11px] hover:bg-slate-800 text-slate-300"
            >
              Full Adder
            </button>
            <button
              onClick={() => loadPreset('mux_2to1')}
              className="px-2 py-0.5 rounded text-[11px] hover:bg-slate-800 text-slate-300"
            >
              2:1 MUX
            </button>
            <button
              onClick={() => loadPreset('decoder_2to4')}
              className="px-2 py-0.5 rounded text-[11px] hover:bg-slate-800 text-slate-300"
            >
              2-to-4 Dec
            </button>
          </div>

          {selectedNodeId && (
            <button
              onClick={() => {
                engine.removeNode(selectedNodeId);
                setSelectedNodeId(null);
                engine.evaluateCircuit();
                onCircuitModified();
              }}
              className="flex items-center gap-1 px-2 py-1 rounded text-rose-400 hover:bg-rose-950/60 border border-rose-900/40"
              title="Delete Selected Node"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Interactive SVG Breadboard Workspace */}
      <div className="relative flex-1 overflow-hidden bg-[#070b13]">
        {/* Subtle Engineering Grid background */}
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle, #38bdf8 1px, transparent 1px), radial-gradient(circle, #1e293b 1px, transparent 1px)',
            backgroundSize: '24px 24px, 12px 12px',
          }}
        />

        {/* Wiring Helper Banner */}
        {wireSourcePin && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 bg-cyan-950/90 border border-cyan-500/80 text-cyan-200 px-4 py-1.5 rounded-full text-xs flex items-center gap-2 shadow-lg animate-bounce">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>Select a destination <strong>Input Pin</strong> to connect wire net</span>
            <button
              onClick={() => setWireSourcePin(null)}
              className="ml-2 underline text-slate-400 hover:text-white text-[11px]"
            >
              Cancel
            </button>
          </div>
        )}

        <svg
          ref={svgRef}
          className="w-full h-full cursor-crosshair select-none"
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onClick={() => {
            setSelectedNodeId(null);
            setWireSourcePin(null);
          }}
        >
          <defs>
            <linearGradient id="gateGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="glow" />
              <feComposite in="SourceGraphic" in2="glow" operator="over" />
            </filter>
          </defs>

          {/* Render All Logic Wires */}
          {Array.from(engine.wires.values()).map(wire => {
            const srcPin = engine.pins.get(wire.sourcePinId);
            const tgtPin = engine.pins.get(wire.targetPinId);
            if (!srcPin || !tgtPin) return null;

            const p1 = getPinCoordinates(srcPin);
            const p2 = getPinCoordinates(tgtPin);
            const midX = (p1.x + p2.x) / 2;
            const pathData = `M ${p1.x} ${p1.y} C ${midX} ${p1.y}, ${midX} ${p2.y}, ${p2.x} ${p2.y}`;

            const wireColor = getSignalColor(wire.signalState, wire.fault);
            const isHigh = wire.signalState === SignalState.High;

            return (
              <g key={wire.id} className="group cursor-pointer">
                {/* Thick invisible click target */}
                <path
                  d={pathData}
                  fill="none"
                  stroke="transparent"
                  strokeWidth="16"
                  onClick={e => {
                    e.stopPropagation();
                    engine.removeWire(wire.id);
                    engine.evaluateCircuit();
                    onCircuitModified();
                  }}
                />
                {/* Visual Wire line */}
                <path
                  d={pathData}
                  fill="none"
                  stroke={wireColor}
                  strokeWidth={isHigh ? '3.5' : '2.5'}
                  strokeDasharray={wire.fault === WireFault.OpenCircuit ? '6,4' : undefined}
                  className="transition-colors duration-150"
                  filter={isHigh ? 'url(#glow)' : undefined}
                />
                {/* Signal Pulse bead */}
                {isHigh && (
                  <circle cx={(p1.x + p2.x) / 2} cy={(p1.y + p2.y) / 2} r="3" fill="#a7f3d0">
                    <animate attributeName="r" values="2;4;2" dur="1.2s" repeatCount="indefinite" />
                  </circle>
                )}
              </g>
            );
          })}

          {/* Rubberband Wire currently being routed */}
          {wireSourcePin && (
            (() => {
              const p1 = getPinCoordinates(wireSourcePin);
              const p2 = mousePos;
              const midX = (p1.x + p2.x) / 2;
              const pathData = `M ${p1.x} ${p1.y} C ${midX} ${p1.y}, ${midX} ${p2.y}, ${p2.x} ${p2.y}`;
              return (
                <path
                  d={pathData}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.5"
                  strokeDasharray="4,4"
                  className="animate-pulse"
                />
              );
            })()
          )}

          {/* Render All Logic Nodes */}
          {Array.from(engine.nodes.values()).map(node => {
            const isSelected = selectedNodeId === node.id;
            const nodeWidth = 140;
            const nodeHeight = Math.max(64, Math.max(node.inputPins.length, node.outputPins.length) * 24 + 20);

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onMouseDown={e => handleMouseDownNode(node.id, e)}
                onClick={e => {
                  e.stopPropagation();
                  setSelectedNodeId(node.id);
                }}
                className="cursor-move"
              >
                {/* Node Box Body */}
                <rect
                  width={nodeWidth}
                  height={nodeHeight}
                  rx="8"
                  ry="8"
                  fill="url(#gateGrad)"
                  stroke={isSelected ? '#38bdf8' : '#334155'}
                  strokeWidth={isSelected ? '2.5' : '1.5'}
                  className="shadow-xl"
                />

                {/* Node IC Notch / Header */}
                <rect x="0" y="0" width={nodeWidth} height="20" rx="8" fill="#1e293b" opacity="0.6" />
                <circle cx="12" cy="10" r="3" fill="#64748b" />
                <text
                  x="22"
                  y="14"
                  fill="#94a3b8"
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  {node.label}
                </text>

                {/* Specialized Node Body Interior */}
                {node.kind === 'input' && node.inputType === InputNodeType.ToggleSwitch && (
                  <g
                    transform="translate(45, 26)"
                    onClick={e => handleToggleSwitch(node.id, e)}
                    className="cursor-pointer"
                  >
                    <rect
                      width="50"
                      height="24"
                      rx="12"
                      fill={node.manualState === SignalState.High ? '#065f46' : '#1e293b'}
                      stroke={node.manualState === SignalState.High ? '#10b981' : '#475569'}
                    />
                    <circle
                      cx={node.manualState === SignalState.High ? 38 : 12}
                      cy="12"
                      r="9"
                      fill={node.manualState === SignalState.High ? '#10b981' : '#94a3b8'}
                    />
                    <text
                      x="25"
                      y="16"
                      fill="#ffffff"
                      fontSize="9"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      {node.manualState === SignalState.High ? '1' : '0'}
                    </text>
                  </g>
                )}

                {node.kind === 'output' && node.outputType === OutputNodeType.LEDProbe && (
                  <g transform="translate(50, 24)">
                    <circle
                      cx="20"
                      cy="16"
                      r="14"
                      fill={node.observedState === SignalState.High ? '#10b981' : '#0f172a'}
                      stroke={node.observedState === SignalState.High ? '#34d399' : '#334155'}
                      strokeWidth="2"
                      filter={node.observedState === SignalState.High ? 'url(#glow)' : undefined}
                    />
                    <text
                      x="20"
                      y="20"
                      fill={node.observedState === SignalState.High ? '#ffffff' : '#64748b'}
                      fontSize="10"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      {node.observedState === SignalState.High ? 'ON' : 'OFF'}
                    </text>
                  </g>
                )}

                {/* Render Input Pins */}
                {node.inputPins.map((pin, idx) => {
                  const step = nodeHeight / (node.inputPins.length + 1);
                  const py = step * (idx + 1);
                  const pinColor = getSignalColor(pin.state);

                  return (
                    <g
                      key={pin.id}
                      transform={`translate(0, ${py})`}
                      onClick={e => handlePinClick(pin, e)}
                      className="cursor-pointer group/pin"
                    >
                      <circle
                        cx="0"
                        cy="0"
                        r="6"
                        fill="#0f172a"
                        stroke={pinColor}
                        strokeWidth="2"
                        className="group-hover/pin:scale-125 transition-transform"
                      />
                      <text x="10" y="4" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                        {pin.name}
                      </text>
                    </g>
                  );
                })}

                {/* Render Output Pins */}
                {node.outputPins.map((pin, idx) => {
                  const step = nodeHeight / (node.outputPins.length + 1);
                  const py = step * (idx + 1);
                  const pinColor = getSignalColor(pin.state);

                  return (
                    <g
                      key={pin.id}
                      transform={`translate(${nodeWidth}, ${py})`}
                      onClick={e => handlePinClick(pin, e)}
                      className="cursor-pointer group/pin"
                    >
                      <circle
                        cx="0"
                        cy="0"
                        r="6"
                        fill="#0f172a"
                        stroke={pinColor}
                        strokeWidth="2"
                        className="group-hover/pin:scale-125 transition-transform"
                      />
                      <text x="-12" y="4" fill="#94a3b8" fontSize="10" fontFamily="monospace" textAnchor="end">
                        {pin.name}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>

        {/* Desktop Controls Quick Cheat-sheet Floating Badge */}
        <div className="absolute bottom-3 right-3 bg-slate-900/90 border border-slate-800 rounded-lg p-2.5 text-[11px] text-slate-300 shadow-xl max-w-xs backdrop-blur pointer-events-none">
          <div className="font-semibold text-cyan-400 mb-1 flex items-center gap-1.5">
            <MousePointer className="w-3.5 h-3.5" />
            <span>Interactive Laboratory Controls</span>
          </div>
          <ul className="space-y-0.5 text-slate-400 text-[10px]">
            <li>• Click toggle switches to flip between 0 & 1</li>
            <li>• Click Output pin → Input pin to route wires</li>
            <li>• Click wire to delete connection net</li>
            <li>• Drag chips to reposition on breadboard</li>
            <li>• Space: Single-step clock | P: Run/Pause</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
