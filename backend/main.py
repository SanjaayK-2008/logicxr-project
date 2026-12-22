"""
LogicXR FastAPI Application Entry Point
Provides educational XR backend services:
- Student Profile & Progression Tracking
- Cloud Circuit Storage and Graph Serialization
- Automated Truth Table Verification & Testbench Auto-grading
- Real-time Hardware Bridge & Telemetry
"""
import os
import json
import uuid
import sqlite3
from typing import List, Dict, Any, Optional

try:
    from fastapi import FastAPI, HTTPException, Query, status
    from fastapi.middleware.cors import CORSMiddleware
    from fastapi.responses import JSONResponse
    FASTAPI_AVAILABLE = True
except ImportError:
    FASTAPI_AVAILABLE = False

if __package__:
    from .circuit_evaluator import evaluate_circuit
    from .database import init_db, get_connection
    from .models import (
        CircuitDataDTO, StudentCreate, ProgressionUpdate,
        AssessmentSubmission, HardwareTelemetryPacket
    )
else:
    from circuit_evaluator import evaluate_circuit
    from database import init_db, get_connection
    from models import (
        CircuitDataDTO, StudentCreate, ProgressionUpdate,
        AssessmentSubmission, HardwareTelemetryPacket
    )

app = FastAPI(
    title="LOGICXR Laboratory Services",
    description="Backend API for Undergraduate Digital Logic Debugging in XR (Unity 6 / Quest 3)",
    version="1.0.0"
) if FASTAPI_AVAILABLE else None

if app:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.on_event("startup")
    def on_startup():
        init_db()

    @app.get("/api/health")
    def health_check():
        return {
            "status": "healthy",
            "service": "LOGICXR",
            "version": "1.0.0",
            "database": "sqlite3",
            "xr_target": "Unity 6 / OpenXR / Meta Quest 3"
        }

    # ==========================================
    # STUDENT PROFILE & PROGRESSION ENDPOINTS
    # ==========================================
    @app.get("/api/students")
    def list_students():
        with get_connection() as conn:
            cursor = conn.cursor()
            rows = cursor.execute("SELECT * FROM students ORDER BY name ASC").fetchall()
            return [dict(r) for r in rows]

    @app.post("/api/students", status_code=201)
    def create_student(student: StudentCreate):
        with get_connection() as conn:
            cursor = conn.cursor()
            try:
                cursor.execute(
                    "INSERT INTO students (id, name, email, role) VALUES (?, ?, ?, ?)",
                    (student.id, student.name, student.email, student.role)
                )
                conn.commit()
                return {"message": "Student created successfully", "student": student.dict()}
            except sqlite3.IntegrityError:
                raise HTTPException(status_code=400, detail="Student with this ID or Email already exists.")

    @app.get("/api/students/{student_id}/progression")
    def get_student_progression(student_id: str):
        with get_connection() as conn:
            cursor = conn.cursor()
            rows = cursor.execute(
                "SELECT * FROM student_progression WHERE student_id = ? ORDER BY lab_id ASC",
                (student_id,)
            ).fetchall()
            return [dict(r) for r in rows]

    @app.put("/api/students/{student_id}/progression")
    def update_student_progression(student_id: str, prog: ProgressionUpdate):
        with get_connection() as conn:
            cursor = conn.cursor()
            rec_id = f"{student_id}_{prog.lab_id}"
            cursor.execute("""
                INSERT INTO student_progression (id, student_id, lab_id, lab_title, status, score, max_score, attempts, feedback)
                VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
                ON CONFLICT(student_id, lab_id) DO UPDATE SET
                    status = excluded.status,
                    score = excluded.score,
                    max_score = excluded.max_score,
                    attempts = attempts + 1,
                    feedback = excluded.feedback,
                    completion_date = CURRENT_TIMESTAMP
            """, (rec_id, student_id, prog.lab_id, prog.lab_title, prog.status, prog.score, prog.max_score, prog.feedback))
            conn.commit()
            return {"message": "Progression record updated"}

    # ==========================================
    # CIRCUIT MODEL SERIALIZATION & CLOUD STORAGE
    # ==========================================
    @app.get("/api/circuits")
    def list_circuits(owner_id: Optional[str] = None):
        with get_connection() as conn:
            cursor = conn.cursor()
            if owner_id:
                rows = cursor.execute("SELECT * FROM circuits WHERE owner_id = ?", (owner_id,)).fetchall()
            else:
                rows = cursor.execute("SELECT * FROM circuits ORDER BY created_at DESC").fetchall()
            
            circuits = []
            for r in rows:
                c = dict(r)
                c["circuit_data"] = json.loads(c["circuit_data"])
                circuits.append(c)
            return circuits

    @app.post("/api/circuits", status_code=201)
    def save_circuit(circuit: CircuitDataDTO, owner_id: str = "guest_student"):
        with get_connection() as conn:
            cursor = conn.cursor()
            serialized_json = circuit.json()
            gate_count = len(circuit.gates)
            wire_count = len(circuit.wires)
            
            cursor.execute("""
                INSERT INTO circuits (id, owner_id, name, description, schema_version, circuit_data, gate_count, wire_count)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    name = excluded.name,
                    description = excluded.description,
                    circuit_data = excluded.circuit_data,
                    gate_count = excluded.gate_count,
                    wire_count = excluded.wire_count,
                    updated_at = CURRENT_TIMESTAMP
            """, (circuit.circuit_id, owner_id, circuit.name, circuit.description, circuit.schema_version, serialized_json, gate_count, wire_count))
            conn.commit()
            return {"message": "Circuit saved successfully", "circuit_id": circuit.circuit_id}

    @app.get("/api/circuits/{circuit_id}")
    def get_circuit(circuit_id: str):
        with get_connection() as conn:
            cursor = conn.cursor()
            row = cursor.execute("SELECT * FROM circuits WHERE id = ?", (circuit_id,)).fetchone()
            if not row:
                raise HTTPException(status_code=404, detail="Circuit not found")
            res = dict(row)
            res["circuit_data"] = json.loads(res["circuit_data"])
            return res

    # ==========================================
    # AUTOMATED TESTBENCH VERIFICATION & GRADING
    # ==========================================
    @app.post("/api/assessment/verify")
    def verify_assessment(submission: AssessmentSubmission):
        """
        Executes graph evaluation against standard digital logic lab specifications.
        Returns a verification report with pass/fail vectors, truth table diff, and rubric score.
        """
        lab_id = submission.lab_id
        circuit = submission.circuit_data
        
        # Determine expected behavior based on lab curriculum
        lab_specs = {
            "LAB_01_HALF_ADDER": {
                "name": "Half Adder Circuit",
                "inputs": ["A", "B"],
                "outputs": ["SUM", "CARRY"],
                "test_vectors": [
                    {"inputs": {"A": 0, "B": 0}, "expected": {"SUM": 0, "CARRY": 0}},
                    {"inputs": {"A": 0, "B": 1}, "expected": {"SUM": 1, "CARRY": 0}},
                    {"inputs": {"A": 1, "B": 0}, "expected": {"SUM": 1, "CARRY": 0}},
                    {"inputs": {"A": 1, "B": 1}, "expected": {"SUM": 0, "CARRY": 1}},
                ]
            },
            "LAB_02_FULL_ADDER": {
                "name": "Full Adder Circuit",
                "inputs": ["A", "B", "CIN"],
                "outputs": ["SUM", "COUT"],
                "test_vectors": [
                    {"inputs": {"A": 0, "B": 0, "CIN": 0}, "expected": {"SUM": 0, "COUT": 0}},
                    {"inputs": {"A": 0, "B": 0, "CIN": 1}, "expected": {"SUM": 1, "COUT": 0}},
                    {"inputs": {"A": 0, "B": 1, "CIN": 0}, "expected": {"SUM": 1, "COUT": 0}},
                    {"inputs": {"A": 0, "B": 1, "CIN": 1}, "expected": {"SUM": 0, "COUT": 1}},
                    {"inputs": {"A": 1, "B": 0, "CIN": 0}, "expected": {"SUM": 1, "COUT": 0}},
                    {"inputs": {"A": 1, "B": 0, "CIN": 1}, "expected": {"SUM": 0, "COUT": 1}},
                    {"inputs": {"A": 1, "B": 1, "CIN": 0}, "expected": {"SUM": 0, "COUT": 1}},
                    {"inputs": {"A": 1, "B": 1, "CIN": 1}, "expected": {"SUM": 1, "COUT": 1}},
                ]
            },
            "LAB_03_MUX_2TO1": {
                "name": "2-to-1 Multiplexer",
                "inputs": ["D0", "D1", "SEL"],
                "outputs": ["Y"],
                "test_vectors": [
                    {"inputs": {"D0": 0, "D1": 0, "SEL": 0}, "expected": {"Y": 0}},
                    {"inputs": {"D0": 1, "D1": 0, "SEL": 0}, "expected": {"Y": 1}},
                    {"inputs": {"D0": 0, "D1": 1, "SEL": 0}, "expected": {"Y": 0}},
                    {"inputs": {"D0": 1, "D1": 1, "SEL": 0}, "expected": {"Y": 1}},
                    {"inputs": {"D0": 0, "D1": 0, "SEL": 1}, "expected": {"Y": 0}},
                    {"inputs": {"D0": 1, "D1": 0, "SEL": 1}, "expected": {"Y": 0}},
                    {"inputs": {"D0": 0, "D1": 1, "SEL": 1}, "expected": {"Y": 1}},
                    {"inputs": {"D0": 1, "D1": 1, "SEL": 1}, "expected": {"Y": 1}},
                ]
            }
        }

        spec = lab_specs.get(lab_id)
        if spec is None:
            raise HTTPException(status_code=400, detail=f"Unknown lab_id: {lab_id}")

        total_vectors = len(spec["test_vectors"])
        passed_vectors = 0
        vector_results = []
        has_floating_inputs = False

        for vec in spec["test_vectors"]:
            expected = vec["expected"]
            actual, vector_has_floating_inputs = evaluate_circuit(
                circuit.dict(), vec["inputs"], spec["outputs"]
            )
            has_floating_inputs = has_floating_inputs or vector_has_floating_inputs
            
            is_match = all(actual.get(k) == expected.get(k) for k in expected)
            if is_match:
                passed_vectors += 1

            vector_results.append({
                "inputs": vec["inputs"],
                "expected": expected,
                "actual": actual,
                "passed": is_match
            })

        score_percent = round((passed_vectors / total_vectors) * 100.0, 1) if total_vectors > 0 else 0.0

        report = {
            "submission_id": str(uuid.uuid4()),
            "lab_id": lab_id,
            "lab_name": spec["name"],
            "total_vectors": total_vectors,
            "passed_vectors": passed_vectors,
            "score": score_percent,
            "passed": score_percent >= 80.0,
            "vector_results": vector_results,
            "diagnostics": {
                "gate_count": len(circuit.gates),
                "wire_count": len(circuit.wires),
                "has_floating_inputs": has_floating_inputs,
                "propagation_delay_estimated_ns": len(circuit.gates) * 4.5
            }
        }

        # Store in database
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO lab_submissions (id, student_id, lab_id, passed_tests, total_tests, truth_table_report, fault_isolation_score)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            """, (report["submission_id"], submission.student_id, lab_id, passed_vectors, total_vectors, json.dumps(report), score_percent))
            conn.commit()

        return report

    # ==========================================
    # HARDWARE BRIDGE TELEMETRY
    # ==========================================
    @app.post("/api/hardware/telemetry")
    def receive_hardware_telemetry(packet: HardwareTelemetryPacket):
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO hardware_telemetry (device_id, protocol, packet_type, payload)
                VALUES (?, ?, ?, ?)
            """, (packet.device_id, packet.protocol, packet.packet_type, json.dumps(packet.payload)))
            conn.commit()
            return {"status": "telemetry_logged", "device_id": packet.device_id}

# Fallback runner for CLI testing & seeding
if __name__ == "__main__":
    init_db()
    print("LOGICXR SQLite Database initialized successfully.")
