# LOGICXR — Interactive Digital Logic Debugging Laboratory

## Foundational Architecture Documentation & Unity 6 Setup Guide

LOGICXR is an undergraduate-level educational XR application engineered for **Unity 6**, **OpenXR**, **Meta Quest 3 / 3S**, and desktop simulation. It provides a formal, mathematically verified digital logic simulation laboratory that bridges virtual spatial breadboarding with real-world electronics and automated grading.

---

## 1. Directory Structure

```text
UnityProject/
├── Packages/
│   └── manifest.json                    # OpenXR, XR Interaction Toolkit 3.0+, XR Hands, Input System
├── Assets/
│   └── LogicXR/
│       ├── LogicXR.asmdef               # Core Runtime Assembly Definition
│       ├── Scripts/
│       │   ├── Core/                    # Authoritative Graph & Logic Engine
│       │   │   ├── SignalState.cs       # 4-State + Contention (0, 1, High-Z, Contention, Unknown)
│       │   │   ├── LogicPin.cs          # Digital terminal pins with fan-out & impedance rules
│       │   │   ├── LogicWire.cs         # Propagation delay nets & fault simulation
│       │   │   ├── LogicNode.cs         # Abstract base node in the evaluation graph
│       │   │   ├── LogicGate.cs         # AND, OR, NOT, NAND, NOR, XOR, XNOR, D-FF, MUX, Adders
│       │   │   ├── InputNode.cs         # Switches, clocks, pushbuttons, constant drivers
│       │   │   ├── OutputNode.cs        # LEDs, 7-segment displays, oscilloscope probes
│       │   │   ├── CircuitModel.cs      # Graph model with topological delta-cycle evaluation
│       │   │   └── CircuitManager.cs    # Singleton simulation clock & orchestrator
│       │   ├── Events/                  # Zero-allocation Pub/Sub Event System
│       │   │   ├── CircuitEvents.cs     # Strongly typed domain event structs
│       │   │   └── EventBus.cs          # Decoupled event broker
│       │   ├── Serialization/           # Portable JSON DTOs & versioned schema
│       │   │   ├── CircuitDataDTO.cs
│       │   │   └── CircuitJsonSerializer.cs
│       │   ├── Navigation/              # Laboratory Scene Transitions
│       │   │   ├── SceneNavigator.cs    # Asynchronous scene loader
│       │   │   └── LabModuleManager.cs  # Syllabus & lab objective manager
│       │   ├── Progression/             # Academic Tracking & Cloud Sync
│       │   │   ├── StudentProfile.cs
│       │   │   └── ProgressionManager.cs# PlayerPrefs cache + FastAPI REST sync
│       │   ├── Hardware/                # Hardware-in-the-Loop Interface
│       │   │   ├── IHardwareBridge.cs
│       │   │   └── WebHardwareBridge.cs # WebSerial / UART / FPGA GPIO bridge
│       │   ├── Interaction/             # XR & Desktop Input Layer
│       │   │   ├── IInteractableLogicElement.cs # Decouples visuals from circuit truth
│       │   │   ├── XRInteractionBridge.cs       # Ray/direct interactor tool manager
│       │   │   ├── XRHandsAdapter.cs            # Quest 3 pinch & poke gestures
│       │   │   └── DesktopSimulatorController.cs# WASD + Mouse look + Hotkey dev controls
│       │   ├── Diagnostics/             # Structured Logging & Exceptions
│       │   │   ├── LogicLogger.cs
│       │   │   └── CircuitException.cs
│       │   ├── Debugging/               # Fault Isolation Laboratory
│       │   │   ├── FaultInjector.cs     # Stuck-at-0, Stuck-at-1, Open-Circuit
│       │   │   └── LogicAnalyzerProbe.cs# Multi-channel timing diagrams
│       │   ├── Assessment/              # Auto-grading Engine
│       │   │   ├── TruthTableVerifier.cs# 2^N vector evaluation
│       │   │   └── TestbenchRunner.cs
│       │   └── Config/
│       │       └── LogicXRConfig.cs     # ScriptableObject project settings
│       └── Tests/
│           ├── LogicXR.Tests.asmdef     # Editor Test Assembly
│           ├── Editor/
│           │   ├── CircuitModelTests.cs
│           │   └── SerializationTests.cs
│           └── Runtime/
│               ├── NodeRegistrationTests.cs
│               └── EventCommunicationTests.cs
```

---

## 2. Core Architectural Principle

> **Strict Truth Separation**: The visual 3D representation in XR (meshes, wire curves, socket transforms) **must never become the source of truth** for circuit evaluation. All digital calculations occur exclusively inside `CircuitModel.cs`. Visual components subscribe to `CircuitEvents` to reflect state changes.

---

## 3. Unity Editor Setup Instructions

To open and run this project in **Unity 6 (6000.0.x or newer)**:

1. **Install Prerequisites**:
   - Unity Hub & Unity 6 LTS
   - Android Build Support (OpenXR / Meta Quest runtime)
   - Meta XR All-in-One SDK or OpenXR Plugin

2. **Project Settings Configuration**:
   - Navigate to `Edit > Project Settings > XR Plug-in Management`.
   - Check **OpenXR** under both **PC Standalone** and **Android** tabs.
   - In OpenXR feature groups, enable **Meta Quest Support**, **Hand Tracking Subsystem**, and **Palm Pose**.
   - Set Render Mode to **Multiview** (Quest 3 native eye rendering).

3. **Input System**:
   - Navigate to `Edit > Project Settings > Player > Other Settings`.
   - Ensure **Active Input Handling** is set to **Both** or **Input System Package (New)**.

---

## 4. Laboratory Scene Setup Specifications

### 1. `MainMenu`
- **Purpose**: Student authentication, course syllabus, Quest 3 / Desktop mode selection.
- **Hierarchy**:
  - `[XR_Setup]` (XR Origin or Main Camera)
  - `[Managers]` (CircuitManager, SceneNavigator, LabModuleManager, ProgressionManager)
  - `[UI_Canvas]` (Curriculum module cards, student profile display, device diagnostic panel)

### 2. `XRWorkbench`
- **Purpose**: Physical workbench spatial immersion with breadboard, component bins, and DC power supply.
- **Hierarchy**:
  - `Workbench_Table` (Static mesh with shadow receiver)
  - `Solderless_Breadboard` (Interactive socket grid)
  - `Component_Tray` (Draggable DIP ICs, wire spools)
  - `DCPowerSupply_Console` (+5V VCC, GND terminals)

### 3. `CircuitLaboratory`
- **Purpose**: Primary sandbox for combinational & sequential schematic wiring.
- **Hierarchy**:
  - `CircuitManager`
  - `XRInteractionBridge` (Active tools: Selector, WireTool, Eraser)
  - `VirtualBreadboard` (Dynamic pin socket matrix)
  - `ToolPalette_HUD` (Quick-spawn for AND, OR, NOT, NAND, NOR, XOR, D-FF)

### 4. `DebuggingLaboratory`
- **Purpose**: Handheld logic probe and multi-channel timing diagram oscilloscope.
- **Hierarchy**:
  - `LogicProbe_Tool` (Auditory pitch feedback: 880Hz for High, 220Hz for Low, silent for High-Z)
  - `LogicAnalyzer_Display` (Oscilloscope CRT screen showing CH1-CH4 waveform traces)
  - `FaultInjector_Console` (Allows instructor to simulate stuck-at faults)

### 5. `HardwareLaboratory`
- **Purpose**: Hardware-in-the-loop bridge syncing with physical FPGA (Spartan-7) or Arduino.
- **Hierarchy**:
  - `WebHardwareBridge`
  - `FPGA_Board_Model` (8 slide switches, 8 LEDs, 4 pushbuttons mirrored to physical board)
  - `Serial_Status_HUD` (Baud rate indicator, packet throughput meter)

### 6. `AssessmentLaboratory`
- **Purpose**: Formal testbench auto-grader for homework and exams.
- **Hierarchy**:
  - `TestbenchRunner`
  - `TruthTable_Scoreboard` (Displays 2^N vector results, pass/fail status, and percentage)
  - `SubmissionSync_Agent` (Transmits grade to Python FastAPI backend & SQLite DB)

---

## 5. Desktop Simulation Mode Controls

When running in the Unity Editor or desktop build without a VR headset:
- **Move**: `W`, `A`, `S`, `D` (Standard flycam)
- **Ascend/Descend**: `E` / `Q`
- **Look Around**: Hold **Right Mouse Button** and move mouse
- **Interact / Wire**: **Left Mouse Button** click on pins or components
- **Spawn Gate Hotkeys**:
  - `1`: AND Gate
  - `2`: OR Gate
  - `3`: NOT Gate
  - `4`: NAND Gate
  - `5`: NOR Gate
  - `6`: XOR Gate
  - `7`: Toggle Switch Input
  - `8`: LED Probe Output
  - `9`: Clock Generator Input
- **Simulation Control**:
  - `Space`: Step simulation 1 tick
  - `P`: Pause / Resume continuous simulation
  - `R`: Reset circuit model

---

## 6. Running the Python Backend & Unit Tests

The backend provides automated testbench grading, student profiles, and SQLite persistence.

```bash
# Seed SQLite database:
python3 backend/db_seed.py

# Run backend unit tests:
PYTHONPATH=backend python3 backend/test_backend.py
```
