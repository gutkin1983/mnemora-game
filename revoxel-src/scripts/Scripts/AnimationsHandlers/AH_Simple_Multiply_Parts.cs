using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

public class AH_Simple_Multiply_Parts : PatternAnimators
{
    [Header("Body")]
    [SerializeField] internal string m_name_attack_animation;
    [SerializeField] internal string m_name_idle_animation;
    [SerializeField] internal string m_name_run_animation;
    [SerializeField] internal string m_name_special_animation_1;
    [SerializeField] internal string m_name_special_animation_2;
    [SerializeField] internal string m_name_death_animation;
    [SerializeField] internal Animator m_animator_main;

    [Header("Hands")]
    [SerializeField] internal string m_name_hands_attack_animation;
    [SerializeField] internal string m_name_hands_idle_animation;
    [SerializeField] internal string m_name_hands_run_animation;
    [SerializeField] internal string m_name_hands_special_animation_1;
    [SerializeField] internal string m_name_hands_special_animation_2;
    [SerializeField] internal string m_name_hands_death_animation;
    [SerializeField] internal Animator m_animator_hands;

    [Header("Legs")]
    [SerializeField] internal string m_name_legs_attack_animation;
    [SerializeField] internal string m_name_legs_idle_animation;
    [SerializeField] internal string m_name_legs_run_animation;
    [SerializeField] internal string m_name_legs_special_animation_1;
    [SerializeField] internal string m_name_legs_special_animation_2;
    [SerializeField] internal string m_name_legs_death_animation;
    [SerializeField] internal Animator m_animator_legs;

    public override void AnimationDeath(Action on_finish, bool reverse)
    {
        if (m_name_death_animation != "")
        {
            StartCoroutine(DeathAnimationSwitching(on_finish));
        }
        else on_finish?.Invoke();
    }

    private IEnumerator DeathAnimationSwitching(Action on_finish)
    {
        m_animator_main.Play(m_name_death_animation);
        m_animator_legs.Play(m_name_legs_death_animation);
        m_animator_hands.Play(m_name_hands_death_animation);
        float timer = 0;

        while (!m_animator_main.GetCurrentAnimatorStateInfo(0).IsName(m_name_death_animation))
        {
            m_animator_main.Play(m_name_death_animation);
            m_animator_legs.Play(m_name_legs_death_animation);
            m_animator_hands.Play(m_name_hands_death_animation);
            yield return null;
        }
        while (m_animator_main.GetCurrentAnimatorStateInfo(0).normalizedTime < 0.9f && timer < m_animator_main.GetCurrentAnimatorStateInfo(0).length)
        {
            timer += Time.deltaTime;
            yield return null;
        }
        yield return new WaitForSeconds(1f);
        on_finish?.Invoke();
        yield return null;
    }

    public override void AnimationIdle()
    {
        if (m_current_state_animation != CurrentState.Idle)
        {
            m_animator_main.Play(m_name_idle_animation);
            if(m_animator_hands)
                m_animator_hands.Play(m_name_hands_idle_animation);
            if (m_animator_legs)
                m_animator_legs.Play(m_name_legs_idle_animation);
            m_current_state_animation = CurrentState.Idle;
        }
    }

    public override void AnimationRun()
    {
        if (m_current_state_animation != CurrentState.Run)
        {

            m_animator_main.Play(m_name_run_animation);
            if (m_animator_hands)
                m_animator_hands.Play(m_name_hands_run_animation);
            if (m_animator_legs)
                m_animator_legs.Play(m_name_legs_run_animation);
            m_current_state_animation = CurrentState.Run;
        }
    }

    public override void AnimationShoot(float speed = 1, Action on_finish = null, bool forced = false)
    {
        if (forced || m_current_state_animation != CurrentState.Shoot)
        {
            m_animator_main.Play(m_name_attack_animation);
            m_animator_main.SetFloat("speed_attack", speed);
            if (m_animator_hands)
            {
                m_animator_hands.Play(m_name_hands_attack_animation);
                m_animator_hands.SetFloat("speed_attack", speed);
            }
              
            if (m_animator_legs)
            {
                m_animator_legs.Play(m_name_legs_attack_animation);
                m_animator_legs.SetFloat("speed_attack", speed);
            }
              

            m_current_state_animation = CurrentState.Shoot;
        }
    }

    public override void AnimationSpecial_1()
    {
        if (m_current_state_animation != CurrentState.Special)
        {
            m_animator_main.Play(m_name_special_animation_1);
            if (m_animator_hands)
                m_animator_hands.Play(m_name_hands_special_animation_1);
            if (m_animator_legs)
                m_animator_legs.Play(m_name_legs_special_animation_1);
            m_current_state_animation = CurrentState.Special;
        }
    }

    public override void AnimationSpecial_2()
    {
        if (m_current_state_animation != CurrentState.Special_2)
        {
            m_animator_main.Play(m_name_special_animation_2);
            if (m_animator_hands)
                m_animator_hands.Play(m_name_hands_special_animation_2);
            if (m_animator_legs)
                m_animator_legs.Play(m_name_legs_special_animation_2);
            m_current_state_animation = CurrentState.Special_2;
        }
    }

    public override void InitAnimationHandlers(Action on_finish)
    {

    }
    public override void PauseAnimations(int value)
    {
        m_animator_main.speed = value;
        if (m_animator_hands)
            m_animator_hands.speed = value;
        if (m_animator_legs)
            m_animator_legs.speed = value;
    }
}
