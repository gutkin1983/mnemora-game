using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class AH_de902 : PatternAnimators
{
    [Header("Body")]
    [SerializeField] internal string m_name_attack_animation;
    [SerializeField] internal string m_name_idle_animation;
    [SerializeField] internal string m_name_run_animation;
    [SerializeField] internal string m_name_attack_rockets_animation;
    [SerializeField] internal Animator m_animator_body;
    [Header("Legs")]
    [SerializeField] internal string m_name_idle_legs_animation;
    [SerializeField] internal string m_name_run_legs_animation;
    [SerializeField] internal Animator m_animator_legs;
    public override void AnimationDeath(Action on_finish, bool reverse)
    {
        on_finish?.Invoke();
    }

    public override void AnimationIdle()
    {
        m_animator_body.Play(m_name_idle_animation);
        m_animator_legs.Play(m_name_idle_legs_animation);
    }

    public override void AnimationRun()
    {
        m_animator_body.Play(m_name_run_animation);
        m_animator_legs.Play(m_name_run_legs_animation);
    }

    public void AnimationShootRockets()
    {
        m_animator_body.Play(m_name_attack_rockets_animation);
        m_animator_legs.Play(m_name_idle_legs_animation);
    }

    public override void AnimationShoot(float speed = 1, Action on_finish = null, bool forced = false)
    {
        m_animator_body.Play(m_name_attack_animation);
        m_animator_legs.Play(m_name_idle_legs_animation);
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
        m_animator_body.speed = value;
        m_animator_legs.speed = value;
    }
}
