using UnityEngine;
using UnityEngine.UI;

namespace GameCore.Scripts.Rewards
{
    public class DailyRewardDayView : MonoBehaviour
    {
        [SerializeField] public Image background;
        [SerializeField] public GameObject effect_complete;
        [SerializeField] public GameObject effect_current;
        [SerializeField] public GameObject effect_ad;
        [SerializeField] public Button button;
        [SerializeField] public Transform items_container;
    }
}