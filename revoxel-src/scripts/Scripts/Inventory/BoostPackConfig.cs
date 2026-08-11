using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

[CreateAssetMenu(fileName = "BoostPackConfig", menuName = "BoostPackConfig", order = 6)]
public class BoostPackConfig : ScriptableObject
{
    public BoostPackPopUp m_BoostPack_config;
}

[Serializable] public class BoostPackPopUp
{
    public int m_commonKey;
    public int m_hardCoin;
    public int m_bitCoin;
    public int m_free_Revival;
    // public int m_blurprint_KnowledgeBook;
    // public int m_blurprint_Weapon;
    // public int m_blurprint_Head;
    // public int m_blurprint_Body;
    // public int m_blurprint_Legs;

    //   public GlobalEnum.IDsItemsEquipment m_clothes_id;
    //   public GlobalEnum.RankType m_clothes_rank;
    //   public int m_clothes_level_item;

    public int m_weapon_Count;
    public GlobalEnum.IDsItemsEquipment m_weapon_id;
    public GlobalEnum.RankType m_weapon_rank;
    public int m_weapon_level_item;
}
