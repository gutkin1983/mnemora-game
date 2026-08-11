using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using Newtonsoft.Json;
public class ItemSlotAmmunition : ItemSlot
{
    [SerializeField] internal GlobalEnum.IDsItemsEquipment m_id_ammunition_item;
    [SerializeField] internal Sprite itemSprite;
    [SerializeField] internal Sprite frameSprite;
    [SerializeField] internal GlobalEnum.ItemType m_item_type_ammunition;
    [SerializeField] internal GlobalEnum.RankType m_rank;
    [SerializeField] internal int m_level_item;
    [SerializeField] internal int m_base_deviation;
    [SerializeField] internal int m_level_deviation;
    [SerializeField] internal bool fromEqipFlag;
    [SerializeField] internal bool m_isDismantle;
    [SerializeField] internal bool m_isNotificate = true;
    [SerializeField] internal InventorySlotView m_my_inventory_slot_View;

    internal InvetoryBag m_my_bag_controller;
    internal ForgeBag m_my_Forge_bag_controller;
    private bool is_view_on;
    internal void LoadView()
    {
        m_my_inventory_slot_View.ConfigureView(this);
    }

    public bool SetView
    {
        get => is_view_on;
        set
        {
            is_view_on = value;
            m_my_inventory_slot_View.gameObject.SetActive(value);
        }
    }

    public void CopyDataEqip(ItemSlotAmmunition item)
    {
        m_id_ammunition_item = item.m_id_ammunition_item;
        itemSprite=item.itemSprite;
        frameSprite=item.frameSprite;
        m_item_type_ammunition=item.m_item_type_ammunition;
        m_rank=item.m_rank;
        m_level_item = item.m_level_item;
        m_base_deviation = item.m_base_deviation;
        m_level_deviation = item.m_level_deviation;
        m_my_id_string = item.m_my_id_string;
        fromEqipFlag = item.fromEqipFlag;

    }
}