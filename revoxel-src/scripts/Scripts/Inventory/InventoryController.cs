using System.Collections;
using System.Collections.Generic;
using System.Linq;
using UnityEngine;
using UnityEngine.UI;
using UnityEngine.Events;
using System;
using TMPro;
using Model;
using Zenject;
using I2.Loc;
using Random = UnityEngine.Random;

public class InventoryController : MonoBehaviour
{
    public int i = 1;
    [SerializeField] Vector2 m_start_offset_scroll_rect = Vector2.zero;
    [Header("Global Links")]

    [SerializeField] internal Camera m_camera_inventory;
    [SerializeField] internal Camera m_camera_inventory_pop_up;
    [SerializeField] internal Canvas m_main_canvas_view_inventory;
    [SerializeField] internal Canvas m_canvas_pop_UPs_inventory;
    [SerializeField] internal PlayerAnimationsHandler m_3D_model;
    [SerializeField] internal GameObject m_3D_model_podium;
    [SerializeField] internal GameObject m_3D_model_equip_effect;
    [SerializeField] private Vector3 m_offset_3d_model;
    [Header("Controllers")]
    [SerializeField] internal InvetoryBag m_inventoryBag;
    [SerializeField] internal CurrentEqipment m_currentEqipment;
    [Header("Configs")]
    [SerializeField] internal ListInventoryItemConfig m_items_resources;
    [SerializeField] internal ListInventoryScrollsConfig m_scrolls_config;
    [SerializeField] internal ConfigScrollData m_scrolls_data_config;
    [SerializeField] internal SpecificationsLocalize m_specifications_localize;

    public GlobalEnum.IDsItemsEquipment debugId;
    public GlobalEnum.IDsScrollsEquipment debugIdScroll;

    [Header("References")]
    [SerializeField] internal Button addItem_Button;

    [Header("Pop UPs")]
    [SerializeField] internal CharacterLevelUp popUpCharacter;
    [SerializeField] internal ItemsPopUp popUpWeapon;
    [SerializeField] internal GameObject popUpScroll;
    [Header("UI Links")]
    [SerializeField] RectTransform m_main_scroll_rect;
    [SerializeField] ScrollRect m_scroll_bag;
    [SerializeField] RectTransform m_rect_bag;
    [SerializeField] internal Button popUpWeaponSelectButton;
    [SerializeField] internal Button m_btn_popUpCharacter;
    [SerializeField] internal Button m_UnEqipBtn;
    [SerializeField] internal TextMeshProUGUI m_textHealth;
    [SerializeField] internal TextMeshProUGUI m_textAtack;
    [SerializeField] internal GameObject m_sliderCharacterLevel;
    [SerializeField] internal CurEqipItem m_curEqipItem1;
    [SerializeField] internal CurEqipItem m_curEqipItem2;
    [SerializeField] internal CurEqipItem m_curEqipItem3;
    [SerializeField] internal CurEqipItem m_curEqipItem4;

    [Header("Hero Attributes")]
    [SerializeField] private Localize m_localize_Text_health_player;
    [SerializeField] private Localize m_localize_Text_atack_player;
    [SerializeField] private Localize m_localize_LV_min_max_player;

    private CharactersBalanceCalculations m_character_balance_calculations;
    internal List<string> m_list_all_string_IDs_ammunition_items = new List<string>();
    private bool is_inventory_open;
    private SaveManager m_saveManger;
    private ModelData m_model;
    private Coroutine m_equip_effect_coroutine;

    [Inject]
    private void Initialize(CharactersBalanceCalculations Calculator, SaveManager saveManager, ModelData modelData)
    {
        m_character_balance_calculations = Calculator;
        m_saveManger = saveManager;
        m_model = modelData;
    }

    public bool Is_Inventory_Open
    {
        get => is_inventory_open;
        set
        {
            is_inventory_open = value;
        }
    }
    public List<ItemSlotAmmunition> GetListCurrentEqipment()
    {
        m_currentEqipment.SetListCurrentEquipment();
        return m_currentEqipment.m_list_current_eqipment;
    }

    public void SetScrollOnItem(float fraction)
    {
        m_scroll_bag.verticalNormalizedPosition = 1 - fraction;
    }

    private void LateUpdate()
    {
        if(Is_Inventory_Open)
        {
            m_3D_model.transform.position = m_camera_inventory.ScreenToWorldPoint(m_camera_inventory.WorldToScreenPoint(m_3D_model_podium.transform.position + m_offset_3d_model));
            SetScrollSize();
        }
    }

    internal void SetScrollSize()
    {
        Vector2 start_size_scroll = m_start_offset_scroll_rect;
        m_main_scroll_rect.sizeDelta = new Vector2(0, start_size_scroll.y + m_rect_bag.sizeDelta.y);
    }
    public void SetShowInventoryModule(bool value)
    {
        m_camera_inventory.enabled = value;
        m_main_canvas_view_inventory.GetComponent<GraphicRaycaster>().enabled = value;
        m_canvas_pop_UPs_inventory.GetComponent<GraphicRaycaster>().enabled = value;
        Is_Inventory_Open = value;
    }

    internal void InitializeInventoryModule()
    {
        m_currentEqipment.on_item_equiped -= () =>
        {
            m_character_balance_calculations.CalculatePlayerModel();
            m_3D_model.InitializeAnimationHandler(() => m_3D_model.PlayIdleStatesSkinned());
            ReupdateHeroAttributes();
        };
        m_currentEqipment.on_item_equiped += () =>
        {
            m_character_balance_calculations.CalculatePlayerModel();
            m_3D_model.InitializeAnimationHandler(()=> m_3D_model.PlayIdleStatesSkinned());
            ReupdateHeroAttributes();
            if (m_equip_effect_coroutine != null) StopCoroutine(m_equip_effect_coroutine);
            m_equip_effect_coroutine = StartCoroutine(EquipedFX());
        };
        RestoreBagItems();
        RestoreCurrentItems();
        RestoreScrolls();
        m_3D_model.InitializeAnimationHandler(() => m_3D_model.PlayIdleStatesSkinned());
        m_character_balance_calculations.on_calculations_finished -= ReupdateHeroAttributes;
        m_character_balance_calculations.on_calculations_finished += ReupdateHeroAttributes;
        StartCoroutine(WaitForSort());
    }

    IEnumerator WaitForSort()
    {
         yield return new WaitForSeconds(0.01f);
        m_inventoryBag.SortingItems();
    }

    IEnumerator EquipedFX()
    {
        if (gameObject != null)
        {
            m_3D_model_equip_effect.SetActive(false);
            m_3D_model_equip_effect.SetActive(true);
        }
        yield return new WaitForSeconds(2f);
        if (gameObject != null) m_3D_model_equip_effect.SetActive(false);
        m_equip_effect_coroutine = null;
    }
    
    internal void ReupdateHeroAttributes()
    {
        string playerHealthString = m_character_balance_calculations.m_model_player_data.health_summary.ToString();
        string playerAtackString = m_character_balance_calculations.m_model_player_data.damage_summary.ToString();
        float playerLV_curr = m_character_balance_calculations.m_model_player_data.m_level_player;
        float playerLV_max = m_model.GetItem<ReputationLevel>().Value;
        float sliderVal;
        sliderVal = playerLV_curr / playerLV_max;
        m_sliderCharacterLevel.GetComponent<Slider>().value = sliderVal;//NEED TO PROCESSING
        m_localize_Text_health_player.GetComponent<LocalizationParamsManager>().SetParameterValue("VALUE", playerHealthString);
        m_localize_Text_atack_player.GetComponent<LocalizationParamsManager>().SetParameterValue("VALUE", playerAtackString);
        m_localize_LV_min_max_player.GetComponent<LocalizationParamsManager>().SetParameterValue("VALUE", playerLV_curr.ToString());
        m_localize_LV_min_max_player.GetComponent<LocalizationParamsManager>().SetParameterValue("MAXVALUE", playerLV_max.ToString());
    }
    internal void ReupdateAttributes(ItemSlotAmmunition itemSlotAmmunition)
    {
        if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.head)
        {
            m_curEqipItem1.m_TMPLevelItem.text = $"lv {itemSlotAmmunition.m_level_item.ToString()}";
        }
        else if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.weapon)
        {
            m_curEqipItem2.m_TMPLevelItem.text = $"lv {itemSlotAmmunition.m_level_item.ToString()}";
        }
        else if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.body)
        {
            m_curEqipItem3.m_TMPLevelItem.text = $"lv {itemSlotAmmunition.m_level_item.ToString()}";
        }
        else if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.legs)
        {
            m_curEqipItem4.m_TMPLevelItem.text = $"lv {itemSlotAmmunition.m_level_item.ToString()}";
        }
    }
    private void RestoreBagItems()
    {
        List<ModelItemAmmunition> modelItemAmmunitionList = new List<ModelItemAmmunition>();
        ItemSlotAmmunition itemSlotAmmu;
        for (int i = 0; i < m_model.DataGame.m_bag_items_inventory.Count; i++)
        {
            itemSlotAmmu = new ItemSlotAmmunition();
            itemSlotAmmu.m_my_id_string = m_model.DataGame.m_bag_items_inventory[i].m_my_id_string;
            itemSlotAmmu.m_id_ammunition_item = m_model.DataGame.m_bag_items_inventory[i].m_id_ammunition_item;
            itemSlotAmmu.m_item_type_ammunition = m_model.DataGame.m_bag_items_inventory[i].m_item_type_ammunition;
            itemSlotAmmu.m_level_item = m_model.DataGame.m_bag_items_inventory[i].m_level_item;
            itemSlotAmmu.m_rank = m_model.DataGame.m_bag_items_inventory[i].m_rank;
            itemSlotAmmu.m_base_deviation = m_model.DataGame.m_bag_items_inventory[i].m_base_deviation;
            itemSlotAmmu.m_level_deviation = m_model.DataGame.m_bag_items_inventory[i].m_level_deviation;

            m_inventoryBag.m_list_items_bag.Add(itemSlotAmmu);
            
            RestoreItemsView(itemSlotAmmu, m_model.DataGame.m_bag_items_inventory[i].m_rank, m_model.DataGame.m_bag_items_inventory[i].m_id_ammunition_item);
        }
        m_inventoryBag.ReupdateBagAmmunition();
    }
    internal void RestoreCurrentItems()
    {
        List<ItemSlotAmmunition> eqipItemsList = new List<ItemSlotAmmunition>();
        ItemSlotAmmunition itemSlotAmmu;
        for (int i = 0; i < m_model.DataGame.m_equiped_items_inventory.Count; i++)
        {
            itemSlotAmmu = new ItemSlotAmmunition();
            itemSlotAmmu.m_my_id_string = m_model.DataGame.m_equiped_items_inventory[i].m_my_id_string;
            itemSlotAmmu.m_id_ammunition_item = m_model.DataGame.m_equiped_items_inventory[i].m_id_ammunition_item;
            itemSlotAmmu.m_item_type_ammunition = m_model.DataGame.m_equiped_items_inventory[i].m_item_type_ammunition;
            itemSlotAmmu.m_level_item = m_model.DataGame.m_equiped_items_inventory[i].m_level_item;
            itemSlotAmmu.m_rank = m_model.DataGame.m_equiped_items_inventory[i].m_rank;
            itemSlotAmmu.m_base_deviation = m_model.DataGame.m_equiped_items_inventory[i].m_base_deviation;
            itemSlotAmmu.m_level_deviation = m_model.DataGame.m_equiped_items_inventory[i].m_level_deviation;
            ItemConfig item_conf = m_items_resources.m_list_all_items.FirstOrDefault(x => x.m_id_ammunition_item == itemSlotAmmu.m_id_ammunition_item);
            itemSlotAmmu.itemSprite = item_conf?.itemSprite;
            itemSlotAmmu.frameSprite = GetFrameSpriteRank(itemSlotAmmu.m_rank);
            m_currentEqipment.EquipItem(itemSlotAmmu,true);
        }
    }

    private void RestoreItemsView(ItemSlotAmmunition itemSlotAmmu, GlobalEnum.RankType rankType, GlobalEnum.IDsItemsEquipment idItem)
    {
        if (itemSlotAmmu.m_rank == rankType)
        {
            RankConfig rank_conf = m_items_resources.m_list_all_rank_configs.FirstOrDefault(x => x.m_id_rank_item == rankType);
            itemSlotAmmu.frameSprite = rank_conf.m_sprite_frame;
        }
        if (itemSlotAmmu.m_id_ammunition_item == idItem)
        {
            ItemConfig item_conf = m_items_resources.m_list_all_items.FirstOrDefault(x => x.m_id_ammunition_item == idItem);
            itemSlotAmmu.itemSprite = item_conf.itemSprite;
        }
    }
    private void RestoreScrolls()
    {
        ItemSlotScrolls itemSlotScrolls;
        for (int i = 0; i < m_model.DataGame.m_scrolls_items_inventory.Count; i++)
        {
            itemSlotScrolls = new ItemSlotScrolls();
            itemSlotScrolls.m_id_scrolls_item = m_model.DataGame.m_scrolls_items_inventory[i].m_id_scrolls_item;
            itemSlotScrolls.m_scroll_type = m_model.DataGame.m_scrolls_items_inventory[i].m_scroll_type;
            itemSlotScrolls.m_int_scrollcount = m_model.DataGame.m_scrolls_items_inventory[i].m_int_scrollcount;
            RestoreScrollView(itemSlotScrolls, m_model.DataGame.m_scrolls_items_inventory[i].m_scroll_type);
            if (itemSlotScrolls.m_int_scrollcount != 0)
            {
                m_inventoryBag.m_list_items_scrolls.Add(itemSlotScrolls);
            }
        }
        m_inventoryBag.ReupdateBagScrolls();
    }
    
    private void RestoreScrollView(ItemSlotScrolls itemSlotScrolls,GlobalEnum.ScrollType scrollType)
    {
        if (itemSlotScrolls.m_scroll_type == scrollType)
        {
            ScrollConfig scroll_conf = m_scrolls_config.m_list_all_scrolls.FirstOrDefault(x => x.m_item_type_scrolls == scrollType);
            itemSlotScrolls.frameSprite = scroll_conf.frameSprite;
            itemSlotScrolls.itemSprite = scroll_conf.itemSprite;
        }
    }

    public void AddAmunitionItem(GlobalEnum.IDsItemsEquipment id, GlobalEnum.RankType rank, int level_item)
    {
        ItemConfig item_conf = m_items_resources.m_list_all_items.FirstOrDefault(x => x.m_id_ammunition_item == id);
        if (item_conf != null)
        {
            var deviation =
                m_character_balance_calculations.GetItemBaseDeviation(item_conf.m_item_type_ammunition, rank);
            m_inventoryBag.RegisterAmmunitionItem(item_conf, rank, level_item, Random.Range(-deviation, deviation+1), 0);
        }
    }
    public void AddScrollsItem(GlobalEnum.IDsScrollsEquipment scrollId)
    {
        ScrollConfig scroll_conf = m_scrolls_config.m_list_all_scrolls.FirstOrDefault(x => x.m_id_scrolls_item == scrollId);
        if (scroll_conf != null)
        {
            m_inventoryBag.RegisterScroll(scroll_conf);
            ItemSlotScrolls scrollBag = m_inventoryBag.m_list_items_scrols_bag_objects.Find(x => x.m_id_scrolls_item == scrollId);
            scrollBag.gameObject.SetActive(true);
        }
    }

    internal List<ItemSlotAmmunition> GetCurrentEquipment()
    {
        List<ItemSlotAmmunition> m_list_equipment = new List<ItemSlotAmmunition>();
        m_list_equipment.Add(m_currentEqipment.typeHeadInventory);
        m_list_equipment.Add(m_currentEqipment.typeBodyInventory);
        m_list_equipment.Add(m_currentEqipment.typeLegsInventory);
        m_list_equipment.Add(m_currentEqipment.typeWeaponInventory);
        return m_list_equipment;
    }
    public void DebugItem()//test
    {
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_body_greenjacket, GlobalEnum.RankType.epic, 1);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_body_jacket, GlobalEnum.RankType.legend, 2);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_body_purplejacket, GlobalEnum.RankType.legend, 3);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_body_redjacket, GlobalEnum.RankType.epic, 4);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_body_whitejacket, GlobalEnum.RankType.common, 5);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_body_yellowjacket, GlobalEnum.RankType.epic, 6);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_head_gasmask, GlobalEnum.RankType.legend, 7);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_head_greenmask, GlobalEnum.RankType.rare, 8);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_head_mask, GlobalEnum.RankType.common, 9);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_head_redmask, GlobalEnum.RankType.epic, 10);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_head_whitemask, GlobalEnum.RankType.great, 11);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_head_yellowmask, GlobalEnum.RankType.legend, 12);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_legs_blackboots, GlobalEnum.RankType.rare, 13);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_legs_greensneakers, GlobalEnum.RankType.epic, 14);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_legs_purplesneakers, GlobalEnum.RankType.great, 15);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_legs_redsneakers, GlobalEnum.RankType.legend, 16);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_legs_sneakers, GlobalEnum.RankType.rare, 17);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_legs_yellowsneakers, GlobalEnum.RankType.common, 18);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_weapon_bow, GlobalEnum.RankType.epic, 19);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_weapon_crossbow, GlobalEnum.RankType.great, 20);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_weapon_pistol, GlobalEnum.RankType.rare, 21);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_weapon_plasmagun, GlobalEnum.RankType.common, 22);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_weapon_rocket_launcher, GlobalEnum.RankType.epic, 23);
        AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_weapon_sniper_rifle, GlobalEnum.RankType.great, 24);
    }
    public void DebugScroll()//test
    {
       AddScrollsItem(debugIdScroll);

       AddScrollsItem(GlobalEnum.IDsScrollsEquipment.scrollHead);
       AddScrollsItem(GlobalEnum.IDsScrollsEquipment.scrollWeapon);
       AddScrollsItem(GlobalEnum.IDsScrollsEquipment.scrollBody);
       AddScrollsItem(GlobalEnum.IDsScrollsEquipment.scrollLeg);
        AddScrollsItem(GlobalEnum.IDsScrollsEquipment.scrollKnowledgeBook);
    }
    #region Not Used
    public ItemSlotAmmunition GetCopyItemAmunitions(ItemSlotAmmunition copy_item)
    {
        ItemSlotAmmunition item_ = new ItemSlotAmmunition();
        item_.m_id_ammunition_item = copy_item.m_id_ammunition_item;
        item_.m_item_type_ammunition = copy_item.m_item_type_ammunition;
        item_.m_rank = copy_item.m_rank;
        item_.itemSprite = copy_item.itemSprite;
        item_.frameSprite = copy_item.frameSprite;
        return item_;
    }
    public ItemSlotScrolls GetCopyScrollsAmmunitions(ItemSlotScrolls copy_item)
    {
        ItemSlotScrolls item_ = new ItemSlotScrolls();
        item_.m_id_scrolls_item = copy_item.m_id_scrolls_item;
        item_.m_scroll_type = copy_item.m_scroll_type;
        item_.itemSprite = copy_item.itemSprite;
        item_.frameSprite = copy_item.frameSprite;
        return item_;
    }
    #endregion

    public string WriteNewAmmunitionID_string(GlobalEnum.IDsItemsEquipment id) // THIS IS GENERATE LIST ALL STRING IDs ALL ITIEMS IN GAME
    {
        m_list_all_string_IDs_ammunition_items.Clear();
        m_inventoryBag.m_list_items_bag.ForEach(x =>
        {
            if (x.m_my_id_string != "")
                m_list_all_string_IDs_ammunition_items.Add(x.m_my_id_string);
            });
        m_currentEqipment.m_list_current_eqipment.ForEach(x =>
        {
            if (x.m_my_id_string != "")
                m_list_all_string_IDs_ammunition_items.Add(x.m_my_id_string);
        });
        int base_value = 1;
        string id_ = $"{id.ToString()}_{base_value}";
        bool is_id_write = false;

        while (!is_id_write)    
        {
            if (m_list_all_string_IDs_ammunition_items.Contains(id_))
            {
                base_value += 1;
                id_ = $"{id.ToString()}_{base_value}";
            }
            else
            {
                m_list_all_string_IDs_ammunition_items.Add(id_);
                ///// ---> SAVE TO MODEL THIS LIST
                is_id_write = true;
                return (id_);
            }
        }
        return null;
    }
    public void CharacterPopUP()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        popUpCharacter.m_btn_close_pop_up.onClick.RemoveAllListeners();
        popUpCharacter.OpenPopUp();
        popUpCharacter.m_btn_close_pop_up.onClick.AddListener(() =>
        {
            AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
            popUpCharacter.ClosePopUp();
        });
    }
    public void WeaponPopUP(Action onClickItem, ItemSlotAmmunition itemSlotAmmunition)
    {
        if(itemSlotAmmunition.m_id_ammunition_item != GlobalEnum.IDsItemsEquipment.empty)
        {
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["popup_type"] = itemSlotAmmunition.m_item_type_ammunition.ToString();
            parametres["popup_name"] = itemSlotAmmunition.m_id_ammunition_item.ToString();
            AnalyticManager.Instance.CustomEvent("inventory_popup", parametres, AnalyticsType.All);
        }
        popUpWeapon.gameObject.SetActive(true);
        popUpWeapon.GetComponent<Button>().onClick.AddListener(() =>
        {
            ClosePopUP(popUpWeapon.gameObject);
        });
        popUpWeapon.m_selectButton.onClick.RemoveAllListeners();
        popUpWeapon.m_selectButton.onClick.AddListener(()=>
        {
            AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.equip);
            onClickItem.Invoke();
            ClosePopUP(popUpWeapon.gameObject);
            m_inventoryBag.SortingItems();

        });
        popUpWeapon.m_upgradeButton.onClick.RemoveAllListeners();
        popUpWeapon.m_upgradeButton.onClick.AddListener(() =>
        {
            AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
                m_inventoryBag.UpgradeLevelItem(itemSlotAmmunition);
        });
        popUpWeapon.InitializePopUpsItemsView(itemSlotAmmunition);
    }

    public void TurnOffUneqip()
    {
        m_UnEqipBtn.gameObject.SetActive(false);
    }

    public void DeeqipPopUP( ItemSlotAmmunition itemSlotAmmunition)
    {
        popUpWeapon.gameObject.SetActive(true);
        popUpWeapon.GetComponent<Button>().onClick.AddListener(() =>
        {
            AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
            TurnOffUneqip();
            ClosePopUP(popUpWeapon.gameObject);
        });
        m_UnEqipBtn.onClick.AddListener(() =>
        {
            AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.unequip);
            ClosePopUP(popUpWeapon.gameObject);

        });
        popUpWeapon.m_upgradeButton.onClick.RemoveAllListeners();
        popUpWeapon.m_upgradeButton.onClick.AddListener(() =>
        {
            AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
                m_inventoryBag.UpgradeCurrLevelItem(itemSlotAmmunition);
                RestoreCurrentItems();
                ReupdateAttributes(itemSlotAmmunition);
        });
        popUpWeapon.InitializePopUpsItemsView(itemSlotAmmunition);
    }

    public void ScrollsPopUP(ItemSlotScrolls thatScroll)
    {
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        if (thatScroll != null)
        {
            parametres["popup_type"] = "blueprint";
            parametres["popup_name"] = thatScroll.m_id_scrolls_item.ToString();
            AnalyticManager.Instance.CustomEvent("inventory_popup", parametres, AnalyticsType.All);
        }
        int i = thatScroll.m_int_scrollcount;
        popUpScroll.GetComponent<ScrollsPopUp>().m_scrollCount = i;
        popUpScroll.gameObject.SetActive(true);

        popUpScroll.GetComponent<Button>().onClick.AddListener(() =>
        {
            ClosePopUP(popUpScroll);
        });
    }
    public void ScrollsPopUPInit(ItemSlotScrolls itemSlotScrolls)
    {
        popUpScroll.GetComponent<ScrollsPopUp>().InitializePopupScrolls(itemSlotScrolls);
    }
    public void ClosePopUP(GameObject popUp)
    {
        popUp.gameObject.SetActive(false);

    }

    internal int GetScrollCountOfType(GlobalEnum.ScrollType scrollType)
    {
        ItemSlotScrolls scrollBag = m_inventoryBag.m_list_items_scrols_bag_objects.Find(item => item.m_scroll_type == scrollType);
        int scrollsCount_;
        if (scrollBag == null)
        {
            scrollsCount_ = 0;
        }
        else
        {
            scrollsCount_ = scrollBag.m_int_scrollcount;
        }
        return scrollsCount_;
    }
    internal void SubstractScrollCountOfType(GlobalEnum.ScrollType scrollType,int Amount)
    {
        ItemSlotScrolls scrollBag = m_inventoryBag.m_list_items_scrols_bag_objects.Find(item => item.m_scroll_type == scrollType);
        int scrollsCount_;
        if (scrollBag == null)
        {
            scrollsCount_ = 0;
        }
        else
        {
            scrollsCount_ = scrollBag.m_int_scrollcount - Amount;
        }
        foreach (TMP_Text _text in scrollBag.GetComponentsInChildren<TMP_Text>())
        {
            _text.text = $"{"x"}{scrollsCount_.ToString()}";
        }
        scrollBag.m_int_scrollcount = scrollsCount_;
        if (scrollBag.m_int_scrollcount <= 0)
        {
            scrollBag.gameObject.SetActive(false);
        }
        m_inventoryBag.SaveModelItemScroll();
    }
    internal void AddScrollCountOfType(GlobalEnum.ScrollType scrollType, int Amount)
    {
        ItemSlotScrolls scrollBag = m_inventoryBag.m_list_items_scrols_bag_objects.Find(item => item.m_scroll_type == scrollType);
        int scrollsCount_;
        if (scrollBag == null)
        {
            scrollsCount_ = 0;
        }
        else
        {
            scrollsCount_ = scrollBag.m_int_scrollcount + Amount;

            foreach (TMP_Text _text in scrollBag.GetComponentsInChildren<TMP_Text>())
            {
                _text.text = $"{"x"}{scrollsCount_.ToString()}";
            }
            scrollBag.m_int_scrollcount = scrollsCount_;

            if (scrollBag.m_int_scrollcount <= 0)
            {
                scrollBag.gameObject.SetActive(false);
            }
        }

    }
    internal Sprite GetFrameSpriteRank(GlobalEnum.RankType rank)
    {
        RankConfig rank_conf = m_items_resources.m_list_all_rank_configs.FirstOrDefault(x => x.m_id_rank_item == rank);
        return rank_conf.m_sprite_frame;
    }
    internal Sprite GetEqipFrameSpriteRank(GlobalEnum.RankType rank)
    {
        RankConfig rank_conf = m_items_resources.m_list_all_rank_configs.FirstOrDefault(x => x.m_id_rank_item == rank);
        return rank_conf.m_sprite_equp_frame;
    }
    internal Sprite GetSpriteScroll(GlobalEnum.ScrollType type)
    {
        ScrollConfig scrollConfig = m_scrolls_config.m_list_all_scrolls.FirstOrDefault(x => x.m_item_type_scrolls == type);
        return scrollConfig.itemSprite;
    }
}