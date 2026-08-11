using System.Collections.Generic;
using TMPro;
using UnityEngine;
using UnityEngine.Serialization;
using UnityEngine.UI;

namespace GameCore.Scripts.Rewards
{
    public class DailyQuestsPopup : MonoBehaviour
    {
        [SerializeField] public Button closeButton;
        [SerializeField] public Button closeArea;
        [SerializeField] public TextMeshProUGUI expText;
        [SerializeField] public RectTransform barMask;
        [SerializeField] public List<DailyQuestChestView> chestViews;
        [SerializeField] public Transform itemsContainer;
        [SerializeField] public Button dailyRewardsButton;
        [SerializeField] public GameObject dailyRewardsNotification;
    }
}