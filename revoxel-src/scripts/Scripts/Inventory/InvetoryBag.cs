using System.Collections;
using System.Collections.Generic;
using TMPro;
using UnityEngine;
using UnityEngine.UI;
using System.Linq;
using Zenject;
using Model;
using I2.Loc;
using System;
using GameCore.Scripts.Rewards;
using Random = UnityEngine.Random;

public class InvetoryBag : MonoBehaviour
{
    [Header("Global Links")]
    [SerializeField] internal CurrentEqipment m_current_equipment_controller;
    [SerializeField] internal InventoryController m_inventory_controller;

    [Header("Scene Objects")]
    [SerializeField] internal GameObject BagContainer;
    [SerializeField] internal GameObject ScrollContainer;
    [SerializeField] internal GameObject itemPrefab;
    [SerializeField] internal GameObject scrollPrefab;
    [SerializeField] internal GameObject m_items_popup;
    [SerializeField] internal Localize sortButText;
    private GameObject item;
    private GameObject scroll;
    
    [Header("Lists&Configs")]
    internal List<ItemSlotScrolls> m_list_items_scrolls = new List<ItemSlotScrolls>();
    private List<ItemSlotAmmunition> m_list_items_bag_objects = new List<ItemSlotAmmunition>();
    public List<ItemSlotScrolls> m_list_items_scrols_bag_objects = new List<ItemSlotScrolls>();
    internal List<ItemSlotAmmunition> m_list_items_bag = new List<ItemSlotAmmunition>();//list items added in bag;
    private List<ItemSlotAmmunition> m_list_items_ammunitions = new List<ItemSlotAmmunition>();//list all items in game

    [Header("Zenject")]
    private SaveManager m_saveManger;
    private ModelData m_model;
    private CharactersBalanceCalculations m_character_balance;
    private DailyQuestsTracker m_daily_quests_tracker;
    private CharactersBalanceCalculations m_balance_calculator;

    [Header("Variables")]
    internal bool sortBy = true;
    public int i = 1;


    public event Action on_update_bag;

    [Inject]
    private void Initialize(SaveManager saveManager, ModelData modelData, CharactersBalanceCalculations charactersBalance, DailyQuestsTracker daily_quests_tracker, CharactersBalanceCalculations balance_calculator)
    {
        m_saveManger = saveManager;
        m_model = modelData;
        m_character_balance = charactersBalance;
        m_daily_quests_tracker = daily_quests_tracker;
        m_balance_calculator = balance_calculator;
    }

    public void RegisterScroll(ScrollConfig _scrollConfig) // REGISTRATION NEW SCROLLS FROM GAME
    {
        ItemSlotScrolls scrollInventoty = new ItemSlotScrolls();
        CopyDataToScroll(_scrollConfig, scrollInventoty);
        m_list_items_scrolls.Add(scrollInventoty);
        List<ItemSlotScrolls> m_list_new_items = new List<ItemSlotScrolls>
        {
            scrollInventoty
        };
        AddToScrollBagNewScrolls(m_list_new_items);
    }
    public void RegisterAmmunitionItem(ItemConfig _itemConfig, GlobalEnum.RankType rank, int level_item, int base_deviation, int level_deviation) // REGISTRATION NEW ITEMS FROM GAME
    {
        //тут можно  добавить в cпиcок добавленнх в инвентарь
        if (_itemConfig.m_item_type_ammunition == GlobalEnum.ItemType.body)
        {
            TypeBodyInventory typeItemBody = new TypeBodyInventory();
            typeItemBody.m_level_item = level_item;
            typeItemBody.m_rank = rank;
            typeItemBody.m_base_deviation = base_deviation;
            typeItemBody.m_level_deviation = level_deviation;
            CopyDataToItem(_itemConfig, typeItemBody);
            typeItemBody.m_my_id_string = m_inventory_controller.WriteNewAmmunitionID_string(typeItemBody.m_id_ammunition_item);
            m_list_items_ammunitions.Add(typeItemBody);
        }
        else if (_itemConfig.m_item_type_ammunition == GlobalEnum.ItemType.head)
        {
            TypeHeadInventory typeItemHead = new TypeHeadInventory();
            typeItemHead.m_level_item = level_item;
            typeItemHead.m_rank = rank;
            typeItemHead.m_base_deviation = base_deviation;
            typeItemHead.m_level_deviation = level_deviation;
            CopyDataToItem(_itemConfig, typeItemHead);
            typeItemHead.m_my_id_string = m_inventory_controller.WriteNewAmmunitionID_string(typeItemHead.m_id_ammunition_item);
            m_list_items_ammunitions.Add(typeItemHead);
        }
        else if (_itemConfig.m_item_type_ammunition == GlobalEnum.ItemType.legs)
        {
            TypeLegsInventory typeItemLegs = new TypeLegsInventory();
            typeItemLegs.m_level_item = level_item;
            typeItemLegs.m_rank = rank;
            typeItemLegs.m_base_deviation = base_deviation;
            typeItemLegs.m_level_deviation = level_deviation;
            CopyDataToItem(_itemConfig, typeItemLegs);
            typeItemLegs.m_my_id_string = m_inventory_controller.WriteNewAmmunitionID_string(typeItemLegs.m_id_ammunition_item);
            m_list_items_ammunitions.Add(typeItemLegs);
        }
        else if (_itemConfig.m_item_type_ammunition == GlobalEnum.ItemType.weapon)
        {
            TypeWeaponInventory typeItemWeapon = new TypeWeaponInventory();
            typeItemWeapon.m_level_item = level_item;
            typeItemWeapon.m_rank = rank;
            typeItemWeapon.m_base_deviation = base_deviation;
            typeItemWeapon.m_level_deviation = level_deviation;
            CopyDataToItem(_itemConfig, typeItemWeapon);
            typeItemWeapon.m_my_id_string = m_inventory_controller.WriteNewAmmunitionID_string(typeItemWeapon.m_id_ammunition_item);
            m_list_items_ammunitions.Add(typeItemWeapon);
        }
        AddToBagNewAmunitionItems(m_list_items_ammunitions);
    }

    public void AddToBagNewAmunitionItems(List<ItemSlotAmmunition> list_registration_new_items) ///// AT TO THE BAG WHEN NEW ITEMS ADDED FROM GAME
    {
        for (int i = 0; i < list_registration_new_items.Count; i++)
        {
            item = Instantiate(itemPrefab, Vector2.zero, Quaternion.identity, BagContainer.transform) as GameObject;
            item.transform.SetParent(BagContainer.transform, false);
            item.transform.position = new Vector3(item.transform.position.x, item.transform.position.y, BagContainer.transform.position.z);
            InventorySlotView inventorySlotView = item.GetComponent<InventorySlotView>();
            ItemSlotAmmunition itemSlotAmmu = item.AddComponent(list_registration_new_items[i].GetType()) as ItemSlotAmmunition;
            itemSlotAmmu.m_my_inventory_slot_View = inventorySlotView;
            itemSlotAmmu.CopyDataEqip(list_registration_new_items[i]);
            itemSlotAmmu.m_my_bag_controller = this;
            itemSlotAmmu.LoadView();
            // >>> - CREATING COPY DATA ITEM
            ItemSlotAmmunition item_copy = new ItemSlotAmmunition();
            item_copy.CopyDataEqip(itemSlotAmmu);
            // <<<
            inventorySlotView.ButtonObject.onClick.RemoveAllListeners();
            inventorySlotView.ButtonObject.onClick.AddListener(() =>
            {
                AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
                m_inventory_controller.WeaponPopUP(() => OnSlotBagAmunitionClick(item_copy, itemSlotAmmu), item_copy);
            });
            m_list_items_bag_objects.Add(itemSlotAmmu); // HERE IS ALL VIEWS BAG
            m_list_items_bag.Add(item_copy); // HERE A COPYS ITEMS DATA (NOT LINKS)
        }
        list_registration_new_items.Clear();
     //   SortingItems();
        SaveCurrentBagItemsAmmunition();
        ReupdateBagAmmunition();
        /////// HERE -----> SAVE TO MODEL m_list_items_bag///////
    }

    internal void SaveCurrentBagItemsAmmunition()
    {
       List<ModelItemAmmunition> modelItemAmmunitionList = new List<ModelItemAmmunition>();
        modelItemAmmunitionList.Clear();
       ModelItemAmmunition modelItemAmmunition;
       for (int i = 0; i < m_list_items_bag.Count; i++)
       {
           modelItemAmmunition = new ModelItemAmmunition();
           modelItemAmmunition.m_my_id_string = m_list_items_bag[i].m_my_id_string;
           modelItemAmmunition.m_id_ammunition_item = m_list_items_bag[i].m_id_ammunition_item;
           modelItemAmmunition.m_item_type_ammunition = m_list_items_bag[i].m_item_type_ammunition;
           modelItemAmmunition.m_level_item = m_list_items_bag[i].m_level_item;
           modelItemAmmunition.m_base_deviation = m_list_items_bag[i].m_base_deviation;
           modelItemAmmunition.m_level_deviation = m_list_items_bag[i].m_level_deviation;
           modelItemAmmunition.m_rank = m_list_items_bag[i].m_rank;
           modelItemAmmunitionList.Add(modelItemAmmunition);
       }
       m_model.DataGame.m_bag_items_inventory = modelItemAmmunitionList;
       m_saveManger.SaveData();
    }
     internal void SaveModelItemScroll()
     {
        List<ModelItemScroll> modelItemScrollList = new List<ModelItemScroll>();
        ModelItemScroll modelItemScroll;
        for (int i = 0; i < m_list_items_scrols_bag_objects.Count; i++)
        {
            modelItemScroll = new ModelItemScroll();
            modelItemScroll.m_id_scrolls_item = m_list_items_scrols_bag_objects[i].m_id_scrolls_item;
            modelItemScroll.m_scroll_type = m_list_items_scrols_bag_objects[i].m_scroll_type;
            modelItemScroll.m_int_scrollcount = m_inventory_controller.GetScrollCountOfType(m_list_items_scrols_bag_objects[i].m_scroll_type);
            modelItemScrollList.Add(modelItemScroll);
        }
        m_model.DataGame.m_scrolls_items_inventory = modelItemScrollList;
        m_saveManger.SaveData();
     }

    private void AddToScrollBagNewScrolls(List<ItemSlotScrolls> list_registration_new_scrolls) ///// AT TO THE ScrollBAG WHEN NEW ITEMS ADDED FROM GAME
    {
        for (int i = 0; i < list_registration_new_scrolls.Count; i++)
       {
            ItemSlotScrolls item_scroll = m_list_items_scrols_bag_objects.FirstOrDefault(x => x.m_id_scrolls_item == list_registration_new_scrolls[i].m_id_scrolls_item);
            if (item_scroll != null)
            {
                item_scroll.TransferScrollData();
            }
            else
            {
                scroll = Instantiate(scrollPrefab, Vector2.zero, Quaternion.identity, ScrollContainer.transform) as GameObject;
                scroll.transform.SetParent(ScrollContainer.transform, false);
                scroll.transform.position = new Vector3(scroll.transform.position.x, scroll.transform.position.y, BagContainer.transform.position.z);
                ItemSlotScrolls itemSlotScroll = scroll.AddComponent(list_registration_new_scrolls[i].GetType()) as ItemSlotScrolls;
                itemSlotScroll.CopyDataEqip(list_registration_new_scrolls[i]);
                itemSlotScroll.m_my_bag_controller = this;
                ItemSlotScrolls item_copy = new ItemSlotScrolls();
                item_copy.CopyDataEqip(itemSlotScroll);
                itemSlotScroll.ButtonObject.onClick.RemoveAllListeners();
                itemSlotScroll.ButtonObject.onClick.AddListener(() =>
                {
                    m_inventory_controller.ScrollsPopUP(itemSlotScroll);
                    m_inventory_controller.ScrollsPopUPInit(itemSlotScroll);
                });
                m_list_items_scrols_bag_objects.Add(itemSlotScroll);// HERE A COPYS Scrolls DATA (NOT LINKS)
            }
       }
       list_registration_new_scrolls.Clear();
       SortingScrolls();
       SaveModelItemScroll();
        m_inventory_controller.SetScrollSize();
        /////// HERE -----> SAVE TO MODEL m_list_scrolls_bag///////
    }

    public void OnSlotBagAmunitionClick(ItemSlotAmmunition itemSlotAmmu, ItemSlotAmmunition object_)
    {
        for (int i = 0; i < m_list_items_bag.Count; i++)
        {
//            Debug.Log(itemSlotAmmu.m_my_id_string.ToString());
//            Debug.Log(m_list_items_bag[i].m_my_id_string.ToString());
            if (string.Equals(m_list_items_bag[i].m_my_id_string, itemSlotAmmu.m_my_id_string))
            {
 //               Debug.Log("REMOVE");
                m_list_items_bag.RemoveAt(i);
            }
        }
        /////// HERE -----> SAVE TO MODEL m_list_items_bag///////
        AddToListEqipItemsList(itemSlotAmmu);
        
        m_saveManger.SaveData();
       // object_.SetView = false;

        m_current_equipment_controller.EquipItem(itemSlotAmmu,false);
    //    SortingItems();
        SaveCurrentBagItemsAmmunition();
        ReupdateBagAmmunition();
    }

    internal void ReturnToBagAmunitionItem(ItemSlotAmmunition itemSlotAmmu)
    {
        m_list_items_bag.Add(itemSlotAmmu);
        /////// HERE -----> SAVE TO MODEL m_list_items_bag///////
        m_saveManger.SaveData();
        ReupdateBagAmmunition();
    }

    internal void ReupdateBagAmmunition()
    {
        if (m_list_items_bag.Count > m_list_items_bag_objects.Count)
        {
            // >>>> GENERATE NEW VIEWS IF COUNT VIEWS LESS THEN COUNT ITEMS IN BAG
            int diffrence_count = m_list_items_bag.Count - m_list_items_bag_objects.Count;
            for (int k = 0; k < diffrence_count; k++)
            {
                item = Instantiate(itemPrefab, Vector2.zero, Quaternion.identity, BagContainer.transform) as GameObject;
                item.transform.SetParent(BagContainer.transform, false);
                item.transform.position = new Vector3(item.transform.position.x, item.transform.position.y, BagContainer.transform.position.z);
                ItemSlotAmmunition adding_item = m_list_items_bag[m_list_items_bag.Count - diffrence_count + k];
                ItemSlotAmmunition itemSlotAmmu = item.AddComponent(adding_item.GetType()) as ItemSlotAmmunition;
                InventorySlotView inventorySlotView = item.GetComponent<InventorySlotView>();
                itemSlotAmmu.m_my_inventory_slot_View = inventorySlotView;
                itemSlotAmmu.CopyDataEqip(adding_item);
                itemSlotAmmu.m_my_bag_controller = this;
                itemSlotAmmu.LoadView();
                ItemSlotAmmunition item_copy = new ItemSlotAmmunition();
                item_copy.CopyDataEqip(itemSlotAmmu);
                item_copy.m_my_id_string = m_inventory_controller.WriteNewAmmunitionID_string(item_copy.m_id_ammunition_item);
                inventorySlotView.ButtonObject.onClick.RemoveAllListeners();
                inventorySlotView.ButtonObject.onClick.AddListener(() =>
                {
                    AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
                    m_inventory_controller.WeaponPopUP(() => OnSlotBagAmunitionClick(item_copy, itemSlotAmmu), item_copy); ///////
                });
                m_list_items_bag_objects.Add(itemSlotAmmu);
            }
        }
        // >>>> RESET ALL VIEWS
        m_list_items_bag_objects.ForEach(x =>
        {
            x.SetView = false;
            x.m_my_inventory_slot_View.ButtonObject.onClick.RemoveAllListeners();
        });
        // <<<<
        int count_list_items = m_list_items_bag.Count;
        // >>>> REUPDATE ALL VIEWS
        for (int i = 0; i < count_list_items; i++)
        {
            ItemSlotAmmunition item_object = m_list_items_bag_objects[i];
            ItemSlotAmmunition item_bag = m_list_items_bag[i];
            item_object.CopyDataEqip(m_list_items_bag[i]);
            item_object.LoadView();
            item_object.m_my_inventory_slot_View.ButtonObject.onClick.AddListener(() =>
            {
                AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
                m_inventory_controller.WeaponPopUP(() => OnSlotBagAmunitionClick(item_bag, item_object), item_bag);
            });
            item_object.SetView = true;
        }
        m_inventory_controller.SetScrollSize();
        on_update_bag?.Invoke();
        // <<<<
    }
    internal void ReupdateBagScrolls()
    {
        if (m_list_items_scrolls.Count > m_list_items_scrols_bag_objects.Count)
        {
            // >>>> GENERATE NEW VIEWS IF COUNT VIEWS LESS THEN COUNT ITEMS IN BAG
            int diffrence_count = m_list_items_scrolls.Count - m_list_items_scrols_bag_objects.Count;
            for (int k = 0; k < diffrence_count; k++)
            {
                item = Instantiate(scrollPrefab, Vector2.zero, Quaternion.identity, ScrollContainer.transform) as GameObject;
                item.transform.SetParent(ScrollContainer.transform, false);
                item.transform.position = new Vector3(item.transform.position.x, item.transform.position.y, ScrollContainer.transform.position.z);
                ItemSlotScrolls adding_item = m_list_items_scrolls[m_list_items_scrolls.Count - diffrence_count + k];
                ItemSlotScrolls itemSlotScroll = item.AddComponent(adding_item.GetType()) as ItemSlotScrolls;
                itemSlotScroll.CopyDataEqip(adding_item);
                itemSlotScroll.m_my_bag_controller = this;
                itemSlotScroll.UpdateText();
                itemSlotScroll.ButtonObject.onClick.RemoveAllListeners();
                itemSlotScroll.ButtonObject.onClick.AddListener(() =>
                {
                    m_inventory_controller.ScrollsPopUP(itemSlotScroll);
                    m_inventory_controller.ScrollsPopUPInit(itemSlotScroll);
                });
                m_list_items_scrols_bag_objects.Add(itemSlotScroll);
            }
        }
  
        int count_list_items = m_list_items_scrolls.Count;
        // >>>> REUPDATE ALL VIEWS
        for (int i = 0; i < count_list_items; i++)
        {
            ItemSlotScrolls item_object = m_list_items_scrols_bag_objects[i];
            ItemSlotScrolls item_bag = m_list_items_scrolls[i];
            item_object.CopyDataEqip(m_list_items_scrolls[i]);
        }
        m_inventory_controller.SetScrollSize();
      //  SortingItems();
        // <<<<
    }

    public void SortingButton()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        sortBy = !sortBy;
        //sortButText.text = sortBy ? "SortByType" : "SortByRate";
        if (!sortBy)
        {
            sortButText.SetTerm("inventory_button_sort_by_rare");
            //sortButText.text = "Sort By Rate";
        }
        else
        {
            sortButText.SetTerm("inventory_button_sort_by_slot");
           // sortButText.text = "Sort By Type";
        }
        SortingItems();
    }
    public void SortingItems()
    {
        if (sortBy == false)
        {
            var resultType = m_list_items_bag_objects.OrderBy(item => item.m_item_type_ammunition);
            m_list_items_bag_objects = resultType.ToList<ItemSlotAmmunition>();
            var resultRank = m_list_items_bag_objects.OrderByDescending(item => item.m_rank);//.ThenBy(item => item.m_item_type_ammunition);
            m_list_items_bag_objects = resultRank.ToList<ItemSlotAmmunition>();
            var result = m_list_items_bag_objects.OrderBy(item => item.m_rank).ThenBy(item => item.m_item_type_ammunition).ThenBy(item => item.m_level_item).Reverse();
            result = m_list_items_bag_objects.OrderBy(item => item.m_item_type_ammunition);
                m_list_items_bag_objects = result.ToList<ItemSlotAmmunition>();
            for (int i = 0; i < m_list_items_bag_objects.Count; i++)
            {
                m_list_items_bag_objects[i].transform.SetSiblingIndex(i);
            }
        }
        else
        {
            var resultType = m_list_items_bag_objects.OrderBy(item => item.m_item_type_ammunition);
            m_list_items_bag_objects = resultType.ToList<ItemSlotAmmunition>();
            var resultRank = m_list_items_bag_objects.OrderByDescending(item => item.m_rank);//.ThenBy(item => item.m_item_type_ammunition);
            m_list_items_bag_objects = resultRank.ToList<ItemSlotAmmunition>();
            for (int i = 0; i < m_list_items_bag_objects.Count; i++)
            {
                m_list_items_bag_objects[i].transform.SetSiblingIndex(i);
            }
        }
    }
    internal void SortingScrolls()
    {
        var result = m_list_items_scrols_bag_objects.OrderBy(item => item.m_scroll_type);
        m_list_items_scrols_bag_objects = result.ToList<ItemSlotScrolls>();
        for (int i = 0; i < m_list_items_scrols_bag_objects.Count; i++)
        {
            m_list_items_scrols_bag_objects[i].transform.SetSiblingIndex(i);
        }
    }
    public void CopyDataToItem(ItemConfig conf, ItemSlotAmmunition item)
    {
        item.m_id_ammunition_item = conf.m_id_ammunition_item;
        item.itemSprite = conf.itemSprite;
        item.frameSprite = m_inventory_controller.GetFrameSpriteRank(item.m_rank);
        item.m_item_type_ammunition = conf.m_item_type_ammunition;
    }
    public void CopyDataToScroll(ScrollConfig conf, ItemSlotScrolls scroll)
    {
        scroll.m_id_scrolls_item = conf.m_id_scrolls_item;
        scroll.m_scroll_type = conf.m_item_type_scrolls;
        scroll.itemSprite = conf.itemSprite;
        scroll.frameSprite = conf.frameSprite;
    }
    internal void RemoveFromListEqipItemsList(ItemSlotAmmunition itemSlotAmmunition)
    {
        ModelItemAmmunition modelItemAmmunition = m_model.DataGame.m_equiped_items_inventory.FirstOrDefault(x => x.m_id_ammunition_item == itemSlotAmmunition.m_id_ammunition_item);
        m_model.DataGame.m_equiped_items_inventory.Remove(modelItemAmmunition);
        m_saveManger.SaveData();
    }
    internal void AddToListEqipItemsList(ItemSlotAmmunition itemSlotAmmunition)
    {
        ModelItemAmmunition modelItemAmmunition = new ModelItemAmmunition
        {
            m_id_ammunition_item = itemSlotAmmunition.m_id_ammunition_item,
            m_level_item = itemSlotAmmunition.m_level_item,
            m_rank = itemSlotAmmunition.m_rank,
            m_base_deviation = itemSlotAmmunition.m_base_deviation,
            m_level_deviation = itemSlotAmmunition.m_level_deviation,
            m_item_type_ammunition = itemSlotAmmunition.m_item_type_ammunition,
            m_my_id_string = itemSlotAmmunition.m_my_id_string
        };
        
       for (int i = 0; i < m_model.DataGame.m_equiped_items_inventory.Count; i++)
       {
            if (m_model.DataGame.m_equiped_items_inventory[i].m_item_type_ammunition == modelItemAmmunition.m_item_type_ammunition)
           {
                m_model.DataGame.m_equiped_items_inventory.Remove(m_model.DataGame.m_equiped_items_inventory[i]);
           }
       }
        m_model.DataGame.m_equiped_items_inventory.Add(modelItemAmmunition);
        m_saveManger.SaveData();
    }

    internal void UpgradeLevelItem(ItemSlotAmmunition itemSlotAmmunition)
    {
        var bitCoins = m_model.GetItem<BitCoinCurrency>();
        int stat_start = 0;
        int stat_current = 0;
        
        for (int i = 0; i < m_list_items_bag.Count; i++)
        {
            if (m_list_items_bag[i].m_my_id_string == itemSlotAmmunition.m_my_id_string)
            {
                ItemSlotAmmunition itemSlotAmmun = m_list_items_bag[i];

                if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.legs ||
                    itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.head ||
                    itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.body)
                {
                    ModelArmor modelArmor = m_character_balance.GetModelArmor(itemSlotAmmunition);
                    stat_start = modelArmor.hp_armor;
                }
                else if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.weapon)
                {
                    ModelWeapon modelWeapon = m_character_balance.GetModelWeapon(itemSlotAmmunition);
                    stat_start = modelWeapon.damage_weapon;
                }
                
                
                itemSlotAmmun.m_level_item += 1;
                var level_deviation = m_character_balance.GetItemLevelDeviation(itemSlotAmmun);
                itemSlotAmmun.m_level_deviation = Random.Range(-level_deviation, level_deviation + 1);
                
                if(itemSlotAmmun.m_id_ammunition_item!= GlobalEnum.IDsItemsEquipment.empty)
                {
                    Dictionary<string, object> parametres = new Dictionary<string, object>();
                    parametres["type"] = itemSlotAmmun.m_item_type_ammunition.ToString();
                    parametres["name"] = itemSlotAmmun.m_id_ammunition_item.ToString();
                    parametres["level"] = itemSlotAmmun.m_level_item;
                    AnalyticManager.Instance.CustomEvent("inventory_upgrade", parametres, AnalyticsType.All);
                    m_daily_quests_tracker.TrackQuestAction(GlobalEnum.DailyQuestType.level_up_equipment, 1);
                }
                if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.head)
                {
                    ModelArmor modelArmor = m_character_balance.GetModelArmor(itemSlotAmmunition);
                    m_inventory_controller.SubstractScrollCountOfType(GlobalEnum.ScrollType.head, m_items_popup.GetComponent<ItemsPopUp>().blueCost);
                    m_model.GetItem<BitCoinCurrency>().Value -= m_items_popup.GetComponent<ItemsPopUp>().bitCoinCost;
                    stat_current = modelArmor.hp_armor;
                }
                else if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.body)
                {
                    ModelArmor modelArmor = m_character_balance.GetModelArmor(itemSlotAmmunition);
                    m_inventory_controller.SubstractScrollCountOfType(GlobalEnum.ScrollType.body, m_items_popup.GetComponent<ItemsPopUp>().blueCost);
                    m_model.GetItem<BitCoinCurrency>().Value -= m_items_popup.GetComponent<ItemsPopUp>().bitCoinCost;
                    stat_current = modelArmor.hp_armor;
                }
                else if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.legs)
                {
                    ModelArmor modelArmor = m_character_balance.GetModelArmor(itemSlotAmmunition);
                    m_inventory_controller.SubstractScrollCountOfType(GlobalEnum.ScrollType.legs, m_items_popup.GetComponent<ItemsPopUp>().blueCost);
                    m_model.GetItem<BitCoinCurrency>().Value -= m_items_popup.GetComponent<ItemsPopUp>().bitCoinCost;
                    stat_current = modelArmor.hp_armor;
                }
                else if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.weapon)
                {
                    ModelWeapon modelWeapon = m_character_balance.GetModelWeapon(itemSlotAmmunition);
                    m_inventory_controller.SubstractScrollCountOfType(GlobalEnum.ScrollType.weapon, m_items_popup.GetComponent<ItemsPopUp>().blueCost);
                    m_model.GetItem<BitCoinCurrency>().Value -= m_items_popup.GetComponent<ItemsPopUp>().bitCoinCost;
                    stat_current = modelWeapon.damage_weapon;
                }
            }
        }
        m_inventory_controller.popUpWeapon.InitializePopUpsItemsView(itemSlotAmmunition, true);
        m_inventory_controller.popUpWeapon.CreateStatIncreaseFlying(stat_current - stat_start);
        m_balance_calculator.CalculatePlayerModel();
        SaveCurrentBagItemsAmmunition();
        ReupdateBagAmmunition();
        SaveModelItemScroll();
        SortingItems();
    }

    internal void UpgradeCurrLevelItem(ItemSlotAmmunition itemSlotAmmunition)
    {
        var bitCoins = m_model.GetItem<BitCoinCurrency>();
        int stat_start = 0;
        int stat_current = 0;

        for (int i = 0; i < m_model.DataGame.m_equiped_items_inventory.Count; i++)
        {
            if (m_model.DataGame.m_equiped_items_inventory[i].m_my_id_string == itemSlotAmmunition.m_my_id_string)
            {
                if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.legs ||
                    itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.head ||
                    itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.body)
                {
                    ModelArmor modelArmor = m_character_balance.GetModelArmor(itemSlotAmmunition);
                    stat_start = modelArmor.hp_armor;
                }
                else if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.weapon)
                {
                    ModelWeapon modelWeapon = m_character_balance.GetModelWeapon(itemSlotAmmunition);
                    stat_start = modelWeapon.damage_weapon;
                }
                
                ModelItemAmmunition modelItemAmmunition = m_model.DataGame.m_equiped_items_inventory[i];
                modelItemAmmunition.m_level_item += 1;
                itemSlotAmmunition.m_level_item += 1;
                var level_deviation = m_character_balance.GetItemLevelDeviation(itemSlotAmmunition);
                modelItemAmmunition.m_level_deviation = Random.Range(-level_deviation, level_deviation + 1);
                itemSlotAmmunition.m_level_deviation = modelItemAmmunition.m_level_deviation;

                if(itemSlotAmmunition.m_id_ammunition_item!= GlobalEnum.IDsItemsEquipment.empty)
                {
                    Dictionary<string, object> parametres = new Dictionary<string, object>();
                    parametres["type"] = itemSlotAmmunition.m_item_type_ammunition.ToString();
                    parametres["name"] = itemSlotAmmunition.m_id_ammunition_item.ToString();
                    parametres["level"] = itemSlotAmmunition.m_level_item;
                    AnalyticManager.Instance.CustomEvent("inventory_upgrade", parametres, AnalyticsType.All);
                    m_daily_quests_tracker.TrackQuestAction(GlobalEnum.DailyQuestType.level_up_equipment, 1);
                }
                if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.head
                    )
                {
                    ModelArmor modelArmor = m_character_balance.GetModelArmor(itemSlotAmmunition);
                    m_inventory_controller.SubstractScrollCountOfType(GlobalEnum.ScrollType.head, m_items_popup.GetComponent<ItemsPopUp>().blueCost);
                    m_model.GetItem<BitCoinCurrency>().Value -= m_items_popup.GetComponent<ItemsPopUp>().bitCoinCost;
                    stat_current = modelArmor.hp_armor;
                }
                else if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.body)
                {
                    ModelArmor modelArmor = m_character_balance.GetModelArmor(itemSlotAmmunition);
                    m_inventory_controller.SubstractScrollCountOfType(GlobalEnum.ScrollType.body, m_items_popup.GetComponent<ItemsPopUp>().blueCost);
                    m_model.GetItem<BitCoinCurrency>().Value -= m_items_popup.GetComponent<ItemsPopUp>().bitCoinCost;
                    stat_current = modelArmor.hp_armor;
                }
                else if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.legs)
                {
                    ModelArmor modelArmor = m_character_balance.GetModelArmor(itemSlotAmmunition);
                    m_inventory_controller.SubstractScrollCountOfType(GlobalEnum.ScrollType.legs, m_items_popup.GetComponent<ItemsPopUp>().blueCost);
                    m_model.GetItem<BitCoinCurrency>().Value -= m_items_popup.GetComponent<ItemsPopUp>().bitCoinCost;
                    stat_current = modelArmor.hp_armor;
                }
                else if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.weapon)
                {
                    ModelWeapon modelWeaponCurrent = m_character_balance.GetModelWeapon(itemSlotAmmunition);
                    m_inventory_controller.SubstractScrollCountOfType(GlobalEnum.ScrollType.weapon, m_items_popup.GetComponent<ItemsPopUp>().blueCost);
                    m_model.GetItem<BitCoinCurrency>().Value -= m_items_popup.GetComponent<ItemsPopUp>().bitCoinCost;
                    stat_current = modelWeaponCurrent.damage_weapon;
                }
            }
        }
       // m_inventory_controller.popUpWeapon.InitializePopUpsItemsView(itemSlotAmmunition);
        m_balance_calculator.CalculatePlayerModel();
        SaveCurrentBagItemsAmmunition();
        ReupdateBagAmmunition();
        SaveModelItemScroll();
        SortingItems();
        m_inventory_controller.popUpWeapon.InitializePopUpsItemsView(itemSlotAmmunition, true);
        m_inventory_controller.popUpWeapon.CreateStatIncreaseFlying(stat_current - stat_start);
        Save();
    }

    internal ItemSlotAmmunition GetItemObjectBag(GlobalEnum.IDsItemsEquipment id_item)
    {
        ItemSlotAmmunition item = m_list_items_bag_objects.FirstOrDefault(x => x.m_id_ammunition_item == id_item);
        if(item)
        {
            float fraction = (float)m_list_items_bag_objects.IndexOf(item) / (float)m_list_items_bag_objects.Count;
            m_inventory_controller.SetScrollOnItem(fraction);
        }
        return item;
    }

    internal void Save()
    {
        m_saveManger.SaveData();
    }
}