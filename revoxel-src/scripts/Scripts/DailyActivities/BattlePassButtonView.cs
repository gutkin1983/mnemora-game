using I2.Loc;
using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace GameCore.Scripts.Rewards
{
    public class BattlePassButtonView : MonoBehaviour
    {
        [SerializeField] public LocalizationParamsManager seasonTextParams;
        [SerializeField] public TextMeshProUGUI levelText;
        [SerializeField] public Button button;
        [SerializeField] public GameObject notification;
        [SerializeField] public RectTransform barMask;
    }
}