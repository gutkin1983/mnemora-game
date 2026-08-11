using I2.Loc;
using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace GameCore.Scripts.Rewards
{
    public class BattlePassPopup : MonoBehaviour
    {
        [SerializeField] public Button closeButton;
        [SerializeField] public TextMeshProUGUI nameText;
        [SerializeField] public TextMeshProUGUI expText;
        [SerializeField] public TextMeshProUGUI lvlText;
        [SerializeField] public RectTransform barMask;
        [SerializeField] public Button buyPassButton;
        [SerializeField] public Transform itemsContainer;
        [SerializeField] public GameObject buyLevelItem;
        [SerializeField] public Button buyLevelButton;
        [SerializeField] public TextMeshProUGUI buyLevelText;
        [SerializeField] public LocalizationParamsManager timerTextParams;
        [SerializeField] public GameObject rewardsListPopup;
        [SerializeField] public Transform rewardsList;
        [SerializeField] public RectTransform rewardsListBackground;
        [SerializeField] public Transform rewardsListItemsContainer;
        [SerializeField] public Button rewardsListCloseArea;
        [SerializeField] public float rewardsListPositionShift;
        [SerializeField] public GameObject buyPassPopup;
        [SerializeField] public Button buyPassPopupButton;
        [SerializeField] public TextMeshProUGUI buyPassPopupPriceText;
        [SerializeField] public Button buyPassPopupCloseButton;
        [SerializeField] public LocalizationParamsManager buyPassPopupTimerTextParams;
    }
}