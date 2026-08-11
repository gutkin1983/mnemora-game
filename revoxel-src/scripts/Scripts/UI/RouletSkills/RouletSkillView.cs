using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using I2.Loc;
using UnityEngine.UI;

public class RouletSkillView : MonoBehaviour
{
    [SerializeField] internal RectTransform m_midle_position_skill;
    [SerializeField] internal Localize m_locilize_name_skill;
    [SerializeField] internal Localize m_locilize_description_skill;
    [SerializeField] Animator m_my_animator;
    [SerializeField] internal Button m_frame_button;
    private bool is_action_start = false;
    internal void StartAnimationAction()
    {
        if(!is_action_start)
        {
            is_action_start = true;
            AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.roulette_stop);
            m_my_animator.SetTrigger("action");
        }
    
    }
    internal void StartAnimationIdle()
    {
        //m_my_animator.Rebind();
        is_action_start = false;
        m_my_animator.WriteDefaultValues();
      //  m_my_animator.SetTrigger("idle");
    }
}
