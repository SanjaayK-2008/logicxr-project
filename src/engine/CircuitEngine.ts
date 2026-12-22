import {
  SignalState,
  PinDirection,
  GateType,
  InputNodeType,
  OutputNodeType,
  WireFault,
  LogicPin,
  LogicWire,
  LogicNode,
} from '../types/circuit';

export class CircuitEngine {
  public nodes: Map<string, LogicNode> = new Map();
  public wires: Map<string, LogicWire> = new Map();
  public pins: Map<string, LogicPin> = new Map();
  public maxDeltaCycles = 64;
  public totalFrames = 0;

  constructor(maxDeltaCycles = 64) {
    this.maxDeltaCycles = maxDeltaCycles;
  }

  public clear(): void {
    this.nodes.clear();
    this.wires.clear();
    this.pins.clear();
    this.totalFrames = 0;
  }

  public addNode(node: LogicNode): void {
    this.nodes.set(node.id, node);
    for (const pin of node.inputPins) {
      this.pins.set(pin.id, pin);
    }
    for (const pin of node.outputPins) {
      this.pins.set(pin.id, pin);
    }
    node.isDirty = true;
  }

  public removeNode(nodeId: string): void {
    const node = this.nodes.get(nodeId);
    if (!node) return;

    // Remove connected wires
    const wiresToRemove: string[] = [];
    for (const wire of this.wires.values()) {
      const srcPin = this.pins.get(wire.sourcePinId);
      const tgtPin = this.pins.get(wire.targetPinId);
      if (srcPin?.ownerNodeId === nodeId || tgtPin?.ownerNodeId === nodeId) {
        wiresToRemove.push(wire.id);
      }
    }
    for (const wid of wiresToRemove) {
      this.removeWire(wid);
    }

    for (const pin of node.inputPins) this.pins.delete(pin.id);
    for (const pin of node.outputPins) this.pins.delete(pin.id);
    this.nodes.delete(nodeId);
  }

  public addWire(sourcePinId: string, targetPinId: string, delayNs = 2.0): LogicWire | null {
    const srcPin = this.pins.get(sourcePinId);
    const tgtPin = this.pins.get(targetPinId);

    if (!srcPin || !tgtPin) return null;
    if (srcPin.direction !== PinDirection.Output && srcPin.direction !== PinDirection.Bidirectional) return null;
    if (tgtPin.direction !== PinDirection.Input && tgtPin.direction !== PinDirection.Bidirectional) return null;

    // Check duplicate
    for (const w of this.wires.values()) {
      if (w.sourcePinId === sourcePinId && w.targetPinId === targetPinId) {
        return w;
      }
    }

    const wireId = `wire_${Math.random().toString(36).substring(2, 9)}`;
    const wire: LogicWire = {
      id: wireId,
      sourcePinId,
      targetPinId,
      signalState: SignalState.Low,
      propagationDelayNs: delayNs,
      fault: WireFault.None,
    };

    srcPin.connectedWireIds.push(wireId);
    tgtPin.connectedWireIds.push(wireId);
    this.wires.set(wireId, wire);

    // Mark target node dirty
    const tgtNode = this.nodes.get(tgtPin.ownerNodeId);
    if (tgtNode) tgtNode.isDirty = true;

    return wire;
  }

  public removeWire(wireId: string): void {
    const wire = this.wires.get(wireId);
    if (!wire) return;

    const srcPin = this.pins.get(wire.sourcePinId);
    if (srcPin) {
      srcPin.connectedWireIds = srcPin.connectedWireIds.filter(id => id !== wireId);
    }

    const tgtPin = this.pins.get(wire.targetPinId);
    if (tgtPin) {
      tgtPin.connectedWireIds = tgtPin.connectedWireIds.filter(id => id !== wireId);
      tgtPin.state = SignalState.HighZ;
      const tgtNode = this.nodes.get(tgtPin.ownerNodeId);
      if (tgtNode) tgtNode.isDirty = true;
    }

    this.wires.delete(wireId);
  }

  public evaluateCircuit(): number {
    this.totalFrames++;
    let deltaCycle = 0;
    let networkChanged = true;

    while (networkChanged && deltaCycle < this.maxDeltaCycles) {
      networkChanged = false;
      deltaCycle++;

      // 1. Transmit signals across wires
      for (const wire of this.wires.values()) {
        const srcPin = this.pins.get(wire.sourcePinId);
        const tgtPin = this.pins.get(wire.targetPinId);

        if (srcPin && tgtPin) {
          let transmitted = srcPin.state;
          if (wire.fault === WireFault.StuckAt0) transmitted = SignalState.Low;
          else if (wire.fault === WireFault.StuckAt1) transmitted = SignalState.High;
          else if (wire.fault === WireFault.OpenCircuit) transmitted = SignalState.HighZ;

          wire.signalState = transmitted;

          if (tgtPin.state !== transmitted) {
            tgtPin.state = transmitted;
            const tgtNode = this.nodes.get(tgtPin.ownerNodeId);
            if (tgtNode) {
              tgtNode.isDirty = true;
              networkChanged = true;
            }
          }
        }
      }

      // 2. Evaluate dirty nodes
      for (const node of this.nodes.values()) {
        if (node.isDirty) {
          const changed = this.evaluateNode(node);
          node.isDirty = false;
          if (changed) networkChanged = true;
        }
      }
    }

    return deltaCycle;
  }

  private evaluateNode(node: LogicNode): boolean {
    if (node.kind === 'input') {
      const pin = node.outputPins[0];
      if (!pin) return false;
      const target = node.manualState ?? SignalState.Low;
      if (pin.state !== target) {
        pin.state = target;
        return true;
      }
      return false;
    }

    if (node.kind === 'output') {
      const pin = node.inputPins[0];
      if (!pin) return false;
      const target = pin.state;
      const changed = node.observedState !== target;
      node.observedState = target;
      return changed;
    }

    if (node.kind === 'gate') {
      return this.evaluateGate(node);
    }

    return false;
  }

  private evaluateGate(node: LogicNode): boolean {
    const inputs = node.inputPins;
    const outputs = node.outputPins;
    if (outputs.length === 0) return false;

    // Check for contention
    for (const inPin of inputs) {
      if (inPin.state === SignalState.Contention) {
        return this.setOutputState(outputs[0], SignalState.Contention);
      }
    }

    switch (node.gateType) {
      case GateType.AND: {
        const allHigh = inputs.every(p => p.state === SignalState.High);
        const hasHighZ = inputs.some(p => p.state === SignalState.HighZ);
        const computed = allHigh ? SignalState.High : (hasHighZ ? SignalState.HighZ : SignalState.Low);
        return this.setOutputState(outputs[0], computed);
      }
      case GateType.NAND: {
        const allHigh = inputs.every(p => p.state === SignalState.High);
        const computed = allHigh ? SignalState.Low : SignalState.High;
        return this.setOutputState(outputs[0], computed);
      }
      case GateType.OR: {
        const anyHigh = inputs.some(p => p.state === SignalState.High);
        const computed = anyHigh ? SignalState.High : SignalState.Low;
        return this.setOutputState(outputs[0], computed);
      }
      case GateType.NOR: {
        const anyHigh = inputs.some(p => p.state === SignalState.High);
        const computed = anyHigh ? SignalState.Low : SignalState.High;
        return this.setOutputState(outputs[0], computed);
      }
      case GateType.XOR: {
        const highCount = inputs.filter(p => p.state === SignalState.High).length;
        const computed = (highCount % 2 === 1) ? SignalState.High : SignalState.Low;
        return this.setOutputState(outputs[0], computed);
      }
      case GateType.XNOR: {
        const highCount = inputs.filter(p => p.state === SignalState.High).length;
        const computed = (highCount % 2 === 0) ? SignalState.High : SignalState.Low;
        return this.setOutputState(outputs[0], computed);
      }
      case GateType.NOT: {
        const in0 = inputs[0]?.state ?? SignalState.Low;
        const computed = (in0 === SignalState.High) ? SignalState.Low : SignalState.High;
        return this.setOutputState(outputs[0], computed);
      }
      case GateType.BUFFER: {
        const in0 = inputs[0]?.state ?? SignalState.Low;
        return this.setOutputState(outputs[0], in0);
      }
      case GateType.MUX_2TO1: {
        const d0 = inputs[0]?.state ?? SignalState.Low;
        const d1 = inputs[1]?.state ?? SignalState.Low;
        const sel = inputs[2]?.state ?? SignalState.Low;
        const computed = (sel === SignalState.High) ? d1 : d0;
        return this.setOutputState(outputs[0], computed);
      }
      case GateType.D_FLIP_FLOP: {
        const d = inputs[0]?.state ?? SignalState.Low;
        const clk = inputs[1]?.state ?? SignalState.Low;
        const rst = inputs[2]?.state ?? SignalState.Low;

        if (!node.internalState) {
          node.internalState = { storedQ: SignalState.Low, prevClock: SignalState.Low };
        }

        if (rst === SignalState.High) {
          node.internalState.storedQ = SignalState.Low;
        } else if (node.internalState.prevClock === SignalState.Low && clk === SignalState.High) {
          // Rising edge trigger
          node.internalState.storedQ = d;
        }

        node.internalState.prevClock = clk;
        const q = node.internalState.storedQ ?? SignalState.Low;
        const qBar = (q === SignalState.High) ? SignalState.Low : SignalState.High;

        const c1 = this.setOutputState(outputs[0], q);
        const c2 = outputs.length > 1 ? this.setOutputState(outputs[1], qBar) : false;
        return c1 || c2;
      }
      case GateType.HALF_ADDER: {
        const a = inputs[0]?.state === SignalState.High;
        const b = inputs[1]?.state === SignalState.High;
        const sum = (a !== b) ? SignalState.High : SignalState.Low;
        const carry = (a && b) ? SignalState.High : SignalState.Low;
        const c1 = this.setOutputState(outputs[0], sum);
        const c2 = outputs.length > 1 ? this.setOutputState(outputs[1], carry) : false;
        return c1 || c2;
      }
      case GateType.FULL_ADDER: {
        const a = inputs[0]?.state === SignalState.High;
        const b = inputs[1]?.state === SignalState.High;
        const cin = inputs[2]?.state === SignalState.High;
        const sumBool = (a !== b) !== cin;
        const coutBool = (a && b) || (b && cin) || (a && cin);
        const sum = sumBool ? SignalState.High : SignalState.Low;
        const cout = coutBool ? SignalState.High : SignalState.Low;
        const c1 = this.setOutputState(outputs[0], sum);
        const c2 = outputs.length > 1 ? this.setOutputState(outputs[1], cout) : false;
        return c1 || c2;
      }
      default:
        return false;
    }
  }

  private setOutputState(pin: LogicPin, target: SignalState): boolean {
    if (pin.state !== target) {
      pin.state = target;
      return true;
    }
    return false;
  }
}
