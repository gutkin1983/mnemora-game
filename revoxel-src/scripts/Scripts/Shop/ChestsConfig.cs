using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;
[CreateAssetMenu(fileName = "ChestConfig", menuName = "ChestsConfig")]
public class ChestsConfig : ScriptableObject
{
    public List<ChestConfig> m_list_ChestsConfig;
}
[Serializable]
public class ChestConfig
{
    public GlobalEnum.RankType m_chestRankType;
    public float m_DropChanceCommon;
    public float m_DropChanceGreat;
    public float m_DropChanceRare;
    public float m_DropChanceEpic;
    public GlobalEnum.IDsItemsEquipment m_id_ammunition_item;
}