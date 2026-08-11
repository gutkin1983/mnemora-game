using System;
using System.Collections.Generic;
using Newtonsoft.Json;
using UniRx;
using UnityEngine;

namespace Model
{
    [Serializable]
    public class DataGame
    {
        public string Id { get; set; }
        public int current_chapter = 1;
        public int last_open_chapter = 1;
        public List<IItem> Items = new List<IItem>();
        public List<ModelItemAmmunition> m_equiped_items_inventory = new List<ModelItemAmmunition>();
        public List<ModelItemAmmunition> m_bag_items_inventory = new List<ModelItemAmmunition>();
        public List<ModelItemScroll> m_scrolls_items_inventory = new List<ModelItemScroll>();
        public List<Character> m_characters;
        public int player_id = 1;
        public int summary_xp_current = 0;
        public CleansableData m_cleansable_data_player = new CleansableData();
        public DateTime last_time_in_game = DateTime.UtcNow;
        public DateTime last_time_getting_common_chest = DateTime.UtcNow;
        public DateTime last_time_resolute_counter_coins_AD = DateTime.UtcNow;
        public int m_counter_goted_coins_AD = 3;
        public List<ChestKey> m_chest_keys = new List<ChestKey>();
        public bool is_tutor_start_finished = false;
        public bool is_tutor_shop_inventory_finished = false;
        public int m_current_step_tutor_UI = 0;
        public FortuneWheelData m_fortune_wheel_data = new FortuneWheelData();  
        public BoostPackData m_boost_pack_data = new BoostPackData();
        public ChestOfLuckData m_chest_of_luck_data = new ChestOfLuckData();
        public bool is_first_purchase_pass = false;
        public DailyRewardsData m_daily_rewards_data = new DailyRewardsData();
        public DailyQuestsData m_daily_quests_data = new DailyQuestsData();
        public List<ChapterInfo> m_list_chapters_info = new List<ChapterInfo>();
        public BattlePassData m_battle_pass_data = new BattlePassData();
        public OfflineRewardData m_offline_reward_data = new OfflineRewardData();
        public WheelOfSuccessData m_wheel_of_success_data = new WheelOfSuccessData();
        public SettingsData m_settings_data = new SettingsData();
    }

    public class CleansableData
    {
        public List<GlobalEnum.IDsItemsEquipment> m_temporary_items_reward = new List<GlobalEnum.IDsItemsEquipment>();
        public List<GlobalEnum.IDsScrollsEquipment> m_temporary_scrolls_reward = new List<GlobalEnum.IDsScrollsEquipment>();
        public int m_temporary_bit_coin_reward = 0;
        public int m_temporary_xp_reward = 0;
        public int m_temporary_xp_reputation = 0;
        public bool is_data_empty=true;
        public int current_level = 1;
        public int current_level_character = 1;
        public List<ActiveAbylity> m_list_active_abilities = new List<ActiveAbylity>();
        public int count_success_rewiwes = 0;
        public int last_hp_player = 0;
        public int m_count_enemies_defeated_in_chapter = 0;
    }

    public class FortuneWheelData
    {
        public int count_try_ad_wheel_in_current_day = 0;
        public DateTime date_time_first_ad_wheel= DateTime.UtcNow;
    }

    public class BoostPackData
    {
        public int current_count_games_past = 0;
        public bool is_boost_past = false;
        public bool is_offer_executed = false;
        public DateTime date_time_starting = DateTime.UtcNow;
    }

    public class ChestOfLuckData
    {
        public int current_count_games_past = 0;
        public int current_count_offers = 0;
        public DateTime date_time_first_ad_chest = DateTime.UtcNow;
    }

    public class DailyRewardsData
    {
        public DateTime date_last_reset = DateTime.MinValue;
        public DateTime date_last_receive = DateTime.MinValue;
        public int m_weekly_rewards_aquired = 0;
    }

    public class DailyQuestsData
    {
        public DateTime date_last_reset = DateTime.MinValue;
        public int current_exp;
        public int rewards_taken;
        public List<DailyQuestProgressData> quests_progress = new List<DailyQuestProgressData>();
    }

    public class DailyQuestProgressData
    {
        public GlobalEnum.DailyQuestType type;
        public int current_value;
        public bool received;
    }

    public class ChapterInfo
    {
        public int m_chapter = 1;
        public int m_top_level = 1;
        public int m_max_level = 1;
    }

    public class BattlePassData
    {
        public DateTime date_global_start = new DateTime(2021, 10, 18);
        public DateTime date_last_reset = DateTime.MinValue;
        public bool purchased;
        public int current_exp;
        public int free_rewards_taken;
        public int paid_rewards_taken;
    }

    public class OfflineRewardData
    {
        public DateTime last_exit_time = DateTime.MinValue;
    }
    
    public class WheelOfSuccessData
    {
        public int spins_left;
        public DateTime last_reset_time = DateTime.MinValue;
    }

    public class SettingsData
    {
        public bool sound_muted;
        public bool music_muted;
    }
}