using System;
using UnityEngine;
using LogicXR.Diagnostics;

namespace LogicXR.Interaction
{
    public enum HandGesture
    {
        None,
        IndexPinch,
        FingerPoke,
        PalmUpMenu,
        GrabFist
    }

    /// <summary>
    /// XR Hands adapter for Meta Quest 3 and Quest 3S.
    /// Maps hand skeletal gestures to circuit wiring, switch toggling, and workbench interactions.
    /// </summary>
    public class XRHandsAdapter : MonoBehaviour
    {
        [Header("Hand Tracking Settings")]
        [SerializeField] private bool m_EnableHandTracking = true;
        [SerializeField] private float m_PinchThreshold = 0.8f;
        [SerializeField] private float m_PokeDistanceThreshold = 0.02f;

        private HandGesture m_LeftHandGesture = HandGesture.None;
        private HandGesture m_RightHandGesture = HandGesture.None;

        public bool EnableHandTracking { get => m_EnableHandTracking; set => m_EnableHandTracking = value; }
        public HandGesture LeftHandGesture => m_LeftHandGesture;
        public HandGesture RightHandGesture => m_RightHandGesture;

        public event Action<HandGesture> OnGestureDetected;

        private void Start()
        {
            LogicLogger.Log(LogCategory.Interaction, "XR Hands Adapter initialized. Meta Quest 3 hand tracking gestures ready.");
        }

        public void ProcessHandPose(bool isLeftHand, float pinchStrength, bool isPoking, bool isPalmUp)
        {
            if (!m_EnableHandTracking) return;

            HandGesture gesture = HandGesture.None;

            if (pinchStrength >= m_PinchThreshold)
            {
                gesture = HandGesture.IndexPinch;
            }
            else if (isPoking)
            {
                gesture = HandGesture.FingerPoke;
            }
            else if (isPalmUp)
            {
                gesture = HandGesture.PalmUpMenu;
            }

            if (isLeftHand && gesture != m_LeftHandGesture)
            {
                m_LeftHandGesture = gesture;
                OnGestureDetected?.Invoke(gesture);
            }
            else if (!isLeftHand && gesture != m_RightHandGesture)
            {
                m_RightHandGesture = gesture;
                OnGestureDetected?.Invoke(gesture);
            }
        }
    }
}
