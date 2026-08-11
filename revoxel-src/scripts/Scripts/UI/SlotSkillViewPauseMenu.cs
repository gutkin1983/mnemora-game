using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

public class SlotSkillViewPauseMenu : MonoBehaviour
{
    [SerializeField] internal GlobalEnum.ActiveAbilities m_id_ability;
    [SerializeField] Image m_my_image;

    internal void SetSlot(Sprite sprite)
    {
        m_my_image.sprite = sprite;
    }
}
