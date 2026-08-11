using I2.Loc;
using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace GameCore.Scripts.Rewards
{
    public class OfflineRewardPopup : MonoBehaviour
    {
        [SerializeField] public Button getButton;
        [SerializeField] public Button adsButton;
        [SerializeField] public TextMeshProUGUI energyText;
        [SerializeField] public TextMeshProUGUI bitcoinsText;
        [SerializeField] public TextMeshProUGUI gemsText;
    }
}