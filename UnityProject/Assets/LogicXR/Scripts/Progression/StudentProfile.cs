using System;
using System.Collections.Generic;
using UnityEngine;

namespace LogicXR.Progression
{
    [Serializable]
    public class LabScoreRecord
    {
        public string labId;
        public string status; // "not_started", "in_progress", "completed", "graded"
        public float score;
        public float maxScore = 100f;
        public int attempts;
        public string lastAttemptTimestamp;
        public string feedback;
    }

    [Serializable]
    public class StudentProfile
    {
        public string studentId;
        public string fullName;
        public string email;
        public string universityCourse;
        public List<LabScoreRecord> labRecords = new List<LabScoreRecord>();

        public float CalculateOverallGpaPercent()
        {
            if (labRecords.Count == 0) return 0f;
            float total = 0f;
            foreach (var r in labRecords) total += r.score;
            return total / labRecords.Count;
        }
    }
}
