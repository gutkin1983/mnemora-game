using System.Collections;
using System.Collections.Generic;
using UnityEngine;

[CreateAssetMenu(fileName = "ArmorBaseConfig",menuName = "Scriptable Object / new ArmorBaseConfig")]
public class ArmorBaseConfig : ScriptableObject
{
    public GlobalEnum.ItemType m_type_armor;
    public int common_hp;
    public int common_hp_deviation;
    public int common_hp_d;
    public int common_hp_d_deviation;
    public int common_max_level;
    public int great_hp;
    public int great_hp_deviation;
    public int great_hp_d;
    public int great_hp_d_deviation;
    public int great_max_level;
    public int rare_hp;
    public int rare_hp_deviation;
    public int rare_hp_d;
    public int rare_hp_d_deviation;
    public int rare_max_level;
    public int epic_hp;
    public int epic_hp_deviation;
    public int epic_hp_d;
    public int epic_hp_d_deviation;
    public int epic_max_level;
    public int legend_hp;
    public int legend_hp_deviation;
    public int legend_hp_d;
    public int legend_hp_d_deviation;
    public int legend_max_level;
    public int upgrade_coin_cost;
    public int upgrade_coin_cost_d;
    public int blueprint_cost;
    public float blueprint_cost_q;
}
