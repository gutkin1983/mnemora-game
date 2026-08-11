using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class AnimationHandlerTerminator : PatternAnimators
{
    [SerializeField] string name_ilde_animation;
    [SerializeField] string name_run_animation;
    [SerializeField] string name_shoot_animation;
    [SerializeField] Animator m_Body_animator;

    public override void AnimationDeath(Action on_finish, bool reverse)
    {
        on_finish?.Invoke();
    }

    public override void AnimationIdle()
    {
        if (m_current_state_animation != CurrentState.Idle)
        {
            m_Body_animator.Play(name_ilde_animation);
            m_current_state_animation = CurrentState.Idle;
        }
    }

    public override void AnimationRun()
    {
        if (m_current_state_animation != CurrentState.Run)
        {

            m_Body_animator.Play(name_run_animation);
            m_current_state_animation = CurrentState.Run;
        }
    }

    public override void AnimationShoot(float speed = 1, Action on_finish = null, bool forced = false)
    {
        m_Body_animator.Play(name_shoot_animation);
        m_current_state_animation = CurrentState.Shoot;
    }

    public override void AnimationSpecial_1()
    {
      
    }

    public override void AnimationSpecial_2()
    {

    }

    public override void InitAnimationHandlers(Action on_finish)
    {
    }
    public override void PauseAnimations(int value)
    {
        m_Body_animator.speed = value;
    }
}
