using System;
using UnityEngine;
using LogicXR.Core;
using LogicXR.Diagnostics;

namespace LogicXR.Interaction
{
    /// <summary>
    /// Complete desktop simulator controller for developing and testing LogicXR
    /// without requiring a physical Meta Quest 3 VR headset.
    /// Provides WASD navigation, mouse orbit look, raycast wiring, and rapid hotkeys.
    /// </summary>
    public class DesktopSimulatorController : MonoBehaviour
    {
        [Header("Movement & Look")]
        [SerializeField] private float m_MoveSpeed = 2.5f;
        [SerializeField] private float m_LookSensitivity = 2.0f;
        [SerializeField] private bool m_EnableDesktopControls = true;

        [Header("Raycast Interaction")]
        [SerializeField] private Camera m_SimulatorCamera;
        [SerializeField] private LayerMask m_InteractionLayers;

        private float m_Pitch = 0f;
        private float m_Yaw = 0f;
        private LogicPin m_ActiveWiringSource;

        private void Start()
        {
            if (m_SimulatorCamera == null)
            {
                m_SimulatorCamera = Camera.main;
            }
            LogicLogger.Log(LogCategory.Interaction, "Desktop Simulator Controller initialized. Use WASD + Mouse, Keys 1-9 to spawn gates, Space to step.");
        }

        private void Update()
        {
            if (!m_EnableDesktopControls) return;

            HandleMovement();
            HandleLook();
            HandleHotkeys();
            HandleRaycastClick();
        }

        private void HandleMovement()
        {
            float horizontal = Input.GetAxis("Horizontal"); // A/D
            float vertical = Input.GetAxis("Vertical");     // W/S
            float elevation = 0f;

            if (Input.GetKey(KeyCode.E)) elevation += 1f;
            if (Input.GetKey(KeyCode.Q)) elevation -= 1f;

            Vector3 moveDir = (transform.forward * vertical + transform.right * horizontal + Vector3.up * elevation).normalized;
            transform.position += moveDir * (m_MoveSpeed * Time.deltaTime);
        }

        private void HandleLook()
        {
            if (Input.GetMouseButton(1)) // Hold Right-click to rotate camera
            {
                Cursor.lockState = CursorLockMode.Locked;
                float mouseX = Input.GetAxis("Mouse X") * m_LookSensitivity;
                float mouseY = Input.GetAxis("Mouse Y") * m_LookSensitivity;

                m_Yaw += mouseX;
                m_Pitch = Mathf.Clamp(m_Pitch - mouseY, -80f, 80f);
                transform.rotation = Quaternion.Euler(m_Pitch, m_Yaw, 0f);
            }
            else
            {
                Cursor.lockState = CursorLockMode.None;
            }
        }

        private void HandleHotkeys()
        {
            Vector3 spawnPos = transform.position + transform.forward * 1.0f;

            if (Input.GetKeyDown(KeyCode.Alpha1)) CircuitManager.Instance.SpawnGate(GateType.AND, spawnPos);
            if (Input.GetKeyDown(KeyCode.Alpha2)) CircuitManager.Instance.SpawnGate(GateType.OR, spawnPos);
            if (Input.GetKeyDown(KeyCode.Alpha3)) CircuitManager.Instance.SpawnGate(GateType.NOT, spawnPos);
            if (Input.GetKeyDown(KeyCode.Alpha4)) CircuitManager.Instance.SpawnGate(GateType.NAND, spawnPos);
            if (Input.GetKeyDown(KeyCode.Alpha5)) CircuitManager.Instance.SpawnGate(GateType.NOR, spawnPos);
            if (Input.GetKeyDown(KeyCode.Alpha6)) CircuitManager.Instance.SpawnGate(GateType.XOR, spawnPos);
            if (Input.GetKeyDown(KeyCode.Alpha7)) CircuitManager.Instance.SpawnInputNode(InputNodeType.ToggleSwitch, spawnPos);
            if (Input.GetKeyDown(KeyCode.Alpha8)) CircuitManager.Instance.SpawnOutputNode(OutputNodeType.LEDProbe, spawnPos);
            if (Input.GetKeyDown(KeyCode.Alpha9)) CircuitManager.Instance.SpawnInputNode(InputNodeType.ClockGenerator, spawnPos);

            if (Input.GetKeyDown(KeyCode.Space))
            {
                CircuitManager.Instance.StepSimulation();
            }

            if (Input.GetKeyDown(KeyCode.P))
            {
                var newMode = CircuitManager.Instance.Mode == SimulationMode.Continuous
                    ? SimulationMode.Paused
                    : SimulationMode.Continuous;
                CircuitManager.Instance.SetSimulationMode(newMode);
            }

            if (Input.GetKeyDown(KeyCode.R))
            {
                CircuitManager.Instance.ResetCircuit();
            }
        }

        private void HandleRaycastClick()
        {
            if (Input.GetMouseButtonDown(0) && m_SimulatorCamera != null)
            {
                Ray ray = m_SimulatorCamera.ScreenPointToRay(Input.mousePosition);
                if (Physics.Raycast(ray, out RaycastHit hit, 20f, m_InteractionLayers))
                {
                    // Check if clicked an interactable element
                    var element = hit.collider.GetComponent<IInteractableLogicElement>();
                    if (element != null)
                    {
                        element.OnXRSelectTriggered();
                    }
                }
            }
        }
    }
}
