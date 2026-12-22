"""
LogicXR Pydantic Models & Data Transfer Objects
Defines data structures for circuit graphs, student progression, and lab evaluations.
"""
from typing import List, Dict, Optional, Any, Union
from pydantic import BaseModel, Field

class PinDTO(BaseModel):
    id: str
    name: str
    pin_type: str = "Input"  # "Input" or "Output"
    bit_width: int = 1
    state: int = 0  # 0: Low, 1: High, 2: HighZ, 3: Contention, 4: Unknown
    connected_wire_ids: List[str] = Field(default_factory=list)

class GateDTO(BaseModel):
    id: str
    type: str  # "AND", "OR", "NOT", "NAND", "NOR", "XOR", "XNOR", "DFF", "MUX2", "FULL_ADDER"
    label: str
    position_x: float = 0.0
    position_y: float = 0.0
    position_z: float = 0.0
    input_pins: List[PinDTO] = Field(default_factory=list)
    output_pins: List[PinDTO] = Field(default_factory=list)
    internal_state: Optional[Dict[str, Any]] = None

class WireDTO(BaseModel):
    id: str
    source_pin_id: str
    target_pin_id: str
    signal_state: int = 0
    propagation_delay_ns: float = 5.0
    fault_type: str = "None"  # "None", "StuckAt0", "StuckAt1", "OpenCircuit"

class CircuitDataDTO(BaseModel):
    schema_version: str = "1.0.0"
    circuit_id: str
    name: str
    description: Optional[str] = ""
    gates: List[GateDTO] = Field(default_factory=list)
    wires: List[WireDTO] = Field(default_factory=list)
    input_nodes: List[Dict[str, Any]] = Field(default_factory=list)
    output_nodes: List[Dict[str, Any]] = Field(default_factory=list)
    clock_frequency_hz: float = 1.0

class StudentCreate(BaseModel):
    id: str
    name: str
    email: str
    role: str = "undergraduate"

class ProgressionUpdate(BaseModel):
    lab_id: str
    lab_title: str
    status: str
    score: float
    max_score: float = 100.0
    feedback: Optional[str] = ""

class AssessmentSubmission(BaseModel):
    student_id: str
    lab_id: str
    circuit_data: CircuitDataDTO
    testbench_type: str  # "combinational", "sequential", "fault_diagnosis"

class HardwareTelemetryPacket(BaseModel):
    device_id: str
    protocol: str
    packet_type: str
    payload: Dict[str, Any]
