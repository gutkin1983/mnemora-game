using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace GameCore.Scripts.Rewards
{
    [ExecuteInEditMode]
    public class RewardItemView : MonoBehaviour
    {
        [SerializeField] public Image cell;
        [SerializeField] public Image icon;
        [SerializeField] public GameObject value_container;
        [SerializeField] public TextMeshProUGUI value_text;
    }
}