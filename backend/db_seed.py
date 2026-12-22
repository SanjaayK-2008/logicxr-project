"""
LogicXR SQLite Database Seeder & Verification Script
Seeds default engineering students, laboratory modules, and starter circuits.
"""
import os
import json
import sqlite3
from database import init_db, get_connection

def seed():
    init_db()
    with get_connection() as conn:
        cursor = conn.cursor()
        
        # 1. Seed Students
        students = [
            ("std_001", "Alex Rivera", "arivera@logicxr.edu", "undergraduate"),
            ("std_002", "Elena Chen", "echen@logicxr.edu", "undergraduate"),
            ("std_003", "Marcus Vance", "mvance@logicxr.edu", "teaching_assistant"),
        ]
        cursor.executemany("""
            INSERT OR IGNORE INTO students (id, name, email, role)
            VALUES (?, ?, ?, ?)
        """, students)

        # 2. Seed Lab Progression Modules
        labs = [
            ("LAB_01_HALF_ADDER", "Lab 1: Combinational Logic & Half Adder Synthesis", "completed", 95.0),
            ("LAB_02_FULL_ADDER", "Lab 2: Cascaded Carry & Full Adder Design", "in_progress", 82.5),
            ("LAB_03_MUX_2TO1", "Lab 3: 2-to-1 Multiplexer Data Routing", "not_started", 0.0),
            ("LAB_04_D_FLIP_FLOP", "Lab 4: Synchronous Sequential Clocking & D-FF", "not_started", 0.0),
            ("LAB_05_FAULT_ISOLATION", "Lab 5: Digital Debugging & Stuck-At Fault Diagnosis", "not_started", 0.0),
            ("LAB_06_HARDWARE_BRIDGE", "Lab 6: Hardware-in-the-Loop FPGA Breadboard Interface", "not_started", 0.0),
        ]
        for lab_id, title, status, score in labs:
            rec_id = f"std_001_{lab_id}"
            cursor.execute("""
                INSERT OR IGNORE INTO student_progression (id, student_id, lab_id, lab_title, status, score, max_score, attempts)
                VALUES (?, 'std_001', ?, ?, ?, ?, 100.0, 1)
            """, (rec_id, lab_id, title, status, score))

        # 3. Seed Baseline Starter Circuit (Half Adder)
        half_adder_circuit = {
            "schema_version": "1.0.0",
            "circuit_id": "circ_half_adder_starter",
            "name": "Standard Half Adder",
            "description": "Fundamental combinational block: XOR for Sum, AND for Carry.",
            "gates": [
                {
                    "id": "gate_xor_1",
                    "type": "XOR",
                    "label": "SUM Generator",
                    "position_x": -0.15,
                    "position_y": 1.25,
                    "position_z": 0.4,
                    "input_pins": [
                        {"id": "pin_xor_in1", "name": "A", "pin_type": "Input", "bit_width": 1, "state": 0, "connected_wire_ids": ["wire_1"]},
                        {"id": "pin_xor_in2", "name": "B", "pin_type": "Input", "bit_width": 1, "state": 0, "connected_wire_ids": ["wire_2"]}
                    ],
                    "output_pins": [
                        {"id": "pin_xor_out", "name": "SUM", "pin_type": "Output", "bit_width": 1, "state": 0, "connected_wire_ids": ["wire_out_sum"]}
                    ]
                },
                {
                    "id": "gate_and_1",
                    "type": "AND",
                    "label": "CARRY Generator",
                    "position_x": -0.15,
                    "position_y": 1.05,
                    "position_z": 0.4,
                    "input_pins": [
                        {"id": "pin_and_in1", "name": "A", "pin_type": "Input", "bit_width": 1, "state": 0, "connected_wire_ids": ["wire_1_branch"]},
                        {"id": "pin_and_in2", "name": "B", "pin_type": "Input", "bit_width": 1, "state": 0, "connected_wire_ids": ["wire_2_branch"]}
                    ],
                    "output_pins": [
                        {"id": "pin_and_out", "name": "CARRY", "pin_type": "Output", "bit_width": 1, "state": 0, "connected_wire_ids": ["wire_out_carry"]}
                    ]
                }
            ],
            "wires": [
                {"id": "wire_1", "source_pin_id": "input_switch_a", "target_pin_id": "pin_xor_in1", "signal_state": 0, "propagation_delay_ns": 3.0, "fault_type": "None"},
                {"id": "wire_2", "source_pin_id": "input_switch_b", "target_pin_id": "pin_xor_in2", "signal_state": 0, "propagation_delay_ns": 3.0, "fault_type": "None"},
                {"id": "wire_out_sum", "source_pin_id": "pin_xor_out", "target_pin_id": "led_probe_sum", "signal_state": 0, "propagation_delay_ns": 2.5, "fault_type": "None"},
                {"id": "wire_out_carry", "source_pin_id": "pin_and_out", "target_pin_id": "led_probe_carry", "signal_state": 0, "propagation_delay_ns": 2.5, "fault_type": "None"}
            ],
            "input_nodes": [
                {"id": "input_switch_a", "name": "Switch A", "type": "ToggleSwitch", "state": 0},
                {"id": "input_switch_b", "name": "Switch B", "type": "ToggleSwitch", "state": 0}
            ],
            "output_nodes": [
                {"id": "led_probe_sum", "name": "LED SUM (S)", "type": "LEDProbe", "state": 0},
                {"id": "led_probe_carry", "name": "LED CARRY (C)", "type": "LEDProbe", "state": 0}
            ],
            "clock_frequency_hz": 1.0
        }

        cursor.execute("""
            INSERT OR REPLACE INTO circuits (id, owner_id, name, description, schema_version, circuit_data, gate_count, wire_count)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            half_adder_circuit["circuit_id"],
            "std_001",
            half_adder_circuit["name"],
            half_adder_circuit["description"],
            half_adder_circuit["schema_version"],
            json.dumps(half_adder_circuit),
            len(half_adder_circuit["gates"]),
            len(half_adder_circuit["wires"])
        ))

        conn.commit()
        print("LOGICXR Database seeded successfully:")
        print(f" - {len(students)} students registered")
        print(f" - {len(labs)} lab progression modules loaded")
        print(f" - Starter circuit '{half_adder_circuit['name']}' populated into SQLite")

if __name__ == "__main__":
    seed()
