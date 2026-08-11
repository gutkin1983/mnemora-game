// REVOXEL NEON — keep in sync with src/lib/analytics/events.ts
namespace Revoxel.Analytics
{
    public static class AnalyticsEvents
    {
        public const string AppOpen = "app_open";
        public const string ScreenView = "screen_view";
        public const string LangChange = "lang_change";

        public const string RunStart = "run_start";
        public const string AbilityPick = "ability_pick";
        public const string StageEnter = "stage_enter";
        public const string StageClear = "stage_clear";
        public const string BossIntro = "boss_intro";
        public const string BossKill = "boss_kill";
        public const string LevelUp = "level_up";
        public const string TreasureOpen = "treasure_open";
        public const string PlayerDeath = "player_death";
        public const string Revive = "revive";
        public const string RunEnd = "run_end";

        public const string HangarUpgrade = "hangar_upgrade";
        public const string SkinUnlock = "skin_unlock";
        public const string DailyClaim = "daily_claim";
        public const string AdImpression = "ad_impression";
        public const string AdReward = "ad_reward";
        public const string IapClick = "iap_click";
    }
}
