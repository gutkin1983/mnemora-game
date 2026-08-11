using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

[CreateAssetMenu(fileName = "Enemies Balance Config", menuName = "Scriptable Object/ new EnemiesBalanceConfig")]
public class EnemiesBalanceConfig : ScriptableObject
{
    public List<EnemyParametres> m_enemies_balance;
}

[Serializable]
public class EnemyParametres
{
    public GlobalEnum.IDs_NPC name;
    public GlobalEnum.Type_NPC type;
    public GlobalEnum.Attack_Type_NPC attack_type;
    public int damage;
    public float damage_d;
    public int health;
    public int health_d;
    public float reload;
    public float reload_min;
    public float reload_max;
    public float bullet_speed;
    public int count_bullet;
    public float aiming_time;
    public string visual_aiming;
    public int reward_bitcoin;
    public int reward_bitcoin_d;
    public float reward_equipment_chance;
    public int xp;
    public int xp_d;
    public float reward_heart_chance;
    public int amount_hearts;
    public float no_collision_timer;
    public int collision_damage;
    public float speed_run;
    public string shake;
    public float value_1;
    public float value_2;
    public float value_3;
    public float value_4;
}

