using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Networking;
using LogicXR.Diagnostics;

namespace LogicXR.Progression
{
    /// <summary>
    /// Manages student credentials, offline progression cache, and synchronization
    /// with the Python FastAPI backend and SQLite database.
    /// </summary>
    public class ProgressionManager : MonoBehaviour
    {
        private static ProgressionManager s_Instance;
        public static ProgressionManager Instance => s_Instance;

        [Header("Backend Service")]
        [SerializeField] private string m_BackendUrl = "http://localhost:8000";

        [Header("Active Session")]
        [SerializeField] private StudentProfile m_ActiveStudent;

        public StudentProfile ActiveStudent => m_ActiveStudent;
        public string BackendUrl { get => m_BackendUrl; set => m_BackendUrl = value; }

        public event Action<StudentProfile> OnProfileLoaded;
        public event Action<string, float> OnLabScoreUpdated;

        private void Awake()
        {
            if (s_Instance != null && s_Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            s_Instance = this;
            DontDestroyOnLoad(gameObject);

            LoadCachedProfile();
        }

        private void LoadCachedProfile()
        {
            string cachedJson = PlayerPrefs.GetString("LOGICXR_STUDENT_PROFILE", null);
            if (!string.IsNullOrEmpty(cachedJson))
            {
                try
                {
                    m_ActiveStudent = JsonUtility.FromJson<StudentProfile>(cachedJson);
                }
                catch (Exception)
                {
                    m_ActiveStudent = CreateDefaultStudent();
                }
            }
            else
            {
                m_ActiveStudent = CreateDefaultStudent();
            }

            OnProfileLoaded?.Invoke(m_ActiveStudent);
            LogicLogger.Log(LogCategory.Progression, $"Student profile initialized for: {m_ActiveStudent.fullName} ({m_ActiveStudent.studentId})");
        }

        private StudentProfile CreateDefaultStudent()
        {
            return new StudentProfile
            {
                studentId = "std_001",
                fullName = "Alex Rivera",
                email = "arivera@logicxr.edu",
                universityCourse = "ECE-210: Digital Logic Design",
                labRecords = new List<LabScoreRecord>
                {
                    new LabScoreRecord { labId = "LAB_01_HALF_ADDER", status = "completed", score = 95f, attempts = 1 },
                    new LabScoreRecord { labId = "LAB_02_FULL_ADDER", status = "in_progress", score = 82.5f, attempts = 2 },
                    new LabScoreRecord { labId = "LAB_03_MUX_2TO1", status = "not_started", score = 0f, attempts = 0 },
                    new LabScoreRecord { labId = "LAB_04_D_FLIP_FLOP", status = "not_started", score = 0f, attempts = 0 },
                    new LabScoreRecord { labId = "LAB_05_FAULT_ISOLATION", status = "not_started", score = 0f, attempts = 0 },
                    new LabScoreRecord { labId = "LAB_06_HARDWARE_BRIDGE", status = "not_started", score = 0f, attempts = 0 },
                }
            };
        }

        public void RecordLabScore(string labId, float score, string feedback = "")
        {
            var record = m_ActiveStudent.labRecords.Find(r => r.labId == labId);
            if (record == null)
            {
                record = new LabScoreRecord { labId = labId };
                m_ActiveStudent.labRecords.Add(record);
            }

            record.attempts++;
            record.score = score;
            record.status = score >= 80f ? "completed" : "in_progress";
            record.lastAttemptTimestamp = DateTime.UtcNow.ToString("o");
            record.feedback = feedback;

            // Save to local cache
            string json = JsonUtility.ToJson(m_ActiveStudent);
            PlayerPrefs.SetString("LOGICXR_STUDENT_PROFILE", json);
            PlayerPrefs.Save();

            OnLabScoreUpdated?.Invoke(labId, score);
            LogicLogger.Log(LogCategory.Progression, $"Lab '{labId}' score recorded: {score:F1}%");

            // Sync with backend asynchronously
            StartCoroutine(SyncProgressionToBackend(labId, record));
        }

        private IEnumerator SyncProgressionToBackend(string labId, LabScoreRecord record)
        {
            string url = $"{m_BackendUrl}/api/students/{m_ActiveStudent.studentId}/progression";
            string bodyJson = JsonUtility.ToJson(record);

            using (UnityWebRequest req = UnityWebRequest.Put(url, bodyJson))
            {
                req.SetRequestHeader("Content-Type", "application/json");
                yield return req.SendWebRequest();

                if (req.result == UnityWebRequest.Result.Success)
                {
                    LogicLogger.Log(LogCategory.Progression, "Successfully synced lab progress with FastAPI backend.");
                }
                else
                {
                    LogicLogger.LogWarning(LogCategory.Progression, $"Backend sync queued offline: {req.error}");
                }
            }
        }
    }
}
