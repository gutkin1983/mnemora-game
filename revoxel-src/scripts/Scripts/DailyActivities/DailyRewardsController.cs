using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using GameCore.Scripts.Rewards;
using GameCore.Scripts.Tools;
using Model;
using UniRx;
using UnityEngine;
using Zenject;


public class DailyRewardsController : MonoBehaviour
{
    [Inject] private ModelData m_model;
    [Inject] private SaveManager m_save_loader;
    [Inject] private DailyQuestsController m_daily_quests_controller;
    [Inject] private ObtainRewardsController m_obtain_rewards_controller;
    [Inject] private DailyRewardsConfig m_daily_rewards_config;
    [Inject] private RewardsConfig m_rewards_config;
    [Inject] private AdsManager m_ads_manager;
    [Inject] private MainMenuView m_main_menu_view;

    [SerializeField] private Canvas canvas;
    [SerializeField] private DailyRewardsPopup daily_rewards_popup;
    [SerializeField] private GameObject rewardItemViewPrefab;
    [SerializeField] private GameObject currentEffectPrefab;

    public ReadOnlyReactiveProperty<bool> HasAvailableReward => m_has_available_reward.ToReadOnlyReactiveProperty();

    private Coroutine m_timer_coroutine;
    private int RewardDay => (DateTime.Now.Date - m_model.DataGame.m_daily_rewards_data.date_last_reset).Days;
    public bool FreeRewardAvailable => DailyRewardsData.date_last_receive == DateTime.MinValue || 
                                        DateTime.Now.Date > m_model.DataGame.m_daily_rewards_data.date_last_receive;

    public TimeSpan TimeUntilNextReward => timeUntilTomorrow;
    
    private DailyRewardsData DailyRewardsData => m_model.DataGame.m_daily_rewards_data;
    private ReactiveProperty<bool> m_has_available_reward = new ReactiveProperty<bool>();
    private TimeSpan timeUntilTomorrow => (DateTime.Today.AddDays(1) - DateTime.Now).Add(TimeSpan.FromMinutes(1));


    public void InitializeDailyRewardsModule(Camera worldCamera)
    {
        canvas.worldCamera = worldCamera;

        daily_rewards_popup.closeButton.onClick.AddListener(ClosePopup);
        daily_rewards_popup.closeArea.onClick.AddListener(ClosePopup);
        daily_rewards_popup.dailyQuestsButton.onClick.AddListener(GotoDailyQuests);

        for (int i = 0; i < daily_rewards_popup.dayViews.Count; i++)
        {
            var j = i;
            daily_rewards_popup.dayViews[i].button.onClick.AddListener(() => OnDayClick(j));
        }

        m_daily_quests_controller.HasAvailableReward
            .Subscribe(b => daily_rewards_popup.dailyQuestsNotification.SetActive(b)).AddTo(this);

        CreateItemViews();
        CheckAndResetWeek();
        UpdateState();
        StartCoroutine(TimerCoroutine());

        NotificationManager.Instance.DailyRewardsController = this;
    }

    public void OpenPopup()
    {
        canvas.gameObject.SetActive(true);
        CheckAndResetWeek();
        UpdateState();
    }

    public void ClosePopup()
    {
        canvas.gameObject.SetActive(false);
    }

    private void GotoDailyQuests()
    {
        ClosePopup();
        m_main_menu_view.OpenDailyQuests();
    }

    private void CheckAndResetWeek()
    {
        if (DailyRewardsData.date_last_reset == DateTime.MinValue || RewardDay >= m_rewards_config.m_daily_days)
        {
            DailyRewardsData.date_last_reset = DateTime.Now.Date;
            DailyRewardsData.m_weekly_rewards_aquired = 0;
            m_save_loader.SaveData();
        }
    }
    
    private void OnDayClick(int day)
    {
        if (DailyRewardsData.m_weekly_rewards_aquired == day && FreeRewardAvailable)
        {
            TakeDailyReward();
        }
        if (DailyRewardsData.m_weekly_rewards_aquired < day && RewardDay >= day ||
            DailyRewardsData.m_weekly_rewards_aquired == day && RewardDay >= day && !FreeRewardAvailable)
        {
            PlayRewardedAd();
        }
    }

    private void PlayRewardedAd()
    {
        m_ads_manager.ShowAdWithRewardCallback(OnRewardedAdFinished, "reward_video");
    }

    private void OnRewardedAdFinished(AdsManager.AdShowResult showResult)
    {
        switch (showResult)
        {
            case AdsManager.AdShowResult.Failed:
                Dictionary<string, object> parametres = new Dictionary<string, object>();
                parametres["placement"] = "daily_reward";
                parametres["status"] = "failed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "daily_reward");
                break;
            case AdsManager.AdShowResult.Skipped:
                Dictionary<string, object> parametres_1 = new Dictionary<string, object>();
                parametres_1["placement"] = "daily_reward";
                parametres_1["status"] = "canceled";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_1, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "daily_reward");
                break;
            case AdsManager.AdShowResult.Finished:
                Dictionary<string, object> parametres_2 = new Dictionary<string, object>();
                parametres_2["placement"] = "daily_reward";
                parametres_2["status"] = "viewed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_2, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.RewardReceived, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "daily_reward");
                TakeDailyRewardAds();
                break;
        }
    }

    private void TakeDailyReward()
    {
        if (FreeRewardAvailable && DailyRewardsData.m_weekly_rewards_aquired <= RewardDay)
        {
            var rewardValues =
                RewardValues(m_daily_rewards_config.m_daily_rewards[DailyRewardsData.m_weekly_rewards_aquired]);
            DailyRewardsData.m_weekly_rewards_aquired++;
            DailyRewardsData.date_last_receive = DateTime.Now.Date;
            m_save_loader.SaveData();

            UpdateState();
            
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["day"] = $"DAY {DailyRewardsData.m_weekly_rewards_aquired}";
            AnalyticManager.Instance.CustomEvent("daily_reward", parametres, AnalyticsType.All);
            
            m_obtain_rewards_controller.OpenPopup(rewardValues);
        }
    }
    
    private void TakeDailyRewardAds()
    {
        if (DailyRewardsData.m_weekly_rewards_aquired <= RewardDay)
        {
            var daysCount = FreeRewardAvailable ? 2 : 1;
            var rewardValues = m_daily_rewards_config.m_daily_rewards
                .GetRange(DailyRewardsData.m_weekly_rewards_aquired, daysCount).SelectMany(RewardValues).ToList();
            DailyRewardsData.m_weekly_rewards_aquired += daysCount;
            if (FreeRewardAvailable)
            {
                DailyRewardsData.date_last_receive = DateTime.Now.Date;
            }
            m_save_loader.SaveData();

            for (int i = 0; i < daysCount; i++)
            {
                Dictionary<string, object> parametres = new Dictionary<string, object>();
                parametres["day"] = $"DAY {DailyRewardsData.m_weekly_rewards_aquired-daysCount+1+i}";
                AnalyticManager.Instance.CustomEvent("daily_reward", parametres, AnalyticsType.All);
            }
            
            UpdateState();
            
            m_obtain_rewards_controller.OpenPopup(rewardValues);
        }
    }

    private List<RewardValue> RewardValues(DailyRewardParameters reward)
    {
        var result = new List<RewardValue>();
        
        if (reward.reward_1 != GlobalEnum.RewardType.empty) result.Add(new RewardValue(reward.reward_1, reward.count_1));
        if (reward.reward_2 != GlobalEnum.RewardType.empty) result.Add(new RewardValue(reward.reward_2, reward.count_2));
        if (reward.reward_3 != GlobalEnum.RewardType.empty) result.Add(new RewardValue(reward.reward_3, reward.count_3));
        if (reward.reward_4 != GlobalEnum.RewardType.empty) result.Add(new RewardValue(reward.reward_4, reward.count_4));
        if (reward.reward_5 != GlobalEnum.RewardType.empty) result.Add(new RewardValue(reward.reward_5, reward.count_5));
        if (reward.reward_6 != GlobalEnum.RewardType.empty) result.Add(new RewardValue(reward.reward_6, reward.count_6));

        return result;
    }

    private void CreateItemViews()
    {
        for (int i = 0; i < m_rewards_config.m_daily_days; i++)
        {
            var rewardValues =
                RewardValues(m_daily_rewards_config.m_daily_rewards[i]);

            foreach (var rewardValue in rewardValues)
            {
                var rewardItemView = Instantiate(rewardItemViewPrefab, daily_rewards_popup.dayViews[i].items_container)
                    .GetComponent<RewardItemView>();
                m_obtain_rewards_controller.ApplyItemView(rewardItemView, rewardValue);
                rewardItemView.cell.gameObject.SetActive(false);
                
                Instantiate(currentEffectPrefab, daily_rewards_popup.dayViews[i].effect_current.transform);
            }

            if (rewardValues.Count == 1)
            {
                var backgroundSprite = m_rewards_config.m_rewards_icons
                    .Find(rip => rip.type == rewardValues[0].type).backgroundSprite;
                if (backgroundSprite != null)
                {
                    daily_rewards_popup.dayViews[i].background.sprite = backgroundSprite;
                }
            }
        }
    }

    private void UpdateState()
    {
        for (int i = 0; i < m_rewards_config.m_daily_days; i++)
        {
            daily_rewards_popup.dayViews[i].effect_complete.SetActive(DailyRewardsData.m_weekly_rewards_aquired > i);
            daily_rewards_popup.dayViews[i].effect_current.SetActive(DailyRewardsData.m_weekly_rewards_aquired == i && FreeRewardAvailable);
            daily_rewards_popup.dayViews[i].effect_ad.SetActive(DailyRewardsData.m_weekly_rewards_aquired < i && RewardDay >= i ||
                                                                DailyRewardsData.m_weekly_rewards_aquired == i && RewardDay >= i && !FreeRewardAvailable);
        }

        daily_rewards_popup.infoAds.SetActive(DailyRewardsData.m_weekly_rewards_aquired < RewardDay ||
                                              DailyRewardsData.m_weekly_rewards_aquired == RewardDay && !FreeRewardAvailable);
        
        LayoutTools.RebuildLayout(daily_rewards_popup.transform);

        m_has_available_reward.Value = DailyRewardsData.m_weekly_rewards_aquired <= RewardDay;
    }

    private IEnumerator TimerCoroutine()
    {
        var prevRewardDay = RewardDay;
        do
        {
            if (daily_rewards_popup.gameObject.activeSelf)
            {
                daily_rewards_popup.timerI2Params.SetParameterValue("VALUE1", ((int)timeUntilTomorrow.TotalHours).ToString());
                daily_rewards_popup.timerI2Params.SetParameterValue("VALUE2", timeUntilTomorrow.Minutes.ToString());
            }

            if (RewardDay > prevRewardDay)
            {
                CheckAndResetWeek();
                UpdateState();
                prevRewardDay = RewardDay;
            }

            yield return new WaitForSeconds(1);
        } while (true);
    }
}
