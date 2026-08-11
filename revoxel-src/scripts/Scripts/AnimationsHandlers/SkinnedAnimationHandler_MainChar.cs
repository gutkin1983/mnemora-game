using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;
using VoxelImporter;

public class SkinnedAnimationHandler_MainChar : AnimationHandler_MainChar
{

    public override void InitAnimationHandlers(Action on_finish)
    {
        m_animations_handler.InitializeAnimationHandler(on_finish);
    }

    public override void AnimationIdle()
    {
        m_animations_handler.PlayIdleStatesSkinned();
    }

    public override void AnimationRun()
    {
        m_animations_handler.PlayRunStatesSkinned();
    }

    public override void AnimationRun(float speed)
    {
        m_animations_handler.PlayRunStatesSkinned(speed);
    }

    public override void AnimationShoot(float speed = 1, Action on_finish = null, bool forced = false)
    {
        m_animations_handler.PlayShootStateSkinned(speed);
    }
    
    public override void AnimationIdleShoot(float speed = 1, Action on_finish = null)
    {
        m_animations_handler.PlayShootIdleStateSkinned(speed);
    }

    public override void AnimationSpecial_1()
    {
    }

    public override void AnimationSpecial_2()
    {
    }

    public override void AnimationDeath(Action on_finish, bool revers = false)
    {
        if (!revers)
        {
            m_animations_handler.AnimationDeath();
            StartCoroutine(WaitDeath(on_finish));
        }
        else
        {
            m_animations_handler.PlayIdleStatesSkinned();
            on_finish?.Invoke();
        }
    }

    IEnumerator WaitDeath(Action on_finish)
    {
        yield return new WaitForSeconds(1.5f);
        on_finish?.Invoke();
    }

    public override void PauseAnimations(int value)
    {
      //  m_animations_handler.m_list_current_equiped_parts.ForEach(x => x.m_my_animator.speed = value);
    }

}
