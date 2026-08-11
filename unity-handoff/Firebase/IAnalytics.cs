using System.Collections.Generic;

namespace Revoxel.Analytics
{
    public interface IAnalytics
    {
        void Track(string eventName, Dictionary<string, object> parameters = null);
        void SetUserProperty(string name, string value);
        void SetUserId(string userId);
        void SetCollectionEnabled(bool enabled);
    }
}
