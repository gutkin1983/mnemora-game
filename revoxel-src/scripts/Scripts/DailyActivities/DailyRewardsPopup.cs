using System.Collections.Generic;
using I2.Loc;
using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace GameCore.Scripts.Rewards
{
    public class DailyRewardsPopup : MonoBehaviour
    {
        [SerializeField] public Button closeButton;
        [SerializeField] public Button closeArea;
        [SerializeField] public List<DailyRewardDayView> dayViews;
        [SerializeField] public GameObject infoAds;
        [SerializeField] public LocalizationParamsManager timerI2Params;
        [SerializeField] public Button dailyQuestsButton;
        [SerializeField] public GameObject dailyQuestsNotification;
    }
    
    
}