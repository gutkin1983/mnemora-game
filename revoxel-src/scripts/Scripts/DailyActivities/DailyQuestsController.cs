using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using I2.Loc;
using Model;
using UniRx;
using UnityEngine;
using Zenject;

namespace GameCore.Scripts.Rewards
{
    public class DailyQuestsController : MonoBehaviour
    {
        [Inject] private ModelData m_model;
        [Inject] private SaveManager m_save_loader;
        [Inject] private DailyRewardsController m_daily_rewards_controller;
        [Inject] private ObtainRewardsController m_obtain_rewards_controller;
        [Inject] private DailyQuestsConfig m_daily_quests_config;
        [Inject] private DailyQuestRewardsConfig m_daily_quest_rewards_config;
        [Inject] private DailyQuestsTracker m_daily_quests_tracker;
        [Inject] private MainMenuView m_main_menu_view;
        
        [SerializeField] private Canvas canvas;
        [SerializeField] private DailyQuestsPopup daily_quests_popup;
        [SerializeField] private GameObject questItemViewPrefab;

        public ReadOnlyReactiveProperty<bool> HasAvailableReward => m_has_available_reward.ToReadOnlyReactiveProperty();
        public event Action ExpReceived;

        private Coroutine m_timer_coroutine;
        private List<DailyQuestItemView> m_item_views = new List<DailyQuestItemView>();
        private DailyQuestsData DailyQuestsData => m_model.DataGame.m_daily_quests_data;
        private ReactiveProperty<bool> m_has_available_reward = new ReactiveProperty<bool>();
        private float exp_bar_mask_width;
        private float item_exp_bar_mask_width;
        private List<DailyQuestProgressData> m_sorted_progress = new List<DailyQuestProgressData>();
        private Dictionary<DailyQuestProgressData, DailyQuestParameters> m_quest_parameters_map =
            new Dictionary<DailyQuestProgressData, DailyQuestParameters>();

        public void InitializeDailyQuestsModule(Camera worldCamera)
        {
            canvas.worldCamera = worldCamera;

            daily_quests_popup.closeButton.onClick.AddListener(ClosePopup);
            daily_quests_popup.closeArea.onClick.AddListener(ClosePopup);
            daily_quests_popup.dailyRewardsButton.onClick.AddListener(GotoDailyRewards);

            exp_bar_mask_width = daily_quests_popup.barMask.sizeDelta.x;
            
            m_daily_rewards_controller.HasAvailableReward
                .Subscribe(b => daily_quests_popup.dailyRewardsNotification.SetActive(b)).AddTo(this);

            m_daily_quests_tracker.ActionTracked += OnActionTracked;

            SetupDataAndResetDay();
            CreateItemViews();
            UpdateState();
            StartCoroutine(TimerCoroutine());
        }
        
        public void OpenPopup()
        {
            canvas.gameObject.SetActive(true);
            SetupDataAndResetDay();
            UpdateState();
        }

        public void ClosePopup()
        {
            canvas.gameObject.SetActive(false);
        }

        private void OnActionTracked()
        {
            UpdateState();
        }
        
        private void GotoDailyRewards()
        {
            ClosePopup();
            m_main_menu_view.OpenDailyRewards();
        }
        
        private void SetupDataAndResetDay()
        {
            if (DailyQuestsData.date_last_reset == DateTime.MinValue || DateTime.Now.Date > DailyQuestsData.date_last_reset)
            {
                DailyQuestsData.date_last_reset = DateTime.Now.Date;
                DailyQuestsData.current_exp = 0;
                DailyQuestsData.rewards_taken = 0;
                DailyQuestsData.quests_progress.Clear();
                foreach (var dailyQuestParameters in m_daily_quests_config.m_daily_quests)
                {
                    DailyQuestsData.quests_progress.Add(new DailyQuestProgressData()
                    {
                        type = dailyQuestParameters.quest,
                        current_value = 0,
                        received = false
                    });
                }
                m_save_loader.SaveData();
            }

            m_quest_parameters_map.Clear();
            for (var i = 0; i < DailyQuestsData.quests_progress.Count; i++)
            {
                m_quest_parameters_map.Add(DailyQuestsData.quests_progress[i], m_daily_quests_config.m_daily_quests[i]);
            }
        }
        
        private void OnGotoClick(int index)
        {
            var questProgress = m_sorted_progress[index];
            var questConfig = m_quest_parameters_map[questProgress];
            
            ClosePopup();

            switch (questConfig.redirect)
            {
                case GlobalEnum.DailyQuestRedirect.play:
                    m_main_menu_view.OpenStreets();
                    break;
                case GlobalEnum.DailyQuestRedirect.inventory:
                    m_main_menu_view.OpenInventory();
                    break;
                case GlobalEnum.DailyQuestRedirect.buy_energy:
                    m_main_menu_view.OnSetEnergyPopUp(true);
                    break;
                case GlobalEnum.DailyQuestRedirect.shop:
                    m_main_menu_view.OpenShop();
                    break;
                case GlobalEnum.DailyQuestRedirect.shop_chests:
                    m_main_menu_view.OpenShopChestsSector();
                    break;
            }
        }
        private void OnTakeClick(int index)
        {
            var questProgress = m_sorted_progress[index];
            var questConfig = m_quest_parameters_map[questProgress];

            if (!questProgress.received && questProgress.current_value >= questConfig.value)
            {
                DailyQuestsData.current_exp += questConfig.xp;
                m_model.DataGame.m_battle_pass_data.current_exp += questConfig.xp;
                questProgress.received = true;
                m_save_loader.SaveData();
                UpdateState();
                
                ExpReceived?.Invoke();
                
                Dictionary<string, object> parametres = new Dictionary<string, object>();
                parametres["quest"] = questConfig.quest.ToString();
                AnalyticManager.Instance.CustomEvent("daily_quest_get", parametres, AnalyticsType.All);
            }
        }

        private void OnChestClick(int index)
        {
            var rewardsUnlocked = m_daily_quest_rewards_config.m_daily_quest_rewards
                .Count(qr => qr.chest_exp <= DailyQuestsData.current_exp);

            if (DailyQuestsData.rewards_taken < rewardsUnlocked)
            {
                var rewardValues =
                    RewardValues(m_daily_quest_rewards_config.m_daily_quest_rewards[DailyQuestsData.rewards_taken]);
                DailyQuestsData.rewards_taken++;
                m_save_loader.SaveData();
                UpdateState();
                m_obtain_rewards_controller.OpenPopup(rewardValues);
                
                Dictionary<string, object> parametres = new Dictionary<string, object>();
                parametres["chest"] = DailyQuestsData.rewards_taken.ToString();
                AnalyticManager.Instance.CustomEvent("daily_quest_reward", parametres, AnalyticsType.All);
            }
        }
        
        private List<RewardValue> RewardValues(DailyQuestRewardsParameters reward)
        {
            var result = new List<RewardValue>();
        
            if (reward.reward_1 != GlobalEnum.RewardType.empty) result.Add(new RewardValue(reward.reward_1, reward.count_1));
            if (reward.reward_2 != GlobalEnum.RewardType.empty) result.Add(new RewardValue(reward.reward_2, reward.count_2));

            return result;
        }

        private void CreateItemViews()
        {
            for (int i = 0; i < DailyQuestsData.quests_progress.Count; i++)
            {
                var questItemView = Instantiate(questItemViewPrefab, daily_quests_popup.itemsContainer)
                    .GetComponent<DailyQuestItemView>();
                
                var j = i;
                questItemView.gotoButton.onClick.AddListener(() => { OnGotoClick(j);});
                questItemView.takeButton.onClick.AddListener(() => { OnTakeClick(j);});

                m_item_views.Add(questItemView);
            }
            
            for (int i = 0; i < m_daily_quest_rewards_config.m_daily_quest_rewards.Count; i++)
            {
                var chestView = daily_quests_popup.chestViews[i];
                chestView.expText.text = m_daily_quest_rewards_config.m_daily_quest_rewards[i].chest_exp.ToString();
                var j = i;
                chestView.button.onClick.AddListener(() => OnChestClick(j));
            }

            item_exp_bar_mask_width = m_item_views[0].barMask.sizeDelta.x;
        }
        
        private void UpdateState()
        {
            m_sorted_progress = DailyQuestsData.quests_progress.OrderBy(qp =>
                qp.received ? 2 : (qp.current_value < m_quest_parameters_map[qp].value ? 1 : 0)).ToList();
            
            var hasAvailableReward = false;

            daily_quests_popup.expText.text = DailyQuestsData.current_exp.ToString();
            daily_quests_popup.barMask.sizeDelta = new Vector2((float) DailyQuestsData.current_exp /
                m_daily_quest_rewards_config.m_daily_quest_rewards.Last().chest_exp * exp_bar_mask_width,
                daily_quests_popup.barMask.sizeDelta.y);

            for (int i = 0; i < m_sorted_progress.Count; i++)
            {
                var questItemView = m_item_views[i];
                var questProgress = m_sorted_progress[i];
                var questConfig = m_quest_parameters_map[questProgress];

                questItemView.descriptionLocalize.SetTerm(questConfig.name);
                questItemView.expText.text = $"X{questConfig.xp.ToString()}";

                if (questProgress.received)
                {
                    questItemView.gotoButton.gameObject.SetActive(false);
                    questItemView.takeButton.gameObject.SetActive(false);
                    questItemView.doneButton.gameObject.SetActive(true);
                    questItemView.barMask.sizeDelta =
                        new Vector2(item_exp_bar_mask_width, questItemView.barMask.sizeDelta.y);
                    questItemView.barText.text = $"{questConfig.value}/{questConfig.value}";
                }
                else if (questProgress.current_value >= questConfig.value)
                {
                    questItemView.gotoButton.gameObject.SetActive(false);
                    questItemView.takeButton.gameObject.SetActive(true);
                    questItemView.doneButton.gameObject.SetActive(false);
                    questItemView.barMask.sizeDelta =
                        new Vector2(item_exp_bar_mask_width, questItemView.barMask.sizeDelta.y);
                    questItemView.barText.text = $"{questConfig.value}/{questConfig.value}";

                    hasAvailableReward = true;
                }
                else
                {
                    questItemView.gotoButton.gameObject.SetActive(true);
                    questItemView.takeButton.gameObject.SetActive(false);
                    questItemView.doneButton.gameObject.SetActive(false);
                    questItemView.barMask.sizeDelta =
                        new Vector2((float) questProgress.current_value / questConfig.value * item_exp_bar_mask_width,
                            questItemView.barMask.sizeDelta.y);
                    questItemView.barText.text = $"{questProgress.current_value}/{questConfig.value}";
                }
            }

            for (int i = 0; i < m_daily_quest_rewards_config.m_daily_quest_rewards.Count; i++)
            {
                var chestView = daily_quests_popup.chestViews[i];
                chestView.opened_sprite.SetActive(DailyQuestsData.rewards_taken > i);
                chestView.closed_sprite.SetActive(DailyQuestsData.rewards_taken <= i);
                chestView.active_animator.SetBool("active", DailyQuestsData.rewards_taken <= i &&
                                                            DailyQuestsData.current_exp >= m_daily_quest_rewards_config
                                                                .m_daily_quest_rewards[i].chest_exp);
            }
            
            var rewardsUnlocked = m_daily_quest_rewards_config.m_daily_quest_rewards
                .Count(qr => qr.chest_exp <= DailyQuestsData.current_exp);
            if (DailyQuestsData.rewards_taken < rewardsUnlocked) hasAvailableReward = true;

            m_has_available_reward.Value = hasAvailableReward;
        }
        
        private IEnumerator TimerCoroutine()
        {
            do
            {
                if (DateTime.Now.Date > DailyQuestsData.date_last_reset)
                {
                    SetupDataAndResetDay();
                    UpdateState();
                }

                yield return new WaitForSeconds(1);
            } while (true);
        }

        public void OnDestroy()
        {
            m_daily_quests_tracker.ActionTracked -= OnActionTracked;
        }
    }
}