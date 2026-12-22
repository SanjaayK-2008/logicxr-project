using System;
using System.Collections.Generic;
using UnityEngine;
using LogicXR.Core;
using LogicXR.Diagnostics;

namespace LogicXR.Serialization
{
    /// <summary>
    /// Handles bidirectional serialization between the authoritative CircuitModel
    /// and portable JSON format. Fully compatible with Unity's JsonUtility and Web APIs.
    /// </summary>
    public static class CircuitJsonSerializer
    {
        public const string CURRENT_SCHEMA_VERSION = "1.0.0";

        public static string SerializeToJson(CircuitModel model, string circuitId, string name, string description = "")
        {
            if (model == null) throw new ArgumentNullException(nameof(model));

            CircuitDataDTO dto = new CircuitDataDTO
            {
                schema_version = CURRENT_SCHEMA_VERSION,
                circuit_id = string.IsNullOrEmpty(circuitId) ? Guid.NewGuid().ToString() : circuitId,
                name = string.IsNullOrEmpty(name) ? "Untitled Circuit" : name,
                description = description
            };

            // Serialize Nodes
            foreach (var node in model.Nodes.Values)
            {
                if (node is LogicGate gate)
                {
                    GateDTO gDto = new GateDTO
                    {
                        id = gate.Id,
                        type = gate.GateType.ToString(),
                        label = gate.Label,
                        position_x = gate.Position.x,
                        position_y = gate.Position.y,
                        position_z = gate.Position.z
                    };
                    foreach (var pin in gate.InputPins) gDto.input_pins.Add(ToPinDTO(pin));
                    foreach (var pin in gate.OutputPins) gDto.output_pins.Add(ToPinDTO(pin));
                    dto.gates.Add(gDto);
                }
                else if (node is InputNode inputNode)
                {
                    InputNodeDTO iDto = new InputNodeDTO
                    {
                        id = inputNode.Id,
                        type = inputNode.InputType.ToString(),
                        label = inputNode.Label,
                        position_x = inputNode.Position.x,
                        position_y = inputNode.Position.y,
                        position_z = inputNode.Position.z,
                        manual_state = (int)inputNode.ManualState,
                        clock_frequency_hz = inputNode.ClockFrequencyHz,
                        output_pin = inputNode.OutputPin != null ? ToPinDTO(inputNode.OutputPin) : null
                    };
                    dto.input_nodes.Add(iDto);
                }
                else if (node is OutputNode outputNode)
                {
                    OutputNodeDTO oDto = new OutputNodeDTO
                    {
                        id = outputNode.Id,
                        type = outputNode.OutputType.ToString(),
                        label = outputNode.Label,
                        position_x = outputNode.Position.x,
                        position_y = outputNode.Position.y,
                        position_z = outputNode.Position.z,
                        observed_state = (int)outputNode.ObservedState,
                        input_pin = outputNode.InputPin != null ? ToPinDTO(outputNode.InputPin) : null
                    };
                    dto.output_nodes.Add(oDto);
                }
            }

            // Serialize Wires
            foreach (var wire in model.Wires.Values)
            {
                dto.wires.Add(new WireDTO
                {
                    id = wire.Id,
                    source_pin_id = wire.SourcePinId,
                    target_pin_id = wire.TargetPinId,
                    signal_state = (int)wire.SignalState,
                    propagation_delay_ns = wire.PropagationDelayNs,
                    fault_type = wire.InjectedFault.ToString()
                });
            }

            return JsonUtility.ToJson(dto, true);
        }

        public static bool DeserializeFromJson(string json, CircuitModel targetModel, out string circuitName)
        {
            circuitName = "Unknown";
            if (string.IsNullOrEmpty(json) || targetModel == null) return false;

            try
            {
                CircuitDataDTO dto = JsonUtility.FromJson<CircuitDataDTO>(json);
                if (dto == null)
                {
                    LogicLogger.LogError(LogCategory.Serialization, "Failed to parse CircuitDataDTO: JSON was invalid.");
                    return false;
                }

                circuitName = dto.name;
                targetModel.Clear();

                // 1. Reconstruct Input Nodes
                foreach (var inDto in dto.input_nodes)
                {
                    if (Enum.TryParse<InputNodeType>(inDto.type, out var inputType))
                    {
                        Vector3 pos = new Vector3(inDto.position_x, inDto.position_y, inDto.position_z);
                        InputNode inNode = new InputNode(inDto.id, inputType, pos, inDto.label);
                        inNode.ClockFrequencyHz = inDto.clock_frequency_hz;
                        inNode.SetManualState((SignalState)inDto.manual_state);
                        targetModel.AddNode(inNode);
                    }
                }

                // 2. Reconstruct Logic Gates
                foreach (var gDto in dto.gates)
                {
                    if (Enum.TryParse<GateType>(gDto.type, out var gateType))
                    {
                        Vector3 pos = new Vector3(gDto.position_x, gDto.position_y, gDto.position_z);
                        int inCount = gDto.input_pins != null && gDto.input_pins.Count > 0 ? gDto.input_pins.Count : 2;
                        LogicGate gate = new LogicGate(gDto.id, gateType, pos, gDto.label, inCount);
                        targetModel.AddNode(gate);
                    }
                }

                // 3. Reconstruct Output Nodes
                foreach (var outDto in dto.output_nodes)
                {
                    if (Enum.TryParse<OutputNodeType>(outDto.type, out var outType))
                    {
                        Vector3 pos = new Vector3(outDto.position_x, outDto.position_y, outDto.position_z);
                        OutputNode outNode = new OutputNode(outDto.id, outType, pos, outDto.label);
                        targetModel.AddNode(outNode);
                    }
                }

                // 4. Reconstruct Wires
                foreach (var wDto in dto.wires)
                {
                    targetModel.AddWire(wDto.source_pin_id, wDto.target_pin_id, out var createdWire, wDto.propagation_delay_ns);
                    if (createdWire != null && Enum.TryParse<WireFault>(wDto.fault_type, out var fault))
                    {
                        createdWire.SetFault(fault);
                    }
                }

                // Run initial evaluation
                targetModel.EvaluateCircuit();
                LogicLogger.Log(LogCategory.Serialization, $"Loaded circuit '{dto.name}' ({dto.gates.Count} gates, {dto.wires.Count} wires)");
                return true;
            }
            catch (Exception ex)
            {
                LogicLogger.LogError(LogCategory.Serialization, $"Exception deserializing circuit JSON: {ex.Message}");
                return false;
            }
        }

        private static PinDTO ToPinDTO(LogicPin pin)
        {
            return new PinDTO
            {
                id = pin.Id,
                name = pin.Name,
                pin_type = pin.Direction.ToString(),
                state = (int)pin.CurrentState,
                connected_wire_ids = new List<string>(pin.ConnectedWireIds)
            };
        }
    }
}
