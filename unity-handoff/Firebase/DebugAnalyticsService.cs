using System.Collections.Generic;
using System.Text;
using UnityEngine;

namespace Revoxel.Analytics
{
    /// <summary>Editor / fallback when Firebase is unavailable.</summary>
    public sealed class DebugAnalyticsService : IAnalytics
    {
        public void Track(string eventName, Dictionary<string, object> parameters = null)
        {
            var sb = new StringBuilder("[analytics] ").Append(eventName);
            if (parameters != null)
            {
                foreach (var kv in parameters)
                    sb.Append(' ').Append(kv.Key).Append('=').Append(kv.Value);
            }
            Debug.Log(sb.ToString());
        }

        public void SetUserProperty(string name, string value)
        {
            Debug.Log($"[analytics] user_prop {name}={value}");
        }

        public void SetUserId(string userId)
        {
            Debug.Log($"[analytics] user_id={userId}");
        }

        public void SetCollectionEnabled(bool enabled)
        {
            Debug.Log($"[analytics] collection_enabled={enabled}");
        }
    }
}
