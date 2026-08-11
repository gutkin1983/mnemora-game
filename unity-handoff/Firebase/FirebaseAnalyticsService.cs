using System.Collections.Generic;
using UnityEngine;

#if FIREBASE_ANALYTICS
using Firebase.Analytics;
#endif

namespace Revoxel.Analytics
{
    /// <summary>
    /// Production Firebase Analytics sink.
    /// Define scripting symbol FIREBASE_ANALYTICS after importing Firebase SDK
    /// (AnalyticsBootstrap can also work via reflection-free direct calls when symbol set).
    /// </summary>
    public sealed class FirebaseAnalyticsService : IAnalytics
    {
        public void Track(string eventName, Dictionary<string, object> parameters = null)
        {
#if FIREBASE_ANALYTICS
            if (parameters == null || parameters.Count == 0)
            {
                FirebaseAnalytics.LogEvent(eventName);
                return;
            }

            var list = new List<Parameter>(parameters.Count + 2);
            foreach (var kv in parameters)
            {
                if (kv.Value == null) continue;
                var key = kv.Key.Length > 40 ? kv.Key.Substring(0, 40) : kv.Key;
                switch (kv.Value)
                {
                    case int i:
                        list.Add(new Parameter(key, i));
                        break;
                    case long l:
                        list.Add(new Parameter(key, l));
                        break;
                    case float f:
                        list.Add(new Parameter(key, f));
                        break;
                    case double d:
                        list.Add(new Parameter(key, d));
                        break;
                    case bool b:
                        list.Add(new Parameter(key, b ? 1L : 0L));
                        break;
                    default:
                        var s = kv.Value.ToString();
                        if (s.Length > 100) s = s.Substring(0, 100);
                        list.Add(new Parameter(key, s));
                        break;
                }
            }
            FirebaseAnalytics.LogEvent(eventName, list.ToArray());
#else
            Debug.LogWarning("[analytics] FIREBASE_ANALYTICS symbol not set — event dropped: " + eventName);
#endif
        }

        public void SetUserProperty(string name, string value)
        {
#if FIREBASE_ANALYTICS
            FirebaseAnalytics.SetUserProperty(name, value);
#endif
        }

        public void SetUserId(string userId)
        {
#if FIREBASE_ANALYTICS
            FirebaseAnalytics.SetUserId(userId);
#endif
        }

        public void SetCollectionEnabled(bool enabled)
        {
#if FIREBASE_ANALYTICS
            FirebaseAnalytics.SetAnalyticsCollectionEnabled(enabled);
#endif
        }
    }
}
