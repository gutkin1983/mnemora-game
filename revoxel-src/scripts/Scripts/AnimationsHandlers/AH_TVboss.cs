using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class AH_TVboss : PatternAnimators
{

    [SerializeField] internal string m_name_face_1_animation;
    [SerializeField] internal string m_name_face_2_animation;
    [SerializeField] internal string m_name_face_3_animation;
    [SerializeField] internal string m_name_face_4_animation;
    [SerializeField] internal string m_name_face_5_animation;
    [SerializeField] internal string m_name_face_6_animation;
    [SerializeField] internal string m_name_face_minion_animation_1;
    [SerializeField] internal string m_name_face_minion_animation_2;
    [SerializeField] internal string m_name_face_minion_animation_3;
    [SerializeField] internal string m_name_angry_animation;
    [SerializeField] internal string m_name_interference_animation;
    [SerializeField] internal string m_name_attack_animation;
    [SerializeField] internal Animator m_animator_body;
    private List<string> m_list_names_faces_animations;
    private List<string> m_list_names_minions_animations;
    private void Awake()
    {
        SetListNames();
        SetListNamesMinions();
    }

    private void SetListNames()
    {
        m_list_names_faces_animations = new List<string>
        {
            m_name_face_1_animation,
            m_name_face_2_animation,
            m_name_face_3_animation,
            m_name_face_4_animation,
            m_name_face_5_animation,
            m_name_face_6_animation
        };
    }


    private void SetListNamesMinions()
    {
        m_list_names_minions_animations = new List<string>
        {
            m_name_face_minion_animation_1,
            m_name_face_minion_animation_2,
            m_name_face_minion_animation_3
        };
    }

    public void RandomFaceAnimtaion()
    {
        int random_index = UnityEngine.Random.Range(0, m_list_names_faces_animations.Count);
        m_animator_body.Play(m_list_names_faces_animations[random_index]);
        m_list_names_faces_animations.Remove(m_list_names_faces_animations[random_index]);
        m_list_names_faces_animations.TrimExcess();
        if (m_list_names_faces_animations.Count < 1)
            SetListNames();
    }

    public void RandomMinionScreenAnimtaion()
    {
        int random_index = UnityEngine.Random.Range(0, m_list_names_minions_animations.Count);
        m_animator_body.Play(m_list_names_minions_animations[random_index]);
        m_list_names_minions_animations.Remove(m_list_names_minions_animations[random_index]);
        m_list_names_minions_animations.TrimExcess();
        if (m_list_names_minions_animations.Count < 1)
            SetListNamesMinions();
    }

    public void PlayMinionScreenAnimation(string name_animation)
    {
        m_animator_body.Play(name_animation);
    }

    public void InterferenceAnimation()
    {
        m_animator_body.Play(m_name_interference_animation);
    }

    public void AngryAnimation()
    {
        m_animator_body.Play(m_name_angry_animation);
    }

    public void AttackAnimation()
    {
        m_animator_body.Play(m_name_attack_animation);
    }

    public override void AnimationDeath(Action on_finish, bool reverse)
    {
        on_finish?.Invoke();
    }

    public override void AnimationIdle()
    {
        m_animator_body.Play(m_name_interference_animation);
    }

    public override void AnimationRun()
    {
        m_animator_body.Play(m_name_angry_animation);
    }

    public override void AnimationShoot(float speed = 1, Action on_finish = null, bool forced = false)
    {
        m_animator_body.Play(m_name_attack_animation);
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
    }
}
