using System;
using System.Collections.Generic;
using GameCore.Scripts.Rewards;
using Model;
using UnityEngine;
using Zenject;

public class OfflineRewardController : MonoBehaviour
{
    [Inject] private ModelData m_model;
    [Inject] private SaveManager m_save_loader;
    [Inject] private ObtainRewardsController m_obtain_rewards_controller;
    [Inject] private OfflineRewardConfig m_offline_reward_config;
    [Inject] private AdsManager m_ads_manager;
    
    [SerializeField] private Canvas canvas;
    [SerializeField] private OfflineRewardPopup offline_reward_popup;
    private OfflineRewardData OfflineRewardData => m_model.DataGame.m_offline_reward_data;
    private Action onFinish;

    
    public void InitializeOfflineRewardModule(Camera worldCamera)
    {
        canvas.worldCamera = worldCamera;

        offline_reward_popup.getButton.onClick.AddListener(() => GetReward());
        offline_reward_popup.adsButton.onClick.AddListener(PlayRewardedAd);

        offline_reward_popup.energyText.text = $"+{m_offline_reward_config.m_offline_reward.energy_value}";
        offline_reward_popup.bitcoinsText.text = $"+{m_offline_reward_config.m_offline_reward.soft_currency_value}";
        offline_reward_popup.gemsText.text = $"+{m_offline_reward_config.m_offline_reward.hard_currency_value}";
    }

    public void OpenIfActive(Action onFinish = null)
    {
        if (OfflineRewardData.last_exit_time != DateTime.MinValue &&
            (DateTime.Now - OfflineRewardData.last_exit_time) >=
            TimeSpan.FromHours(m_offline_reward_config.m_offline_reward.time_hours))
        {
            this.onFinish = onFinish;
            OpenPopup();
        }
        else
        {
            onFinish?.Invoke();
        }
    }

    private void OpenPopup()
    {
        canvas.gameObject.SetActive(true);
    }

    private void ClosePopup()
    {
        canvas.gameObject.SetActive(false);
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
                parametres["placement"] = "offline_reward";
                parametres["status"] = "failed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "offline_reward");
                break;
            case AdsManager.AdShowResult.Skipped:
                Dictionary<string, object> parametres_1 = new Dictionary<string, object>();
                parametres_1["placement"] = "offline_reward";
                parametres_1["status"] = "canceled";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_1, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "offline_reward");
                break;
            case AdsManager.AdShowResult.Finished:
                Dictionary<string, object> parametres_2 = new Dictionary<string, object>();
                parametres_2["placement"] = "offline_reward";
                parametres_2["status"] = "viewed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_2, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.RewardReceived, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "offline_reward");
                GetReward(3);
                break;
        }
    }
    
    private void GetReward(int multiplier = 1)
    {
        var rewards = new List<RewardValue>();
        rewards.Add(new RewardValue(GlobalEnum.RewardType.energy, m_offline_reward_config.m_offline_reward.energy_value*multiplier));
        rewards.Add(new RewardValue(GlobalEnum.RewardType.bitcoins, m_offline_reward_config.m_offline_reward.soft_currency_value*multiplier));
        rewards.Add(new RewardValue(GlobalEnum.RewardType.gems, m_offline_reward_config.m_offline_reward.hard_currency_value*multiplier));
        
        OfflineRewardData.last_exit_time = DateTime.MinValue;
        m_save_loader.SaveData();
        
        ClosePopup();
        
        m_obtain_rewards_controller.OpenPopup(rewards, onFinish);
    }

    private void OnApplicationFocus(bool hasFocus)
    {
        if (!hasFocus)
        {
            if (OfflineRewardData.last_exit_time == DateTime.MinValue)
            {
                OfflineRewardData.last_exit_time = DateTime.Now;
                m_save_loader.SaveData();
            }
        }
    }
}
