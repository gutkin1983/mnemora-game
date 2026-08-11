using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

[CreateAssetMenu(fileName = "New Item", menuName = "Inventory/ScrollsData", order = 2)]
public class ListInventoryScrollsConfig : ScriptableObject
{
    public List<ScrollConfig> m_list_all_scrolls;
}
[Serializable]
public class ScrollConfig
{
    public GlobalEnum.IDsScrollsEquipment m_id_scrolls_item;
    public Sprite itemSprite;
    public Sprite frameSprite;
    public GlobalEnum.ScrollType m_item_type_scrolls;
}