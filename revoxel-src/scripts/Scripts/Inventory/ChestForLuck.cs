using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

[CreateAssetMenu(fileName = "ChestForLuck", menuName = "ChestForLuck", order = 5)]
public class ChestForLuck : ScriptableObject
{
    public LuckChest m_luckChest_config;
}

[Serializable]
public class LuckChest
{
    public int m_bitCoin_cost;
    public int m_blurprint_KnowledgeBook;
    public int m_blurprint_Weapon;
    public int m_free_Revival;
    public Sprite m_BitCoinSprite;
    public Sprite m_KnowledgeBookSprite;
    public Sprite m_WeaponSprite;
    public Sprite m_RevivalSprite;
}