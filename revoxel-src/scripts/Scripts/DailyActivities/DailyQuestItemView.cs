using TMPro;
using UnityEngine;
using UnityEngine.Serialization;
using UnityEngine.UI;
using I2.Loc;

namespace GameCore.Scripts.Rewards
{
    public class DailyQuestItemView : MonoBehaviour
    {
        [SerializeField] public Button gotoButton;
        [SerializeField] public Button takeButton;
        [SerializeField] public GameObject doneButton;
        [SerializeField] public TextMeshProUGUI descriptionText;
        [SerializeField] public TextMeshProUGUI expText;
        [SerializeField] public TextMeshProUGUI barText;
        [SerializeField] public RectTransform barMask;
        [SerializeField] public Localize descriptionLocalize;
    }
}