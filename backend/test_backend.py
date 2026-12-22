"""
LogicXR Backend Test Suite
Tests:
- Database connectivity and schema integrity
- Circuit JSON roundtrip serialization
- Node and pin registration invariants
- Automated testbench truth table verification algorithm
"""
import unittest
import json
from backend.circuit_evaluator import evaluate_circuit
from backend.database import get_connection, init_db


def half_adder_circuit(carry_source="and_out", include_wires=True):
    circuit = {
        "input_nodes": [
            {"id": "input_a", "name": "Switch A", "state": 0},
            {"id": "input_b", "name": "Switch B", "state": 0},
        ],
        "gates": [
            {
                "id": "xor",
                "type": "XOR",
                "input_pins": [
                    {"id": "xor_a", "name": "A", "state": 0},
                    {"id": "xor_b", "name": "B", "state": 0},
                ],
                "output_pins": [{"id": "xor_out", "name": "SUM", "state": 0}],
            },
            {
                "id": "and",
                "type": "AND",
                "input_pins": [
                    {"id": "and_a", "name": "A", "state": 0},
                    {"id": "and_b", "name": "B", "state": 0},
                ],
                "output_pins": [{"id": "and_out", "name": "CARRY", "state": 0}],
            },
        ],
        "output_nodes": [
            {"id": "sum_output", "name": "LED SUM"},
            {"id": "carry_output", "name": "LED CARRY"},
        ],
        "wires": [],
    }
    if include_wires:
        circuit["wires"] = [
            {"source_pin_id": "input_a", "target_pin_id": "xor_a"},
            {"source_pin_id": "input_b", "target_pin_id": "xor_b"},
            {"source_pin_id": "input_a", "target_pin_id": "and_a"},
            {"source_pin_id": "input_b", "target_pin_id": "and_b"},
            {"source_pin_id": "xor_out", "target_pin_id": "sum_output"},
            {"source_pin_id": carry_source, "target_pin_id": "carry_output"},
        ]
    return circuit

class TestLogicXRBackend(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        init_db()

    def test_database_tables_exist(self):
        with get_connection() as conn:
            cursor = conn.cursor()
            tables = cursor.execute(
                "SELECT name FROM sqlite_master WHERE type='table';"
            ).fetchall()
            table_names = [t["name"] for t in tables]
            for required in ["students", "student_progression", "circuits", "lab_submissions", "hardware_telemetry"]:
                self.assertIn(required, table_names, f"Table {required} must exist in SQLite schema")

    def test_circuit_serialization_integrity(self):
        sample_circuit = {
            "schema_version": "1.0.0",
            "circuit_id": "test_circ_nand_latch",
            "name": "SR NAND Latch Test",
            "description": "Testing cyclic sequential gate evaluation model",
            "gates": [
                {
                    "id": "gate_nand_1",
                    "type": "NAND",
                    "label": "Top NAND",
                    "position_x": 0.0,
                    "position_y": 1.0,
                    "position_z": 0.5,
                    "input_pins": [
                        {"id": "p1", "name": "SET_BAR", "pin_type": "Input", "bit_width": 1, "state": 1},
                        {"id": "p2", "name": "FEEDBACK_QBAR", "pin_type": "Input", "bit_width": 1, "state": 1}
                    ],
                    "output_pins": [
                        {"id": "p_q", "name": "Q", "pin_type": "Output", "bit_width": 1, "state": 0}
                    ]
                }
            ],
            "wires": [
                {"id": "w1", "source_pin_id": "p_q", "target_pin_id": "p2", "signal_state": 0, "propagation_delay_ns": 4.0, "fault_type": "None"}
            ]
        }
        
        # Test serialization and DB round-trip
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                "INSERT OR IGNORE INTO students (id, name, email) VALUES (?, ?, ?)",
                ("test_std_001", "Backend Test Student", "backend-test@example.invalid"),
            )
            cursor.execute("""
                INSERT OR REPLACE INTO circuits (id, owner_id, name, description, schema_version, circuit_data, gate_count, wire_count)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                sample_circuit["circuit_id"],
                "test_std_001",
                sample_circuit["name"],
                sample_circuit["description"],
                sample_circuit["schema_version"],
                json.dumps(sample_circuit),
                len(sample_circuit["gates"]),
                len(sample_circuit["wires"])
            ))
            conn.commit()

            row = cursor.execute("SELECT * FROM circuits WHERE id = ?", (sample_circuit["circuit_id"],)).fetchone()
            self.assertIsNotNone(row)
            loaded_data = json.loads(row["circuit_data"])
            self.assertEqual(loaded_data["circuit_id"], sample_circuit["circuit_id"])
            self.assertEqual(len(loaded_data["gates"]), 1)
            self.assertEqual(loaded_data["gates"][0]["type"], "NAND")
            cursor.execute("DELETE FROM circuits WHERE id = ?", (sample_circuit["circuit_id"],))
            cursor.execute("DELETE FROM students WHERE id = ?", ("test_std_001",))
            conn.commit()

    def test_truth_table_evaluation_algorithm(self):
        circuit = half_adder_circuit()
        test_vectors = [
            ({"A": 0, "B": 0}, {"SUM": 0, "CARRY": 0}),
            ({"A": 0, "B": 1}, {"SUM": 1, "CARRY": 0}),
            ({"A": 1, "B": 0}, {"SUM": 1, "CARRY": 0}),
            ({"A": 1, "B": 1}, {"SUM": 0, "CARRY": 1}),
        ]
        for inputs, expected in test_vectors:
            actual, floating_inputs = evaluate_circuit(
                circuit, inputs, ["SUM", "CARRY"]
            )
            self.assertEqual(actual, expected)
            self.assertFalse(floating_inputs)

    def test_incorrect_wiring_fails_truth_table(self):
        circuit = half_adder_circuit(carry_source="xor_out")
        actual, _ = evaluate_circuit(circuit, {"A": 0, "B": 1}, ["SUM", "CARRY"])
        self.assertEqual(actual, {"SUM": 1, "CARRY": 1})
        self.assertNotEqual(actual, {"SUM": 1, "CARRY": 0})

    def test_disconnected_circuit_reports_floating_inputs(self):
        actual, floating_inputs = evaluate_circuit(
            half_adder_circuit(include_wires=False),
            {"A": 1, "B": 1},
            ["SUM", "CARRY"],
        )
        self.assertEqual(actual, {"SUM": 0, "CARRY": 0})
        self.assertTrue(floating_inputs)

    def test_full_adder_and_mux_truth_tables(self):
        full_adder = {
            "input_nodes": [
                {"id": name, "name": name, "state": 0}
                for name in ("A", "B", "CIN")
            ],
            "gates": [{
                "id": "full_adder",
                "type": "FULL_ADDER",
                "input_pins": [
                    {"id": f"in_{name}", "name": name, "state": 0}
                    for name in ("A", "B", "CIN")
                ],
                "output_pins": [
                    {"id": "sum", "name": "SUM", "state": 0},
                    {"id": "cout", "name": "COUT", "state": 0},
                ],
            }],
            "wires": [
                {"source_pin_id": name, "target_pin_id": f"in_{name}"}
                for name in ("A", "B", "CIN")
            ] + [
                {"source_pin_id": "sum", "target_pin_id": "sum_output"},
                {"source_pin_id": "cout", "target_pin_id": "cout_output"},
            ],
            "output_nodes": [
                {"id": "sum_output", "name": "SUM"},
                {"id": "cout_output", "name": "COUT"},
            ],
        }
        for a in (0, 1):
            for b in (0, 1):
                for carry_in in (0, 1):
                    actual, _ = evaluate_circuit(
                        full_adder,
                        {"A": a, "B": b, "CIN": carry_in},
                        ["SUM", "COUT"],
                    )
                    total = a + b + carry_in
                    self.assertEqual(actual, {"SUM": total % 2, "COUT": total // 2})

        mux = {
            "input_nodes": [
                {"id": name, "name": name, "state": 0}
                for name in ("D0", "D1", "SEL")
            ],
            "gates": [{
                "id": "mux",
                "type": "MUX_2TO1",
                "input_pins": [
                    {"id": f"in_{name}", "name": name, "state": 0}
                    for name in ("D0", "D1", "SEL")
                ],
                "output_pins": [{"id": "mux_out", "name": "Y", "state": 0}],
            }],
            "wires": [
                {"source_pin_id": name, "target_pin_id": f"in_{name}"}
                for name in ("D0", "D1", "SEL")
            ] + [{"source_pin_id": "mux_out", "target_pin_id": "y_output"}],
            "output_nodes": [{"id": "y_output", "name": "Y"}],
        }
        for d0 in (0, 1):
            for d1 in (0, 1):
                for select in (0, 1):
                    actual, _ = evaluate_circuit(
                        mux, {"D0": d0, "D1": d1, "SEL": select}, ["Y"]
                    )
                    self.assertEqual(actual, {"Y": d1 if select else d0})

if __name__ == "__main__":
    unittest.main()
