"""
LogicXR SQLite Database Layer
Handles persistent storage for student profiles, progression, circuits, and lab assessments.
"""
import sqlite3
import os
import json
from typing import Dict, Any, List, Optional

DB_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "logicxr.db")

def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn

def init_db() -> None:
    """Initialize SQLite schema with relational integrity and proper indices."""
    with get_connection() as conn:
        cursor = conn.cursor()
        
        # Students table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS students (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            role TEXT DEFAULT 'undergraduate',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """)

        # Student Progression table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS student_progression (
            id TEXT PRIMARY KEY,
            student_id TEXT NOT NULL,
            lab_id TEXT NOT NULL,
            lab_title TEXT NOT NULL,
            status TEXT CHECK(status IN ('not_started', 'in_progress', 'completed', 'graded')) DEFAULT 'not_started',
            score REAL DEFAULT 0.0,
            max_score REAL DEFAULT 100.0,
            attempts INTEGER DEFAULT 0,
            completion_date TIMESTAMP,
            feedback TEXT,
            FOREIGN KEY(student_id) REFERENCES students(id) ON DELETE CASCADE,
            UNIQUE(student_id, lab_id)
        );
        """)

        # Circuits table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS circuits (
            id TEXT PRIMARY KEY,
            owner_id TEXT NOT NULL,
            name TEXT NOT NULL,
            description TEXT,
            category TEXT DEFAULT 'custom',
            schema_version TEXT DEFAULT '1.0.0',
            circuit_data JSON NOT NULL,
            gate_count INTEGER DEFAULT 0,
            wire_count INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(owner_id) REFERENCES students(id) ON DELETE CASCADE
        );
        """)

        # Lab Assessment Rubrics & Submissions
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS lab_submissions (
            id TEXT PRIMARY KEY,
            student_id TEXT NOT NULL,
            lab_id TEXT NOT NULL,
            circuit_id TEXT,
            passed_tests INTEGER DEFAULT 0,
            total_tests INTEGER DEFAULT 0,
            truth_table_report JSON,
            fault_isolation_score REAL DEFAULT 0.0,
            graded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(student_id) REFERENCES students(id) ON DELETE CASCADE,
            FOREIGN KEY(circuit_id) REFERENCES circuits(id) ON DELETE SET NULL
        );
        """)

        # Telemetry & Hardware Logs
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS hardware_telemetry (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            device_id TEXT NOT NULL,
            protocol TEXT NOT NULL, -- 'webserial', 'uart', 'spi', 'i2c'
            packet_type TEXT NOT NULL,
            payload JSON NOT NULL,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """)

        # Student Digital Twins (Innovation 15)
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS digital_twins (
            student_id TEXT PRIMARY KEY,
            student_name TEXT NOT NULL,
            circuit_json JSON,
            overall_competency REAL DEFAULT 0.0,
            innovation_scores JSON NOT NULL,
            total_probes INTEGER DEFAULT 0,
            total_repairs INTEGER DEFAULT 0,
            hardware_tests_passed INTEGER DEFAULT 0,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(student_id) REFERENCES students(id) ON DELETE CASCADE
        );
        """)

        # Instructor Fault Challenges (Innovations 7 & 11)
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS fault_challenges (
            scenario_id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            circuit_preset TEXT NOT NULL,
            difficulty INTEGER DEFAULT 1,
            fault_class TEXT NOT NULL,
            target_element TEXT NOT NULL,
            hidden_key TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """)

        conn.commit()
