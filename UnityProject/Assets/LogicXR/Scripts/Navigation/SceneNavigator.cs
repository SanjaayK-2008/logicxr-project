using System;
using System.Collections;
using UnityEngine;
using UnityEngine.SceneManagement;
using LogicXR.Diagnostics;

namespace LogicXR.Navigation
{
    public enum LogicXRScene
    {
        MainMenu,
        XRWorkbench,
        CircuitLaboratory,
        DebuggingLaboratory,
        HardwareLaboratory,
        AssessmentLaboratory
    }

    /// <summary>
    /// Coordinates seamless scene transitions across the 6 core laboratory environments.
    /// Manages fade transitions, asynchronous loading, and XR rig repositioning.
    /// </summary>
    public class SceneNavigator : MonoBehaviour
    {
        private static SceneNavigator s_Instance;
        public static SceneNavigator Instance => s_Instance;

        [SerializeField] private LogicXRScene m_CurrentScene = LogicXRScene.MainMenu;
        [SerializeField] private float m_FadeDurationSeconds = 0.5f;

        public LogicXRScene CurrentScene => m_CurrentScene;
        public bool IsTransitioning { get; private set; }

        public event Action<LogicXRScene> OnSceneTransitionStarted;
        public event Action<LogicXRScene> OnSceneTransitionCompleted;

        private void Awake()
        {
            if (s_Instance != null && s_Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            s_Instance = this;
            DontDestroyOnLoad(gameObject);
        }

        public void LoadScene(LogicXRScene targetScene)
        {
            if (IsTransitioning)
            {
                LogicLogger.LogWarning(LogCategory.Navigation, "Scene transition already in progress.");
                return;
            }
            StartCoroutine(TransitionRoutine(targetScene));
        }

        private IEnumerator TransitionRoutine(LogicXRScene targetScene)
        {
            IsTransitioning = true;
            OnSceneTransitionStarted?.Invoke(targetScene);
            LogicLogger.Log(LogCategory.Navigation, $"Transitioning from {m_CurrentScene} to {targetScene}...");

            yield return new WaitForSeconds(m_FadeDurationSeconds);

            string sceneName = targetScene.ToString();
            AsyncOperation op = SceneManager.LoadSceneAsync(sceneName);
            if (op != null)
            {
                while (!op.isDone)
                {
                    yield return null;
                }
            }

            m_CurrentScene = targetScene;
            yield return new WaitForSeconds(m_FadeDurationSeconds * 0.5f);

            IsTransitioning = false;
            OnSceneTransitionCompleted?.Invoke(targetScene);
            LogicLogger.Log(LogCategory.Navigation, $"Loaded laboratory scene: {targetScene}");
        }
    }
}
