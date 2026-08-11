using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class AH_Boss_Tank : PatternAnimators
{

    [Header("Body")]
    [SerializeField] internal string m_name_attack_animation;
    [SerializeField] internal string m_name_idle_animation;
    [SerializeField] internal string m_name_run_animation;
    [SerializeField] internal string m_name__aim_animation;
    [SerializeField] internal Animator m_animator_body;
    [Header("Head")]
    [SerializeField] internal string m_name_idle_legs_animation;
    [SerializeField] internal string m_name_run_legs_animation;
    [SerializeField] internal string m_name_shoot_legs_animation;
    [SerializeField] internal string m_name_aim_legs_animation;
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

    public void AnimationAim()
    {
        m_animator_body.Play(m_name__aim_animation);
        m_animator_legs.Play(m_name_aim_legs_animation);
    }

    public override void AnimationShoot(float speed = 1, Action on_finish = null, bool forced = false)
    {
        m_animator_body.Play(m_name_attack_animation);
        m_animator_legs.Play(m_name_shoot_legs_animation);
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
