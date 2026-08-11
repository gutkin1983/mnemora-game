using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using System;

public class CurrentEqipment : MonoBehaviour
{
    [SerializeField] internal GlobalEnum.ItemType m_type_item;
    [SerializeField] internal TypeHeadInventory typeHeadInventory;
    [SerializeField] internal TypeWeaponInventory typeWeaponInventory;
    [SerializeField] internal TypeBodyInventory typeBodyInventory;
    [SerializeField] internal TypeLegsInventory typeLegsInventory;
    [SerializeField] private InvetoryBag m_inventory_bag_controller;
    internal List<ItemSlotAmmunition> m_list_current_eqipment = new List<ItemSlotAmmunition>();
    public event Action on_item_equiped;

    public void EquipItem(ItemSlotAmmunition itemSlotAmmunition, bool isRestore)  
    {
        m_type_item = itemSlotAmmunition.m_item_type_ammunition;
        if (m_type_item == GlobalEnum.ItemType.head)
        {
            if (typeHeadInventory.m_id_ammunition_item != GlobalEnum.IDsItemsEquipment.empty && !isRestore)
            {
                ReturnItemToBag(typeHeadInventory);
            }
            typeHeadInventory.CopyDataEqip(itemSlotAmmunition);
            typeHeadInventory.GetComponent<CurEqipItem>().EqipIntoSlot(itemSlotAmmunition,
                () =>
                {
                    typeHeadInventory.m_id_ammunition_item = GlobalEnum.IDsItemsEquipment.empty;
                }); 
        }
        else if (m_type_item == GlobalEnum.ItemType.body)
        {
            if (typeBodyInventory.m_id_ammunition_item != GlobalEnum.IDsItemsEquipment.empty && !isRestore)
            {
                ReturnItemToBag(typeBodyInventory);
            }
            typeBodyInventory.CopyDataEqip(itemSlotAmmunition);
            typeBodyInventory.GetComponent<CurEqipItem>().EqipIntoSlot(itemSlotAmmunition,
                 () => typeBodyInventory.m_id_ammunition_item = GlobalEnum.IDsItemsEquipment.empty);
        }
        else if (m_type_item == GlobalEnum.ItemType.legs)
        {
            if (typeLegsInventory.m_id_ammunition_item != GlobalEnum.IDsItemsEquipment.empty && !isRestore)
            {
                ReturnItemToBag(typeLegsInventory);
            }
            typeLegsInventory.CopyDataEqip(itemSlotAmmunition);
            typeLegsInventory.GetComponent<CurEqipItem>().EqipIntoSlot(itemSlotAmmunition,
                () => typeLegsInventory.m_id_ammunition_item = GlobalEnum.IDsItemsEquipment.empty);
        }
        else if (m_type_item == GlobalEnum.ItemType.weapon)
        {
            if (typeWeaponInventory.m_id_ammunition_item != GlobalEnum.IDsItemsEquipment.empty && !isRestore)
            {
                ReturnItemToBag(typeWeaponInventory);
            }
            typeWeaponInventory.CopyDataEqip(itemSlotAmmunition);
            typeWeaponInventory.GetComponent<CurEqipItem>().EqipIntoSlot(itemSlotAmmunition,
                () => typeWeaponInventory.m_id_ammunition_item = GlobalEnum.IDsItemsEquipment.empty);
        }
        
        OnItemDeequiped();

    }
    internal void OnItemDeequiped()
    {
        on_item_equiped?.Invoke();
    }
    internal void ReturnItemToBag(ItemSlotAmmunition item_for_return)
    {
        ItemSlotAmmunition item_ = new ItemSlotAmmunition();
        item_.CopyDataEqip(item_for_return);
        m_inventory_bag_controller.ReturnToBagAmunitionItem(item_);
    }
    internal void SetListCurrentEquipment()
    {
        m_list_current_eqipment.Clear();
        m_list_current_eqipment.Add(typeBodyInventory);
        m_list_current_eqipment.Add(typeHeadInventory);
        m_list_current_eqipment.Add(typeLegsInventory);
        m_list_current_eqipment.Add(typeWeaponInventory);
    }
    public void ClearListCurrentEquipment()
    {
        m_list_current_eqipment.Clear();
    }
    public void CleanCurrentSlots()
    {
        typeHeadInventory.m_id_ammunition_item = GlobalEnum.IDsItemsEquipment.empty;
        typeHeadInventory.m_my_id_string = "";
        typeHeadInventory.gameObject.GetComponent<CurEqipItem>().ButtonSetOff();
        typeWeaponInventory.m_id_ammunition_item = GlobalEnum.IDsItemsEquipment.empty;
        typeWeaponInventory.m_my_id_string = "";
        typeWeaponInventory.gameObject.GetComponent<CurEqipItem>().ButtonSetOff();
        typeBodyInventory.m_id_ammunition_item = GlobalEnum.IDsItemsEquipment.empty;
        typeBodyInventory.m_my_id_string = "";
        typeBodyInventory.gameObject.GetComponent<CurEqipItem>().ButtonSetOff();
        typeLegsInventory.m_id_ammunition_item = GlobalEnum.IDsItemsEquipment.empty;
        typeLegsInventory.m_my_id_string = "";
        typeLegsInventory.gameObject.GetComponent<CurEqipItem>().ButtonSetOff();
    }
}