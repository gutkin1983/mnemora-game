using System.Collections.Generic;

namespace Revoxel.Analytics
{
    /// <summary>
    /// Typed helpers — mirror web src/lib/analytics/index.ts
    /// Call from GameFlow / Hangar / UI only (not from hot combat loops every frame).
    /// </summary>
    public static class GameAnalytics
    {
        public static IAnalytics Sink { get; set; }

        static void Emit(string name, Dictionary<string, object> p = null)
        {
            Sink?.Track(name, p);
        }

        public static void AppOpen(string locale, string build)
        {
            Emit(AnalyticsEvents.AppOpen, new Dictionary<string, object>
            {
                { "locale", locale },
                { "build", build },
                { "platform", "unity" },
                { "app", "revoxel_neon" },
            });
        }

        public static void Screen(string screenName, string locale = null)
        {
            var p = new Dictionary<string, object>
            {
                { "screen_name", screenName },
                { "firebase_screen", screenName },
            };
            if (!string.IsNullOrEmpty(locale)) p["locale"] = locale;
            Emit(AnalyticsEvents.ScreenView, p);
        }

        public static void LangChange(string locale)
        {
            Emit(AnalyticsEvents.LangChange, new Dictionary<string, object> { { "locale", locale } });
        }

        public static void RunStart(int metaPower, string skin, int totalRuns, int bestStage)
        {
            Emit(AnalyticsEvents.RunStart, new Dictionary<string, object>
            {
                { "meta_power", metaPower },
                { "skin", skin },
                { "total_runs", totalRuns },
                { "best_stage", bestStage },
            });
        }

        public static void AbilityPick(string id, string rarity, int stage, int level, string phase, int stacks)
        {
            Emit(AnalyticsEvents.AbilityPick, new Dictionary<string, object>
            {
                { "ability_id", id },
                { "rarity", rarity },
                { "stage", stage },
                { "level", level },
                { "phase", phase },
                { "stacks", stacks },
            });
        }

        public static void StageEnter(int stage, int chapter, bool treasure, bool boss)
        {
            Emit(AnalyticsEvents.StageEnter, new Dictionary<string, object>
            {
                { "stage", stage },
                { "chapter", chapter },
                { "treasure", treasure ? 1 : 0 },
                { "boss", boss ? 1 : 0 },
            });
        }

        public static void StageClear(int stage, float hpPct, int kills, int coins, bool bossStage)
        {
            Emit(AnalyticsEvents.StageClear, new Dictionary<string, object>
            {
                { "stage", stage },
                { "hp_pct", (int)(hpPct * 100f) },
                { "kills", kills },
                { "coins", coins },
                { "boss_stage", bossStage ? 1 : 0 },
            });
        }

        public static void BossIntro(int stage) =>
            Emit(AnalyticsEvents.BossIntro, new Dictionary<string, object> { { "stage", stage } });

        public static void BossKill(int stage, int kills, int level)
        {
            Emit(AnalyticsEvents.BossKill, new Dictionary<string, object>
            {
                { "stage", stage },
                { "kills", kills },
                { "level", level },
            });
        }

        public static void LevelUp(int level, int stage)
        {
            Emit(AnalyticsEvents.LevelUp, new Dictionary<string, object>
            {
                { "level", level },
                { "stage", stage },
            });
        }

        public static void TreasureOpen(int stage) =>
            Emit(AnalyticsEvents.TreasureOpen, new Dictionary<string, object> { { "stage", stage } });

        public static void PlayerDeath(int stage, int level, int kills, string buildHash, bool canRevive)
        {
            Emit(AnalyticsEvents.PlayerDeath, new Dictionary<string, object>
            {
                { "stage", stage },
                { "level", level },
                { "kills", kills },
                { "build_hash", Trunc(buildHash, 40) },
                { "can_revive", canRevive ? 1 : 0 },
            });
        }

        public static void Revive(bool free, int stage, string source)
        {
            Emit(AnalyticsEvents.Revive, new Dictionary<string, object>
            {
                { "free", free ? 1 : 0 },
                { "stage", stage },
                { "source", source },
            });
        }

        public static void RunEnd(int stage, int coins, string grade, int kills, int maxCombo, int level, int banked)
        {
            Emit(AnalyticsEvents.RunEnd, new Dictionary<string, object>
            {
                { "stage", stage },
                { "coins", coins },
                { "grade", grade },
                { "kills", kills },
                { "max_combo", maxCombo },
                { "level", level },
                { "banked", banked },
            });
        }

        public static void HangarUpgrade(string key, int rank, int cost, int bankLeft)
        {
            Emit(AnalyticsEvents.HangarUpgrade, new Dictionary<string, object>
            {
                { "upgrade_key", key },
                { "rank", rank },
                { "cost", cost },
                { "bank_left", bankLeft },
            });
        }

        public static void SkinUnlock(string id, int cost)
        {
            Emit(AnalyticsEvents.SkinUnlock, new Dictionary<string, object>
            {
                { "skin_id", id },
                { "cost", cost },
            });
        }

        public static void DailyClaim(int reward, int streak)
        {
            Emit(AnalyticsEvents.DailyClaim, new Dictionary<string, object>
            {
                { "reward", reward },
                { "streak", streak },
            });
        }

        public static void Ad(string placement, bool reward, int stage = 0)
        {
            Emit(reward ? AnalyticsEvents.AdReward : AnalyticsEvents.AdImpression,
                new Dictionary<string, object>
                {
                    { "placement", placement },
                    { "stage", stage },
                });
        }

        public static void IapClick(string productId)
        {
            Emit(AnalyticsEvents.IapClick, new Dictionary<string, object>
            {
                { "product_id", productId },
            });
        }

        static string Trunc(string s, int n)
        {
            if (string.IsNullOrEmpty(s)) return "";
            return s.Length <= n ? s : s.Substring(0, n);
        }
    }
}
