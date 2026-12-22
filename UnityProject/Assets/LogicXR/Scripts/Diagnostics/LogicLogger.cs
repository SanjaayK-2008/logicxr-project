using System;
using UnityEngine;

namespace LogicXR.Diagnostics
{
    public enum LogCategory
    {
        Circuit,
        Interaction,
        Navigation,
        Progression,
        Hardware,
        Assessment,
        Serialization
    }

    /// <summary>
    /// Structured logging and telemetry pipeline for LogicXR.
    /// Provides categorized formatting, runtime in-headset console forwarding, and error traps.
    /// </summary>
    public static class LogicLogger
    {
        public static bool EnableDebugLogs = true;

        public static event Action<LogCategory, string, LogType> OnLogEntry;

        public static void Log(LogCategory category, string message)
        {
            if (!EnableDebugLogs) return;
            string formatted = $"[LOGICXR::{category}] {message}";
            Debug.Log(formatted);
            OnLogEntry?.Invoke(category, message, LogType.Log);
        }

        public static void LogWarning(LogCategory category, string message)
        {
            string formatted = $"[LOGICXR::{category}::WARN] {message}";
            Debug.LogWarning(formatted);
            OnLogEntry?.Invoke(category, message, LogType.Warning);
        }

        public static void LogError(LogCategory category, string message)
        {
            string formatted = $"[LOGICXR::{category}::ERROR] {message}";
            Debug.LogError(formatted);
            OnLogEntry?.Invoke(category, message, LogType.Error);
        }
    }
}
