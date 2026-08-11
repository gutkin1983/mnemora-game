using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;
using VoxelImporter;

public class AnimationHandler_MainChar : PatternAnimators
{
    public bool is_voxel_animations = true;
    [SerializeField] internal PlayerAnimationsHandler m_animations_handler;

    public override void InitAnimationHandlers(Action on_finish)
    {
        m_animations_handler.InitializeAnimationHandler(on_finish);
    }

    public override void AnimationIdle()
    {
        m_animations_handler.m_list_current_equiped_parts.ForEach(x =>
        {
            x.m_my_animator.Play(x.m_name_idle_state);
        });
    }

    public override void AnimationRun()
    {
        m_animations_handler.m_list_current_equiped_parts.ForEach(x =>
        {
            x.m_my_animator.Play(x.m_name_run_state);
        });
    }

    public override void AnimationRun(float speed)
    {
        m_animations_handler.m_list_current_equiped_parts.ForEach(x =>
        {
            x.m_my_animator.Play(x.m_name_run_state);
            if (is_voxel_animations)
                x.m_my_animator.speed = speed;
           // else x.m_my_animator.SetFloat("speed_run", speed);
        });
    }

    public override void AnimationShoot(float speed = 1, Action on_finish = null, bool forced = false)
    {
        m_animations_handler.m_list_current_equiped_parts.ForEach(x =>
        {
            x.m_my_animator.Play(x.m_name_shoot_state);
            if(x.m_type_item == GlobalEnum.ItemType.weapon)
            x.m_my_animator.SetFloat("SpeedShooting", speed);
        });
    }
    
    public virtual void AnimationIdleShoot(float speed = 1, Action on_finish = null)
    {
        m_animations_handler.m_list_current_equiped_parts.ForEach(x =>
        {
            x.m_my_animator.Play(x.m_name_shoot_idle_state);
            if(x.m_type_item == GlobalEnum.ItemType.weapon)
                x.m_my_animator.SetFloat("SpeedShooting", speed);
        });
    }

    internal void SetPauseAnimationShoot(float value)
    {
        m_animations_handler.m_weapon_animator.SetFloat("SpeedShooting", value);
    }

    public override void AnimationSpecial_1()
    {
    }

    public override void AnimationSpecial_2()
    {
    }

    public override void AnimationDeath(Action on_finish, bool revers = false)
    {
        if(!revers)
        {
            m_animations_handler.EnableVisualCharacter(false);
            m_animations_handler.m_fake_death_object.SetActive(true);
            VoxelObjectExplosion vox = m_animations_handler.m_fake_death_object.GetComponent<VoxelObjectExplosion>();
            // vox.SetExplosionCenter(vox.transform.worldToLocalMatrix.MultiplyPoint3x4(Vector3.one));
            vox.ExplosionPlay(2, on_finish);
        }
        else
        {
            m_animations_handler.m_fake_death_object.SetActive(true);
            VoxelObjectExplosion vox = m_animations_handler.m_fake_death_object.GetComponent<VoxelObjectExplosion>();
            // vox.SetExplosionCenter(vox.transform.worldToLocalMatrix.MultiplyPoint3x4(Vector3.one));
            vox.ExplosionReversePlay(2, () => 
            { 
                m_animations_handler.m_fake_death_object.SetActive(false);
                m_animations_handler.EnableVisualCharacter(true);
                on_finish?.Invoke();
            });
        }
    }

    public void EnableVisual(bool value)
    {
        m_animations_handler.EnableVisualCharacter(value);
    }

    public override void PauseAnimations(int value)
    {
        m_animations_handler.m_list_current_equiped_parts.ForEach(x => x.m_my_animator.speed = value);
    }
}
