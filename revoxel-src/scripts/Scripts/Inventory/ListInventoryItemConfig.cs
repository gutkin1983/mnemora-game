using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

[CreateAssetMenu(fileName = "New Item", menuName = "Inventory/ItemData", order = 1)]
public class ListInventoryItemConfig : ScriptableObject
{
    public List<RankConfig> m_list_all_rank_configs;
    public List<ItemConfig> m_list_all_items;
}
[Serializable]
public class ItemConfig
{
    public GlobalEnum.IDsItemsEquipment m_id_ammunition_item;
    public Sprite itemSprite;
    public GlobalEnum.ItemType m_item_type_ammunition;
}
[Serializable]
public class RankConfig
{
    public GlobalEnum.RankType m_id_rank_item;
    public Sprite m_sprite_frame;
    public Sprite m_sprite_equp_frame;
}