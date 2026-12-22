using System;
using System.Collections.Generic;
using UnityEngine;
using LogicXR.Core;

namespace LogicXR.Serialization
{
    [Serializable]
    public class PinDTO
    {
        public string id;
        public string name;
        public string pin_type;
        public int bit_width = 1;
        public int state = 0;
        public List<string> connected_wire_ids = new List<string>();
    }

    [Serializable]
    public class GateDTO
    {
        public string id;
        public string type;
        public string label;
        public float position_x;
        public float position_y;
        public float position_z;
        public List<PinDTO> input_pins = new List<PinDTO>();
        public List<PinDTO> output_pins = new List<PinDTO>();
    }

    [Serializable]
    public class WireDTO
    {
        public string id;
        public string source_pin_id;
        public string target_pin_id;
        public int signal_state;
        public float propagation_delay_ns = 2.0f;
        public string fault_type = "None";
    }

    [Serializable]
    public class InputNodeDTO
    {
        public string id;
        public string type;
        public string label;
        public float position_x;
        public float position_y;
        public float position_z;
        public int manual_state;
        public float clock_frequency_hz;
        public PinDTO output_pin;
    }

    [Serializable]
    public class OutputNodeDTO
    {
        public string id;
        public string type;
        public string label;
        public float position_x;
        public float position_y;
        public float position_z;
        public int observed_state;
        public PinDTO input_pin;
    }

    [Serializable]
    public class CircuitDataDTO
    {
        public string schema_version = "1.0.0";
        public string circuit_id;
        public string name;
        public string description;
        public List<GateDTO> gates = new List<GateDTO>();
        public List<WireDTO> wires = new List<WireDTO>();
        public List<InputNodeDTO> input_nodes = new List<InputNodeDTO>();
        public List<OutputNodeDTO> output_nodes = new List<OutputNodeDTO>();
        public float clock_frequency_hz = 1.0f;
    }
}
