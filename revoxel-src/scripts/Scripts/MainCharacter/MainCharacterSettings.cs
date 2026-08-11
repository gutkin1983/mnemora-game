using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

public class MainCharacterSettings : MonoBehaviour
{
    public bool is_in_runtime = true;
    [Header("PLAYER")]
    public float m_speed_run = 12;
    public float m_death_zone_joystick = 0.2f;
    public float m_angular_speed = 30f;
    public float m_max_distance_aim =6f;
    public float m_speed_run_animation = 1f;
    public float m_aim_sensitivity_movement = 1f;
    public float aim_offset_y = 0f;
    public float m_vertical_joystick_speed = 1f;
    [Header("SHOOTING")]
    public float attack_per_second_multiplier = 2;
    public float speed_bullet_multiplier = 1;
    public float time_shaking_enemy = 0.5f;
    public float intensitive_shaking = 5;
    [Header("CAMERA")]
    public float m_offset_vertical = 54.4f;
    public float m_border_limitation_up = -66.8f;
    public float m_border_limitation_down = -86.6f;

    [Header("ROULET")]
    public float time_stop_multiplier = 1f;
    public float speed_rolling = 0.1f;

    [Header("OTHER")]
    public Color m_color_attack_enemy_effect;

    private GameMechanicController m_game_controller;
    private MainCharacter m_main_character;
    internal bool is_pass = false;
    public event Action on_finish_init;
    private bool is__was_init = false;
    private float default_offset_camera = 0;
    internal float current_offset_camera = 0;
    private void Start()
    {
        default_offset_camera = m_border_limitation_up;
        m_game_controller = FindObjectOfType<GameMechanicController>();
        m_game_controller.m_current_settings = this;
    }

    internal void ChangeOffsetCameraUP(float value,bool is_decrease = true)
    {
        if(is_decrease)
        {
            m_border_limitation_up -= value;
        }
        else
        {
            m_border_limitation_up = default_offset_camera;
        }
       
    }

    private void Update()
    {
        if(m_game_controller!=null)
        {
            if(m_game_controller.IsLevelInitAndReady || is_pass)
            {
                if (m_main_character == null)
                {
                    m_main_character = FindObjectOfType<MainCharacter>();
                }
                else
                {
                    m_main_character.m_summary_speed = m_speed_run;
                    m_main_character.m_angular_speed = m_angular_speed;
                    m_main_character.death_zone_joystick = m_death_zone_joystick;
                    m_main_character.aim_max_distance = m_max_distance_aim;
                    m_main_character.m_speed_run_animation = m_speed_run_animation;
                    m_main_character.aim_sensitivity_movement = m_aim_sensitivity_movement;
                    m_main_character.aim_offset_y = aim_offset_y;
                    //m_main_character.vertical_speed_joystick_multiplier = m_vertical_joystick_speed;
                    m_game_controller.m_offset_vertical = m_offset_vertical;
                    m_game_controller.m_border_limitation_down = m_border_limitation_down;
                    m_game_controller.m_border_limitation_up = m_border_limitation_up;
                    m_game_controller.m_color_rim_effect_on_enemies = m_color_attack_enemy_effect;
                    //m_main_character.m_multiplier_attack_per_second = attack_per_second_multiplier;
                    m_main_character.m_multiplier_bullet_speed = speed_bullet_multiplier;
                    m_game_controller.intensitive_shaking = intensitive_shaking;
                    m_game_controller.time_shaking_enemy = time_shaking_enemy;
                    if(m_game_controller.m_roulet_controller)
                    {
                        m_game_controller.m_roulet_controller.time_stop_multiplier = time_stop_multiplier;
                        m_game_controller.m_roulet_controller.speed_rolling = speed_rolling;
                    }
                    if(!is__was_init)
                    {
                        is__was_init = true;
                        on_finish_init?.Invoke();
                    }
                  
                }

            }
        }
      
    }
}
