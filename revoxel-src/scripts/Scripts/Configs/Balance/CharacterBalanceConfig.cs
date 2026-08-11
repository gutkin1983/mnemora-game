using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

[CreateAssetMenu(fileName = "Character Balance Config", menuName = "Scriptable Object/ new CharacterBalanceConfig")]
public class CharacterBalanceConfig : ScriptableObject
{
    public List<CharacteConfig> m_characters;
}

[Serializable]
public class CharacteConfig
{
    public GlobalEnum.TypeCharacter m_character;
    public int damage;
    public int damage_d;
    public int health;
    public int health_d;
    public int critical_damage_percent;
    public int envasion_percent;
    public int unlock_stats;
    public int upgrade_coin_cost;   
    public int upgrade_coin_cost_d;
    public int upgrade_book_cost;
    public float upgrade_book_cost_q;
    public int max_ingame_level;
}
