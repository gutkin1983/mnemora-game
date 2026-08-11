using System;
using System.Threading.Tasks;
using UnityEngine;

#if FIREBASE_ANALYTICS
using Firebase;
using Firebase.Analytics;
using Firebase.Extensions;
#endif

namespace Revoxel.Analytics
{
    /// <summary>
    /// Put on Boot scene. Initializes Firebase and wires GameAnalytics.Sink.
    /// After importing Firebase SDK, add Scripting Define Symbol: FIREBASE_ANALYTICS
    /// (Player Settings → Other Settings → Scripting Define Symbols) for each platform.
    /// </summary>
    public sealed class AnalyticsBootstrap : MonoBehaviour
    {
        public static AnalyticsBootstrap Instance { get; private set; }
        public static bool IsReady { get; private set; }

        [SerializeField] bool enableCrashlytics = true;
        [SerializeField] bool logAppOpen = true;
        [SerializeField] string defaultLocale = "zh";

        IAnalytics _sink;

        void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
            DontDestroyOnLoad(gameObject);
            _ = InitAsync();
        }

        async Task InitAsync()
        {
#if UNITY_EDITOR
            // Prefer debug logs in Editor (Firebase often limited / noisy)
            _sink = new DebugAnalyticsService();
            GameAnalytics.Sink = _sink;
            IsReady = true;
            if (logAppOpen)
                GameAnalytics.AppOpen(defaultLocale, Application.version);
            Debug.Log("[analytics] Editor mode → DebugAnalyticsService");
            return;
#else
            await InitFirebaseAsync();
#endif
        }

        async Task InitFirebaseAsync()
        {
#if FIREBASE_ANALYTICS
            try
            {
                var status = await FirebaseApp.CheckAndFixDependenciesAsync();
                if (status != DependencyStatus.Available)
                {
                    Debug.LogError("[analytics] Firebase dependencies not available: " + status);
                    _sink = new DebugAnalyticsService();
                    GameAnalytics.Sink = _sink;
                    IsReady = true;
                    return;
                }

                FirebaseAnalytics.SetAnalyticsCollectionEnabled(true);
                FirebaseAnalytics.SetUserProperty("client", "unity");
                FirebaseAnalytics.SetUserProperty("game", "revoxel_neon");

                _sink = new FirebaseAnalyticsService();
                GameAnalytics.Sink = _sink;
                IsReady = true;

                if (logAppOpen)
                {
                    GameAnalytics.AppOpen(
                        string.IsNullOrEmpty(defaultLocale) ? Application.systemLanguage.ToString() : defaultLocale,
                        Application.version);
                }

                Debug.Log("[analytics] Firebase ready");

                if (enableCrashlytics)
                    TryEnableCrashlytics();
            }
            catch (Exception e)
            {
                Debug.LogError("[analytics] Firebase init failed: " + e);
                _sink = new DebugAnalyticsService();
                GameAnalytics.Sink = _sink;
                IsReady = true;
            }
#else
            await Task.Yield();
            _sink = new DebugAnalyticsService();
            GameAnalytics.Sink = _sink;
            IsReady = true;
            if (logAppOpen)
                GameAnalytics.AppOpen(defaultLocale, Application.version);
            Debug.LogWarning("[analytics] FIREBASE_ANALYTICS not defined — using DebugAnalyticsService. Import SDK and add define symbol.");
#endif
        }

        void TryEnableCrashlytics()
        {
#if FIREBASE_CRASHLYTICS
            Firebase.Crashlytics.Crashlytics.IsCrashlyticsCollectionEnabled = true;
            Debug.Log("[analytics] Crashlytics enabled");
#else
            if (enableCrashlytics)
                Debug.Log("[analytics] Crashlytics package not imported / FIREBASE_CRASHLYTICS not set");
#endif
        }

        /// <summary>Call after UMP / ATT consent if you gate collection in EEА.</summary>
        public void SetCollectionEnabled(bool enabled)
        {
            _sink?.SetCollectionEnabled(enabled);
        }
    }
}
