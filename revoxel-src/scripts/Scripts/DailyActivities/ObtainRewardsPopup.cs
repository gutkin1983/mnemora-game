using I2.Loc;
using UnityEngine;
using UnityEngine.UI;

namespace GameCore.Scripts.Rewards
{
    public class ObtainRewardsPopup : MonoBehaviour
    {
        [SerializeField] public Button closeArea;
        [SerializeField] public Localize nameLocalize;
        [SerializeField] public Transform itemsContainer;
        [SerializeField] public Transform effectsContainer;
    }
}