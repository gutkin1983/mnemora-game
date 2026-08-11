using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace GameCore.Scripts.Rewards
{
    public class DailyQuestChestView : MonoBehaviour
    {
        [SerializeField] public GameObject closed_sprite;
        [SerializeField] public GameObject opened_sprite;
        [SerializeField] public Button button;
        [SerializeField] public TextMeshProUGUI expText;
        [SerializeField] public Animator active_animator;
    }
}