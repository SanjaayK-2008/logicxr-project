using System;
using System.Collections.Generic;
using UnityEngine;
using LogicXR.Core;
using LogicXR.Diagnostics;
using LogicXR.Serialization;

namespace LogicXR.Assessment
{
    [Serializable]
    public class InnovationMasteryScore
    {
        public int InnovationNumber;
        public string InnovationTitle;
        public float MasteryPercent; // 0.0 to 100.0%
        public int CompletedChallenges;
        public bool IsCertified;
    }

    [Serializable]
    public class StudentDigitalTwinRecord
    {
        public string StudentId;
        public string StudentName;
        public string CurrentCircuitJson;
        public float OverallCompetencyScore;
        public List<InnovationMasteryScore> InnovationScores = new List<InnovationMasteryScore>();
        public int TotalProbesUsed;
        public int TotalRepairsCompleted;
        public int TotalHardwareTestsPassed;
        public string LastUpdatedTimestamp;
    }

    /// <summary>
    /// Innovation 15: Comprehensive Digital Twin & Student Engineering Assessment Manager.
    /// Maintains persistent state for every student's experimental workbench,
    /// compiles ABET-accredited engineering portfolios, and feeds telemetry into the Instructor Dashboard.
    /// </summary>
    public class DigitalTwinManager : MonoBehaviour
    {
        private static DigitalTwinManager s_Instance;
        public static DigitalTwinManager Instance => s_Instance;

        [SerializeField] private StudentDigitalTwinRecord m_ActiveTwin;

        public StudentDigitalTwinRecord ActiveTwin => m_ActiveTwin;

        public event Action<StudentDigitalTwinRecord> OnDigitalTwinUpdated;

        private void Awake()
        {
            if (s_Instance != null && s_Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            s_Instance = this;
            InitializeTwin("std_001", "Alex Rivera");
        }

        public void InitializeTwin(string studentId, string name)
        {
            m_ActiveTwin = new StudentDigitalTwinRecord
            {
                StudentId = studentId,
                StudentName = name,
                LastUpdatedTimestamp = DateTime.UtcNow.ToString("o"),
                InnovationScores = new List<InnovationMasteryScore>()
            };

            string[] innovationTitles = {
                "Foundational Architecture",
                "3D Logic Gate Explorer",
                "Live Signal Propagation",
                "Circuit Construction Studio",
                "X-Ray Circuit Inspection",
                "Oscilloscope & Logic Analyzer",
                "Hidden Fault Hunter",
                "Time-Travel Signal Replay",
                "Propagation Delay & Timing",
                "Boolean Algebra & K-Maps",
                "Intelligent Fault Isolation",
                "Physical Circuit Repair",
                "Automated Verification Bench",
                "Real Hardware Integration",
                "Digital Twin Assessment"
            };

            for (int i = 1; i <= 15; i++)
            {
                m_ActiveTwin.InnovationScores.Add(new InnovationMasteryScore
                {
                    InnovationNumber = i,
                    InnovationTitle = innovationTitles[i - 1],
                    MasteryPercent = (i <= 2) ? 95f : (i <= 4 ? 85f : 0f),
                    CompletedChallenges = (i <= 2) ? 3 : (i <= 4 ? 2 : 0),
                    IsCertified = (i <= 2)
                });
            }

            RecalculateOverallScore();
            LogicLogger.Log(LogCategory.Progression, $"Digital Twin initialized for {name} ({studentId}) across 15 Innovations.");
        }

        public void UpdateInnovationProgress(int innovationNumber, float scoreIncrement)
        {
            var item = m_ActiveTwin.InnovationScores.Find(s => s.InnovationNumber == innovationNumber);
            if (item != null)
            {
                item.MasteryPercent = Mathf.Clamp(item.MasteryPercent + scoreIncrement, 0f, 100f);
                if (item.MasteryPercent >= 80f) item.IsCertified = true;
                item.CompletedChallenges++;
                RecalculateOverallScore();
            }
        }

        public void SnapshotActiveCircuit(CircuitModel model)
        {
            if (model == null) return;
            m_ActiveTwin.CurrentCircuitJson = CircuitJsonSerializer.SerializeToJson(model, "twin_circ", "Active Student Digital Twin");
            m_ActiveTwin.LastUpdatedTimestamp = DateTime.UtcNow.ToString("o");
            OnDigitalTwinUpdated?.Invoke(m_ActiveTwin);
        }

        private void RecalculateOverallScore()
        {
            if (m_ActiveTwin.InnovationScores.Count == 0) return;
            float sum = 0f;
            foreach (var s in m_ActiveTwin.InnovationScores) sum += s.MasteryPercent;
            m_ActiveTwin.OverallCompetencyScore = sum / m_ActiveTwin.InnovationScores.Count;
            m_ActiveTwin.LastUpdatedTimestamp = DateTime.UtcNow.ToString("o");
            OnDigitalTwinUpdated?.Invoke(m_ActiveTwin);
        }
    }
}
