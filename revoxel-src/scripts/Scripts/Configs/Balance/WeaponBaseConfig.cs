using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

[CreateAssetMenu(fileName = "Weapon Base Config", menuName = "Scriptable Object/ new WeaponBaseConfig")]
public class WeaponBaseConfig : ScriptableObject
{
    public int common_damage;
    public int common_damage_deviation;
    public int common_damage_d;
    public int common_damage_d_deviation;
    public int common_max_level;
    public int great_damage;
    public int great_damage_deviation;
    public int great_damage_d;
    public int great_damage_d_deviation;
    public int great_max_level;
    public int rare_damage;
    public int rare_damage_deviation;
    public int rare_damage_d;
    public int rare_damage_d_deviation;
    public int rare_max_level;
    public int epic_damage;
    public int epic_damage_deviation;
    public int epic_damage_d;
    public int epic_damage_d_deviation;
    public int epic_max_level;
    public int legend_damage;
    public int legend_damage_deviation;
    public int legend_damage_d;
    public int legend_damage_d_deviation;
    public int legend_max_level;
    public int bullet_speed;
    public int atack_speed;
    public int upgrade_coin_cost;
    public int upgrade_coin_cost_d;
    public int blueprint_weapon_cost;
    public float blueprint_weapon_cost_q;
}


