import re
from typing import Any, Dict, Iterable, List, Optional, Set, Tuple


_SIGNAL_ALIASES = {
    "CIN": {"CIN", "CARRYIN"},
    "COUT": {"COUT", "CARRYOUT"},
    "SEL": {"SEL", "SELECT"},
}


def _tokens(values: Iterable[Any]) -> Set[str]:
    return {
        token.upper()
        for value in values
        if value is not None
        for token in re.findall(r"[A-Za-z0-9]+", str(value))
    }


def _matches_signal(values: Iterable[Any], signal: str) -> bool:
    candidates = _tokens(values)
    aliases = _SIGNAL_ALIASES.get(signal.upper(), {signal.upper()})
    return not candidates.isdisjoint(aliases)


def _binary(value: Any) -> Optional[int]:
    if value in (0, 1, False, True):
        return int(value)
    return None


def _evaluate_gate(gate: Dict[str, Any], values: Dict[str, Optional[int]]) -> List[Optional[int]]:
    gate_type = str(gate.get("type", "")).upper()
    inputs = gate.get("input_pins", [])
    outputs = gate.get("output_pins", [])
    input_values = [_binary(values.get(pin["id"], pin.get("state"))) or 0 for pin in inputs]

    if not outputs:
        return []
    if gate_type in {"AND", "NAND", "OR", "NOR", "XOR", "XNOR"}:
        if not input_values:
            return [0] * len(outputs)
        if gate_type in {"AND", "NAND"}:
            result = int(all(input_values))
            if gate_type == "NAND":
                result = 1 - result
        elif gate_type in {"OR", "NOR"}:
            result = int(any(input_values))
            if gate_type == "NOR":
                result = 1 - result
        else:
            result = sum(input_values) % 2
            if gate_type == "XNOR":
                result = 1 - result
        return [result] + [0] * (len(outputs) - 1)

    if gate_type == "NOT":
        value = input_values[0] if input_values else 0
        return [1 - value] + [0] * (len(outputs) - 1)
    if gate_type == "BUFFER":
        value = input_values[0] if input_values else 0
        return [value] + [0] * (len(outputs) - 1)
    if gate_type in {"MUX2", "MUX_2TO1"}:
        d0 = input_values[0] if len(input_values) > 0 else 0
        d1 = input_values[1] if len(input_values) > 1 else 0
        select = input_values[2] if len(input_values) > 2 else 0
        return [d1 if select else d0] + [0] * (len(outputs) - 1)
    if gate_type == "HALF_ADDER":
        a = input_values[0] if len(input_values) > 0 else 0
        b = input_values[1] if len(input_values) > 1 else 0
        results = [a ^ b, a & b]
        return results[:len(outputs)] + [0] * max(0, len(outputs) - len(results))
    if gate_type == "FULL_ADDER":
        a = input_values[0] if len(input_values) > 0 else 0
        b = input_values[1] if len(input_values) > 1 else 0
        carry_in = input_values[2] if len(input_values) > 2 else 0
        results = [a ^ b ^ carry_in, int((a + b + carry_in) >= 2)]
        return results[:len(outputs)] + [0] * max(0, len(outputs) - len(results))
    return [0] * len(outputs)


def evaluate_circuit(
    circuit: Dict[str, Any],
    input_values: Dict[str, int],
    output_names: List[str],
) -> Tuple[Dict[str, int], bool]:
    """Evaluate a combinational circuit graph for one input vector."""
    gates = circuit.get("gates", [])
    wires = circuit.get("wires", [])
    input_nodes = circuit.get("input_nodes", [])
    output_nodes = circuit.get("output_nodes", [])
    values: Dict[str, Optional[int]] = {}
    target_ids = {wire.get("target_pin_id") for wire in wires}

    for gate in gates:
        for pin in gate.get("input_pins", []) + gate.get("output_pins", []):
            values[pin["id"]] = _binary(pin.get("state"))

    matched_inputs: set[str] = set()
    for node in input_nodes:
        node_id = node.get("id")
        if not node_id:
            continue
        signal = next(
            (name for name in input_values if _matches_signal(
                (node.get("name"), node.get("label"), node_id), name
            )),
            None,
        )
        if signal is not None:
            values[node_id] = input_values[signal]
            matched_inputs.add(signal)
        else:
            values[node_id] = _binary(node.get("state"))

    floating_inputs = len(matched_inputs) != len(input_values) or any(
        pin["id"] not in target_ids
        for gate in gates
        for pin in gate.get("input_pins", [])
    )

    for _ in range(max(1, len(gates) + 1)):
        previous = values.copy()

        for gate in gates:
            results = _evaluate_gate(gate, values)
            for pin, result in zip(gate.get("output_pins", []), results):
                values[pin["id"]] = result

        for wire in wires:
            source_id = wire.get("source_pin_id")
            target_id = wire.get("target_pin_id")
            if not source_id or not target_id:
                continue
            signal = values.get(source_id)
            fault = str(wire.get("fault_type", wire.get("fault", "None"))).lower()
            if fault == "stuckat0":
                signal = 0
            elif fault == "stuckat1":
                signal = 1
            elif fault == "opencircuit":
                signal = None
            values[target_id] = signal

        if values == previous:
            break

    actual: Dict[str, int] = {}
    for output_name in output_names:
        output_node = next(
            (
                node for node in output_nodes
                if _matches_signal((node.get("name"), node.get("label"), node.get("id")), output_name)
            ),
            None,
        )
        if output_node is not None:
            pin_id = output_node.get("id")
            signal = values.get(pin_id) if pin_id else None
        else:
            output_pin = next(
                (
                    pin
                    for gate in gates
                    for pin in gate.get("output_pins", [])
                    if _matches_signal((pin.get("name"), pin.get("id")), output_name)
                ),
                None,
            )
            signal = values.get(output_pin["id"]) if output_pin else None
        actual[output_name] = _binary(signal) or 0

    return actual, floating_inputs
