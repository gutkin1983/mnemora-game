using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

[CreateAssetMenu(fileName = "ScrollDataConfig",menuName = "Inventory/SlotData",order = 3)]
public class ConfigScrollData : ScriptableObject
{
    public List<ScrollDataConfig> m_listScrollsData;
}
[Serializable]
public class ScrollDataConfig
{
    public GlobalEnum.ScrollType m_scrollType;
    public string m_scroll_Description;
    public string m_scroll_Name;
}