using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

[CreateAssetMenu(fileName = "DismantleConfig", menuName = "DismantleConfig", order = 4)]
public class ConfigDismantle : ScriptableObject
{
    // Start is called before the first frame update
    public List<DismantleConfig> m_dismantleConfigs;
}
[Serializable]
public class DismantleConfig
{
    public GlobalEnum.ItemType equipment_type;
    public int soft_currency_common;
    public int soft_currency_great;
    public int soft_currency_rare;
    public int soft_currency_epic;
    public int soft_currency_legend;
    public GlobalEnum.ScrollType blueprint_type;
    public int blueprint_count_common;
    public int blueprint_count_great;
    public int blueprint_count_rare;
    public int blueprint_count_epic;
    public int blueprint_count_legend;
}