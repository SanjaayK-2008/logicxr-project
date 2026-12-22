export enum SignalState {
  Low = 0,
  High = 1,
  HighZ = 2,
  Contention = 3,
  Unknown = 4,
}

export enum PinDirection {
  Input = 'Input',
  Output = 'Output',
  Bidirectional = 'Bidirectional',
}

export enum GateType {
  AND = 'AND',
  OR = 'OR',
  NOT = 'NOT',
  NAND = 'NAND',
  NOR = 'NOR',
  XOR = 'XOR',
  XNOR = 'XNOR',
  BUFFER = 'BUFFER',
  TRISTATE_BUFFER = 'TRISTATE_BUFFER',
  D_FLIP_FLOP = 'D_FLIP_FLOP',
  MUX_2TO1 = 'MUX_2TO1',
  HALF_ADDER = 'HALF_ADDER',
  FULL_ADDER = 'FULL_ADDER',
}

export enum InputNodeType {
  ToggleSwitch = 'ToggleSwitch',
  MomentaryButton = 'MomentaryButton',
  ClockGenerator = 'ClockGenerator',
  ConstantHigh = 'ConstantHigh',
  ConstantLow = 'ConstantLow',
}

export enum OutputNodeType {
  LEDProbe = 'LEDProbe',
  SevenSegmentDisplay = 'SevenSegmentDisplay',
  OscilloscopeProbe = 'OscilloscopeProbe',
}

export enum WireFault {
  None = 'None',
  StuckAt0 = 'StuckAt0',
  StuckAt1 = 'StuckAt1',
  OpenCircuit = 'OpenCircuit',
}

export interface LogicPin {
  id: string;
  name: string;
  direction: PinDirection;
  state: SignalState;
  maxFanOut: number;
  connectedWireIds: string[];
  ownerNodeId: string;
}

export interface LogicWire {
  id: string;
  sourcePinId: string;
  targetPinId: string;
  signalState: SignalState;
  propagationDelayNs: number;
  fault: WireFault;
}

export interface LogicNode {
  id: string;
  label: string;
  kind: 'gate' | 'input' | 'output';
  gateType?: GateType;
  inputType?: InputNodeType;
  outputType?: OutputNodeType;
  x: number;
  y: number;
  inputPins: LogicPin[];
  outputPins: LogicPin[];
  isDirty: boolean;
  manualState?: SignalState;
  clockHz?: number;
  observedState?: SignalState;
  internalState?: {
    storedQ?: SignalState;
    prevClock?: SignalState;
  };
}

export interface CircuitDataDTO {
  schema_version: string;
  circuit_id: string;
  name: string;
  description: string;
  gates: any[];
  wires: any[];
  input_nodes: any[];
  output_nodes: any[];
  clock_frequency_hz: number;
}
