using System;
using System.Collections.Generic;

namespace LogicXR.Events
{
    /// <summary>
    /// High-performance, decoupled, type-safe Pub/Sub Event Broker.
    /// Used by XR interactors, breadboard views, audio synthesis, and logging systems.
    /// </summary>
    public static class EventBus
    {
        private static readonly Dictionary<Type, List<Delegate>> s_Subscribers = new Dictionary<Type, List<Delegate>>();

        public static void Subscribe<T>(Action<T> handler) where T : ICircuitEvent
        {
            Type eventType = typeof(T);
            if (!s_Subscribers.TryGetValue(eventType, out var handlers))
            {
                handlers = new List<Delegate>();
                s_Subscribers[eventType] = handlers;
            }
            if (!handlers.Contains(handler))
            {
                handlers.Add(handler);
            }
        }

        public static void Unsubscribe<T>(Action<T> handler) where T : ICircuitEvent
        {
            Type eventType = typeof(T);
            if (s_Subscribers.TryGetValue(eventType, out var handlers))
            {
                handlers.Remove(handler);
            }
        }

        public static void Publish<T>(T eventArgs) where T : ICircuitEvent
        {
            Type eventType = typeof(T);
            if (s_Subscribers.TryGetValue(eventType, out var handlers))
            {
                for (int i = 0; i < handlers.Count; i++)
                {
                    if (handlers[i] is Action<T> action)
                    {
                        action.Invoke(eventArgs);
                    }
                }
            }
        }

        public static void Clear()
        {
            s_Subscribers.Clear();
        }
    }
}
