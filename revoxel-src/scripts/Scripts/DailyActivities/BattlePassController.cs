using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using GameCore.Scripts.Tools;
using I2.Loc;
using Model;
using UniRx;
using UnityEngine;
using Zenject;

namespace GameCore.Scripts.Rewards
{
    public class BattlePassController : MonoBehaviour
    {
        [Inject] private ModelData m_model;
        [Inject] private SaveManager m_save_loader;
        [Inject] private DailyQuestsController m_daily_quests_controller;
        [Inject] private ObtainRewardsController m_obtain_rewards_controller;
        [Inject(Id = "free")] private BattlePassRewardsConfig m_battle_pass_free_rewards_config;
        [Inject(Id = "paid")] private BattlePassRewardsConfig m_battle_pass_paid_rewards_config;
        [Inject] private RewardsConfig m_rewards_config;
        [Inject] private MainMenuView m_main_menu_view;
        [Inject] private IAPManager m_iap_manager;
        
        [SerializeField] private Canvas canvas;
        [SerializeField] private BattlePassPopup battle_pass_popup;
        [SerializeField] private GameObject battlePassItemViewPrefab;
        [SerializeField] private GameObject rewardItemViewPrefab;

        public ReadOnlyReactiveProperty<bool> HasAvailableReward => m_has_available_reward.ToReadOnlyReactiveProperty();

        private Coroutine m_timer_coroutine;
        private List<BattlePassItemView> m_item_views = new List<BattlePassItemView>();
        private List<RewardItemView> m_reward_list_views = new List<RewardItemView>();
        private BattlePassData BattlePassData => m_model.DataGame.m_battle_pass_data;
        private ReactiveProperty<bool> m_has_available_reward = new ReactiveProperty<bool>();
        private float exp_bar_mask_width;
        private float button_exp_bar_mask_width;
        private TimeSpan timeUntilSeasonEnd;
        private BattlePassButtonView m_battle_pass_button_view;
        private int last_level;
        private int CurrentSeason => (int)(DateTime.Now - BattlePassData.date_global_start).TotalDays / 14;
        private bool IsMaxLevel => CurrentLevel == m_battle_pass_paid_rewards_config.m_battle_pass_rewards.Count;
        private int CurrentLevelExp => BattlePassData.current_exp - m_battle_pass_paid_rewards_config.m_battle_pass_rewards
                .Take(CurrentLevel).Sum(rp => rp.exp);
        private int CurrentLevelExpLeft => m_battle_pass_paid_rewards_config.m_battle_pass_rewards[CurrentLevel].exp - CurrentLevelExp;
        private int CurrentLevelCost =>
            (int)((float) CurrentLevelExpLeft / m_battle_pass_paid_rewards_config.m_battle_pass_rewards[CurrentLevel].exp *
            m_battle_pass_paid_rewards_config.m_battle_pass_rewards[CurrentLevel].lvl_upgrade_cost);
        
        public void InitializeBattlePassModule(Camera worldCamera, BattlePassButtonView battlePassButtonView)
        {
            canvas.worldCamera = worldCamera;
            m_battle_pass_button_view = battlePassButtonView;

            battle_pass_popup.closeButton.onClick.AddListener(ClosePopup);
            battle_pass_popup.rewardsListCloseArea.onClick.AddListener(CloseRewardsListPopup);
            battle_pass_popup.buyPassButton.onClick.AddListener(OpenBuyPassPopup);
            battle_pass_popup.buyPassPopupCloseButton.onClick.AddListener(CloseBuyPassPopup);
            battle_pass_popup.buyPassPopupButton.onClick.AddListener(OnBuyBattlePassClick);
            battle_pass_popup.buyLevelButton.onClick.AddListener(OnBuyLevelClick);

            exp_bar_mask_width = battle_pass_popup.barMask.sizeDelta.x;
            button_exp_bar_mask_width = m_battle_pass_button_view.barMask.sizeDelta.x;

            m_daily_quests_controller.ExpReceived += OnExpReceived;
            m_iap_manager.BattlePassPurchased += OnBattlePassPurchased;

            last_level = CurrentLevel;

            SetupDataAndResetSeason();
            CreateItemViews();
            UpdateState();
            StartCoroutine(TimerCoroutine());
        }
        
        public void OpenPopup()
        {
            canvas.gameObject.SetActive(true);
            SetupDataAndResetSeason();
            UpdateState();
        }

        public void ClosePopup()
        {
            canvas.gameObject.SetActive(false);
        }
        
        private int CurrentLevel {
            get
            {
                var expSumm = 0;
                var lvl = 0;
                do
                {
                    if (expSumm + m_battle_pass_paid_rewards_config.m_battle_pass_rewards[lvl].exp >
                        BattlePassData.current_exp)
                    {
                        return lvl;
                    }

                    expSumm += m_battle_pass_paid_rewards_config.m_battle_pass_rewards[lvl].exp;
                    lvl++;

                    if (lvl == m_battle_pass_paid_rewards_config.m_battle_pass_rewards.Count)
                    {
                        return lvl;
                    }
                } while (true);
            }
        }

        private void OnExpReceived()
        {
            UpdateState();
            CheckLevelChange();
        }

        private void SetupDataAndResetSeason()
        {
            if (BattlePassData.date_last_reset == DateTime.MinValue || DateTime.Now.Date > BattlePassData.date_last_reset + TimeSpan.FromDays(14))
            {
                BattlePassData.date_last_reset =
                    BattlePassData.date_global_start + TimeSpan.FromDays(14 * CurrentSeason) ;
                BattlePassData.current_exp = 0;
                BattlePassData.purchased = false;
                BattlePassData.free_rewards_taken = 0;
                BattlePassData.paid_rewards_taken = 0;
                last_level = 0;
                m_save_loader.SaveData();
            }
        }
        
        private void OnRewardClick(bool paid, int index)
        {
            if (paid)
            {
                if (BattlePassData.purchased && BattlePassData.paid_rewards_taken < CurrentLevel && index < CurrentLevel)
                {
                    var rewardValues =
                        RewardValues(m_battle_pass_paid_rewards_config.m_battle_pass_rewards[BattlePassData.paid_rewards_taken]);
                    BattlePassData.paid_rewards_taken++;
                    m_save_loader.SaveData();
                    UpdateState();
                    m_obtain_rewards_controller.OpenPopup(rewardValues);
                
                    Dictionary<string, object> parametres = new Dictionary<string, object>();
                    parametres["level"] = BattlePassData.paid_rewards_taken.ToString();
                    parametres["user_type"] = "purchase";
                    AnalyticManager.Instance.CustomEvent("battle_pass_reward_get", parametres, AnalyticsType.All);
                }
                else if (BattlePassData.paid_rewards_taken <= index && m_battle_pass_paid_rewards_config.m_battle_pass_rewards[index].ui_chest != GlobalEnum.BattlePassRewardChestIcon.empty)
                {
                    OpenRewardsListPopup(RewardValues(m_battle_pass_paid_rewards_config.m_battle_pass_rewards[index]),
                        m_item_views[index].paidRewardView.gameObject.GetComponent<RectTransform>(), true);
                }
            }
            else
            {
                if (BattlePassData.free_rewards_taken < CurrentLevel && index < CurrentLevel)
                {
                    var rewardValues =
                        RewardValues(m_battle_pass_free_rewards_config.m_battle_pass_rewards[BattlePassData.free_rewards_taken]);
                    BattlePassData.free_rewards_taken++;
                    m_save_loader.SaveData();
                    UpdateState();
                    m_obtain_rewards_controller.OpenPopup(rewardValues);
                
                    Dictionary<string, object> parametres = new Dictionary<string, object>();
                    parametres["level"] = BattlePassData.free_rewards_taken.ToString();
                    parametres["user_type"] = "free";
                    AnalyticManager.Instance.CustomEvent("battle_pass_reward_get", parametres, AnalyticsType.All);
                }
                else if (BattlePassData.free_rewards_taken <= index && m_battle_pass_free_rewards_config.m_battle_pass_rewards[index].ui_chest != GlobalEnum.BattlePassRewardChestIcon.empty)
                {
                    OpenRewardsListPopup(RewardValues(m_battle_pass_free_rewards_config.m_battle_pass_rewards[index]),
                        m_item_views[index].freeRewardView.gameObject.GetComponent<RectTransform>(), false);
                }
            }
        }

        private void OnBuyLevelClick()
        {
            if (m_model.GetItem<HardCurrency>().Value >= CurrentLevelCost)
            {
                m_model.GetItem<HardCurrency>().Value -= CurrentLevelCost;
                BattlePassData.current_exp += CurrentLevelExpLeft;
                m_save_loader.SaveData();
                last_level = CurrentLevel;
                UpdateState();
                
                Dictionary<string, object> parametres = new Dictionary<string, object>();
                parametres["level"] = (CurrentLevel).ToString();
                parametres["unlock_type"] = "gems";
                parametres["user_type"] = BattlePassData.purchased ? "purchase" : "free";
                AnalyticManager.Instance.CustomEvent("battle_pass_level_unlocked", parametres, AnalyticsType.All);
                
                var parametres2 = new Dictionary<string, object>();
                parametres2["purchase_type"] = "battle_pass_level";
                AnalyticManager.Instance.CustomEvent("spend_gems", parametres2, AnalyticsType.All);
            }
        }
        
        private void OnBuyBattlePassClick()
        {
            if (BattlePassData.purchased) return;
            m_iap_manager.BuyBattlePass();
        }

        private void OnBattlePassPurchased()
        {
            m_model.BattlePassPurchased();
            m_save_loader.SaveData();
            CloseBuyPassPopup();
            UpdateState();
        }
        
        private List<RewardValue> RewardValues(BattlePassRewardParameters reward)
        {
            var result = new List<RewardValue>();

            if (reward.reward_1 != GlobalEnum.RewardType.empty && reward.value_max_1 != 0)
                result.Add(new RewardValue(reward.reward_1, _valueMin: reward.value_min_1, _valueMax: reward.value_max_1));
            else if (reward.reward_1 != GlobalEnum.RewardType.empty && reward.value_max_1 == 0)
                result.Add(new RewardValue(reward.reward_1, reward.value_min_1));
            
            if (reward.reward_2 != GlobalEnum.RewardType.empty && reward.value_max_2 != 0)
                result.Add(new RewardValue(reward.reward_2, _valueMin: reward.value_min_2, _valueMax: reward.value_max_2));
            else if (reward.reward_2 != GlobalEnum.RewardType.empty && reward.value_max_2 == 0)
                result.Add(new RewardValue(reward.reward_2, reward.value_min_2));
            
            if (reward.reward_3 != GlobalEnum.RewardType.empty && reward.value_max_3 != 0)
                result.Add(new RewardValue(reward.reward_3, _valueMin: reward.value_min_3, _valueMax: reward.value_max_3));
            else if (reward.reward_3 != GlobalEnum.RewardType.empty && reward.value_max_3 == 0)
                result.Add(new RewardValue(reward.reward_3, reward.value_min_3));
            
            if (reward.reward_4 != GlobalEnum.RewardType.empty && reward.value_max_4 != 0)
                result.Add(new RewardValue(reward.reward_4, _valueMin: reward.value_min_4, _valueMax: reward.value_max_4));
            else if (reward.reward_4 != GlobalEnum.RewardType.empty && reward.value_max_4 == 0)
                result.Add(new RewardValue(reward.reward_4, reward.value_min_4));
            
            if (reward.reward_5 != GlobalEnum.RewardType.empty && reward.value_max_5 != 0)
                result.Add(new RewardValue(reward.reward_5, _valueMin: reward.value_min_5, _valueMax: reward.value_max_5));
            else if (reward.reward_5 != GlobalEnum.RewardType.empty && reward.value_max_5 == 0)
                result.Add(new RewardValue(reward.reward_5, reward.value_min_5));
            
            if (reward.reward_6 != GlobalEnum.RewardType.empty && reward.value_max_6 != 0)
                result.Add(new RewardValue(reward.reward_6, _valueMin: reward.value_min_6, _valueMax: reward.value_max_6));
            else if (reward.reward_6 != GlobalEnum.RewardType.empty && reward.value_max_6 == 0)
                result.Add(new RewardValue(reward.reward_6, reward.value_min_6));

            return result;
        }

        private void CreateItemViews()
        {
            battle_pass_popup.buyPassPopupPriceText.text = m_iap_manager.GetShopPrices()[9];
            
            for (int i = 0; i < m_battle_pass_paid_rewards_config.m_battle_pass_rewards.Count; i++)
            {
                var battlePassItemView = Instantiate(battlePassItemViewPrefab, battle_pass_popup.itemsContainer)
                    .GetComponent<BattlePassItemView>();
                
                var j = i;
                battlePassItemView.paidRewardView.button.onClick.AddListener(() => { OnRewardClick(true, j);});
                battlePassItemView.freeRewardView.button.onClick.AddListener(() => { OnRewardClick(false, j);});

                ApplyRewardView(battlePassItemView.paidRewardView,
                    m_battle_pass_paid_rewards_config.m_battle_pass_rewards[i], true);

                if (m_battle_pass_free_rewards_config.m_battle_pass_rewards.Count > i)
                {
                    ApplyRewardView(battlePassItemView.freeRewardView,
                        m_battle_pass_free_rewards_config.m_battle_pass_rewards[i], false);
                }
                else
                {
                    battlePassItemView.freeRewardView.gameObject.SetActive(false);
                }

                battlePassItemView.levelText.text = (i+1).ToString();
                
                m_item_views.Add(battlePassItemView);
            }
        }

        private void ApplyRewardView(BattlePassRewardView battlePassRewardView, BattlePassRewardParameters reward, bool paid)
        {
            BattlePassIconParameters iconParameters;
            
            if (reward.ui_chest != GlobalEnum.BattlePassRewardChestIcon.empty)
            {
                if (paid)
                {
                    iconParameters = m_rewards_config.m_chests_icons.Find(cip => cip.type == reward.ui_chest)
                        .paidIconParameters;
                }
                else
                {
                    iconParameters = m_rewards_config.m_chests_icons.Find(cip => cip.type == reward.ui_chest)
                        .freeIconParameters;
                }
                
                battlePassRewardView.valueText.gameObject.SetActive(false);
            }
            else
            {
                if (paid)
                {
                    iconParameters = m_rewards_config.m_rewards_icons.Find(rip => rip.type == reward.reward_1).battlePassPaidIconParameters;
                }
                else
                {
                    iconParameters = m_rewards_config.m_rewards_icons.Find(rip => rip.type == reward.reward_1).battlePassFreeIconParameters;
                }

                if (reward.value_min_1 == 1 && reward.value_max_1 <= 1)
                {
                    battlePassRewardView.valueText.gameObject.SetActive(false);
                }
                else
                {
                    if (reward.value_max_1 == 0)
                    {
                        battlePassRewardView.valueText.text = $"X{reward.value_min_1}";
                    }
                    else
                    {
                        battlePassRewardView.valueText.text = $"X{ShortValue(reward.value_min_1)}-{ShortValue(reward.value_max_1)}";
                    }
                }
            }

            battlePassRewardView.icon.sprite = iconParameters.sprite;
            var iconRectTransform = battlePassRewardView.icon.gameObject.GetComponent<RectTransform>();
            iconRectTransform.anchoredPosition = new Vector2(iconParameters.rect.position.x, -iconParameters.rect.position.y);
            iconRectTransform.sizeDelta = iconParameters.rect.size;
        }
        
        private void UpdateState()
        {
            var hasAvailableReward = false;

            battle_pass_popup.lvlText.text = CurrentLevel.ToString();
            if (!IsMaxLevel)
            {
                battle_pass_popup.expText.text = $"{CurrentLevelExp.ToString()}/{m_battle_pass_paid_rewards_config.m_battle_pass_rewards[CurrentLevel].exp}";
                battle_pass_popup.barMask.sizeDelta = new Vector2((float) CurrentLevelExp /
                    m_battle_pass_paid_rewards_config.m_battle_pass_rewards[CurrentLevel].exp * exp_bar_mask_width,
                    battle_pass_popup.barMask.sizeDelta.y);
                m_battle_pass_button_view.levelText.text = CurrentLevel.ToString();
                m_battle_pass_button_view.barMask.sizeDelta = new Vector2((float) CurrentLevelExp /
                    m_battle_pass_paid_rewards_config.m_battle_pass_rewards[CurrentLevel].exp * button_exp_bar_mask_width,
                    m_battle_pass_button_view.barMask.sizeDelta.y);
            }
            else
            {
                battle_pass_popup.expText.text = "";
                battle_pass_popup.barMask.sizeDelta = new Vector2(exp_bar_mask_width, battle_pass_popup.barMask.sizeDelta.y);
                m_battle_pass_button_view.levelText.text = CurrentLevel.ToString();
                m_battle_pass_button_view.barMask.sizeDelta = new Vector2( button_exp_bar_mask_width, m_battle_pass_button_view.barMask.sizeDelta.y);
            }

            battle_pass_popup.buyPassButton.gameObject.SetActive(BattlePassData.purchased == false);

            if (CurrentLevel==0 || IsMaxLevel)
            {
                battle_pass_popup.buyLevelItem.SetActive(false);
            }
            else
            {
                battle_pass_popup.buyLevelItem.SetActive(true);
                battle_pass_popup.buyLevelItem.transform.SetSiblingIndex(1+CurrentLevel);
                battle_pass_popup.buyLevelText.text = $"X{CurrentLevelCost}";
            }

            for (int i = 0; i < m_battle_pass_paid_rewards_config.m_battle_pass_rewards.Count; i++)
            {
                var battlePassItemView = m_item_views[i];

                UpdateRewardView(battlePassItemView.paidRewardView, i, true, ref hasAvailableReward);

                if (m_battle_pass_free_rewards_config.m_battle_pass_rewards.Count > i)
                {
                    UpdateRewardView(battlePassItemView.freeRewardView, i, false, ref hasAvailableReward);
                }
            }

            m_has_available_reward.Value = hasAvailableReward;
        }

        private void CheckLevelChange()
        {
            if (CurrentLevel > last_level)
            {
                for (int i = last_level; i < CurrentLevel; i++)
                {
                    Dictionary<string, object> parametres = new Dictionary<string, object>();
                    parametres["level"] = (i+1).ToString();
                    parametres["unlock_type"] = "xp";
                    parametres["user_type"] = BattlePassData.purchased ? "purchase" : "free";
                    AnalyticManager.Instance.CustomEvent("battle_pass_level_unlocked", parametres, AnalyticsType.All);
                }

                last_level = CurrentLevel;
            }
        }

        private void UpdateRewardView(BattlePassRewardView rewardView, int index, bool paid, ref bool hasAvailableReward)
        {
            if ((paid && !BattlePassData.purchased) || index >= CurrentLevel)
            {
                rewardView.lockImage.SetActive(true);
                rewardView.doneImage.SetActive(false);
                rewardView.getImage.SetActive(false);
                rewardView.icon.color = Color.white;
                rewardView.valueText.color = rewardView.valueText.color.WithA(1f);
                rewardView.button.interactable = (paid?m_battle_pass_paid_rewards_config:m_battle_pass_free_rewards_config).m_battle_pass_rewards[index].ui_chest != GlobalEnum.BattlePassRewardChestIcon.empty;
                rewardView.getAnimator.SetBool("active", false);
            }
            else if (index < CurrentLevel &&
                     (paid && BattlePassData.paid_rewards_taken > index ||
                      !paid && BattlePassData.free_rewards_taken > index))
            {
                rewardView.lockImage.SetActive(false);
                rewardView.doneImage.SetActive(true);
                rewardView.getImage.SetActive(false);
                rewardView.icon.color = Color.white.WithA(0.5f);
                rewardView.valueText.color = rewardView.valueText.color.WithA(0.5f);
                rewardView.button.interactable = false;
                rewardView.getAnimator.SetBool("active", false);
            }
            else
            {
                rewardView.lockImage.SetActive(false);
                rewardView.doneImage.SetActive(false);
                rewardView.getImage.SetActive(true);
                rewardView.icon.color = Color.white;
                rewardView.valueText.color = rewardView.valueText.color.WithA(1f);
                hasAvailableReward = true;
                rewardView.button.interactable = true;
                rewardView.getAnimator.SetBool("active", true);
            }
        }

        private void OpenRewardsListPopup(List<RewardValue> rewards, RectTransform target, bool paid)
        {
            battle_pass_popup.rewardsListPopup.SetActive(true);
            foreach (var rewardValue in rewards)
            {
                var rewardView = Instantiate(rewardItemViewPrefab, battle_pass_popup.rewardsListItemsContainer)
                    .GetComponent<RewardItemView>();
                m_obtain_rewards_controller.ApplyItemView(rewardView, rewardValue);
                m_reward_list_views.Add(rewardView);
            }
            LayoutTools.RebuildLayout(battle_pass_popup.rewardsListPopup.transform);

            Vector3[] positions = new Vector3[4];
            target.GetWorldCorners(positions);
            battle_pass_popup.rewardsList.position = positions.Sum() / 4f;
            var rectTransform = battle_pass_popup.rewardsList as RectTransform;
            rectTransform.anchoredPosition = rectTransform.anchoredPosition.WithX(rectTransform.anchoredPosition.x +
                    (paid
                        ? -battle_pass_popup.rewardsListPositionShift
                        : -rectTransform.sizeDelta.x + battle_pass_popup.rewardsListPositionShift));
                
            battle_pass_popup.rewardsListBackground.transform.localScale = new Vector3(paid ? 1f: -1f, 1f, 1f);
        }

        private void CloseRewardsListPopup()
        {
            battle_pass_popup.rewardsListPopup.SetActive(false);
            m_reward_list_views.ForEach(iv => Destroy(iv.gameObject));
            m_reward_list_views.Clear();
        }

        private void OpenBuyPassPopup()
        {
            battle_pass_popup.buyPassPopup.SetActive(true);
        }

        private void CloseBuyPassPopup()
        {
            battle_pass_popup.buyPassPopup.SetActive(false);
        }

        private IEnumerator TimerCoroutine()
        {
            do
            {
                if (DateTime.Now.Date > BattlePassData.date_last_reset + TimeSpan.FromDays(14))
                {
                    SetupDataAndResetSeason();
                    UpdateState();
                }

                if (battle_pass_popup.gameObject.activeSelf)
                {
                    timeUntilSeasonEnd = (BattlePassData.date_last_reset + TimeSpan.FromDays(14)) - DateTime.Now;
                    battle_pass_popup.timerTextParams.SetParameterValue("VALUE1", ((int)timeUntilSeasonEnd.TotalDays).ToString());
                    battle_pass_popup.timerTextParams.SetParameterValue("VALUE2", timeUntilSeasonEnd.Hours.ToString());

                    if (battle_pass_popup.buyPassPopup.activeSelf)
                    {
                        battle_pass_popup.buyPassPopupTimerTextParams.SetParameterValue("VALUE1", ((int)timeUntilSeasonEnd.TotalDays).ToString());
                        battle_pass_popup.buyPassPopupTimerTextParams.SetParameterValue("VALUE2", timeUntilSeasonEnd.Hours.ToString());
                    }
                }

                yield return new WaitForSeconds(1);
            } while (true);
        }
        
        private string ShortValue(int value)
        {
            if (value > 999)
            {
                return $"{((float) value / 1000).ToString(CultureInfo.InvariantCulture)}K";
            }
            else
            {
                return value.ToString();
            }
        }

        public void OnDestroy()
        {
            m_daily_quests_controller.ExpReceived -= OnExpReceived;
            m_iap_manager.BattlePassPurchased -= OnBattlePassPurchased;
        }
    }
}