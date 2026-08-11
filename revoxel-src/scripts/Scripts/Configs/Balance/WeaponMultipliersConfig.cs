using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

[CreateAssetMenu(fileName = "Weapon Multipliers Config", menuName = "Scriptable Object/ new WeaponMultipliersConfig")]
public class WeaponMultipliersConfig : ScriptableObject
{
    public GlobalEnum.IDsItemsEquipment m_weapon_id;
    public GlobalEnum.AbilityAttackWeapon ability_type;
    public float ability_value_1;
    public float ability_value_2;
    public float damage_multiplier;
    public float bullet_speed_multiplier;
    public float atack_speed_multiplier;
    public GlobalEnum.ProjectilePushType push;
    public float damage_range;
    public float damage_melee;
    public float damage_flying;
    public float damage_turret;
    public float damage_grenader;
    public float damage_boss;
    public float chance_critical_damage;
    public float critical_damage_multiplier;
    public float minimum_enemy_hp_for_crit;
    public string term_name_weapon;
    public string term_description_weapon;
    public GameObject m_prefab_projectile;
    public GameObject m_prefab_fx_shoot;
    public GameObject m_prefab_fx_collision;
    public float m_animation_length;
    public float m_multiplier_animation;
    public float m_multiplier_speed_animation;
    public float m_multiplier_first_shot_speed_animation;
    public bool m_can_crit;
    public bool m_can_multihit;
}

