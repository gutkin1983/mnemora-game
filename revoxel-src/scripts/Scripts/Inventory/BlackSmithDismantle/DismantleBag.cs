using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System.Linq;
using Zenject;
using Model;
using I2.Loc;
using UnityEngine.UI;
using TMPro;
using System;
using GameCore.Scripts.Rewards;

public class DismantleBag : MonoBehaviour
{
    [Header("Scene objects")]
    [SerializeField] internal ConfigDismantle m_config_Dismantle;
    [SerializeField] internal ControllerForge m_controllerForge;
    [SerializeField] internal CurrentEqipment m_currentEqipment;
    private GameObject item;
    [SerializeField] internal GameObject m_dismantlePopUp_YouShure;
    [SerializeField] internal Button m_button_Confirm_YouShure;
    [SerializeField] internal ForgingPopUp m_dismantlePopUpSuccessful;// must be dismantlePOpup Type
    [SerializeField] internal GameObject itemPrefab;
    [SerializeField] internal Sprite m_LockSprite;
    [SerializeField] internal Sprite m_CheckMarkSprite;

    [Header("Scene objects")]

    [SerializeField] internal Button m_button_Dismantle;

    [SerializeField] internal GameObject m_slotBitCoin;
    [SerializeField] internal GameObject m_slotHead;
    [SerializeField] internal GameObject m_slotWeapon;
    [SerializeField] internal GameObject m_slotBody;
    [SerializeField] internal GameObject m_slotLegs;

    [SerializeField] internal GameObject m_FXoff_BitCoin;
    [SerializeField] internal GameObject m_FXoff_slotHead;
    [SerializeField] internal GameObject m_FXoff_slotWeapon;
    [SerializeField] internal GameObject m_FXoff_slotBody;
    [SerializeField] internal GameObject m_FXoff_slotLegs;

    [SerializeField] internal GameObject m_FXon_BitCoin;
    [SerializeField] internal GameObject m_FXon_slotHead;
    [SerializeField] internal GameObject m_FXon_slotWeapon;
    [SerializeField] internal GameObject m_FXon_slotBody;
    [SerializeField] internal GameObject m_FXon_slotLegs;

    [SerializeField] internal GameObject m_success_slotBitCoin;
    [SerializeField] internal GameObject m_success_slotHead;
    [SerializeField] internal GameObject m_success_slotWeapon;
    [SerializeField] internal GameObject m_success_slotBody;
    [SerializeField] internal GameObject m_success_slotLegs;
    [SerializeField] internal RectTransform m_sparePartsDismantled;


    [Header("UI")]
    [SerializeField] internal ContentSizeFitter m_scrollContainerDismantle;
    [SerializeField] internal ContentSizeFitter m_BagContainer;
    [SerializeField] internal Image m_popUp_BG;


    [Header("Zenject")]
    private MainMenuView m_mainMenuView;
    private SaveManager m_saveManger;
    private ModelData m_model;
    private CharactersBalanceCalculations m_character_balance;
    private DailyQuestsTracker m_daily_quests_tracker;
    private CharactersBalanceCalculations m_balance_calculator;

    [Header("Lists&Configs")]
    [SerializeField] private WeaponBaseConfig m_weapon_base_config;
    [SerializeField] private ArmorBaseConfig m_armor_Head_config;
    [SerializeField] private ArmorBaseConfig m_armor_Body_config;
    [SerializeField] private ArmorBaseConfig m_armor_Legs_config;

    private List<ItemSlotAmmunition> m_list_dismantle_items_ammunitions = new List<ItemSlotAmmunition>();
    private List<ItemSlotAmmunition> m_list_dismantle_candidates = new List<ItemSlotAmmunition>();

    [Header("Variables")]
    private int m_successCount;

    private int m_bitCoinQuantity;
    private int m_bluerprint_head;
    private int m_bluerprint_body;
    private int m_bluerprint_weapon;
    private int m_bluerprint_legs;

    // [SerializeField] private Sprite pressedSprite;
    // [SerializeField] private Sprite un_pressedSprite;

    // SpriteState spr_state = new SpriteState();

    float xDelta;
    float yDelta;

    [Inject]
    private void Initialize(SaveManager saveManager, ModelData modelData, CharactersBalanceCalculations charactersBalance,
        MainMenuView mainMenuView, DailyQuestsTracker daily_quests_tracker, CharactersBalanceCalculations balance_calculator)
    {
        m_mainMenuView = mainMenuView;
        m_saveManger = saveManager;
        m_model = modelData;
        m_character_balance = charactersBalance;
        m_daily_quests_tracker = daily_quests_tracker;
        m_balance_calculator = balance_calculator;
    }
    private void Start()
    {
        m_button_Dismantle.gameObject.SetActive(false);
        //xDelta = m_sparePartsDismantled.sizeDelta.x;
        //yDelta = m_sparePartsDismantled.sizeDelta.y;
    }

    private int CalculateBitCoin()
    {
        int KPB = 0;
        int upgrade_coin_cost = 0;
        int upgrade_coin_cost_d = 0;
        int soft_currency = 0;
        int currLevel = 0;

        List<ItemSlotAmmunition> m_list_dismantle = new List<ItemSlotAmmunition>();

        for (int i = 0; i < m_list_dismantle_candidates.Count; i++)
        {
            if (m_list_dismantle_candidates[i].m_isDismantle == true)
            {
                m_list_dismantle.Add(m_list_dismantle_candidates[i]);
            }
        }
        for (int x = 0; x < m_list_dismantle.Count; x++)
        {
            currLevel = m_list_dismantle[x].m_level_item;
            {
                for (int z = 0; z < m_config_Dismantle.m_dismantleConfigs.Count; z++)
                {
                    if (m_config_Dismantle.m_dismantleConfigs[z].equipment_type == m_list_dismantle[x].m_item_type_ammunition)
                    {
                        if (m_list_dismantle[x].m_item_type_ammunition == GlobalEnum.ItemType.head ^
                            m_list_dismantle[x].m_item_type_ammunition == GlobalEnum.ItemType.body ^
                            m_list_dismantle[x].m_item_type_ammunition == GlobalEnum.ItemType.legs)
                        {
                            if (m_list_dismantle[x].m_rank == GlobalEnum.RankType.common)
                            {
                                soft_currency = m_config_Dismantle.m_dismantleConfigs[z].soft_currency_common;
                            }
                            else if (m_list_dismantle[x].m_rank == GlobalEnum.RankType.great)
                            {
                                soft_currency = m_config_Dismantle.m_dismantleConfigs[z].soft_currency_great;
                            }
                            else if (m_list_dismantle[x].m_rank == GlobalEnum.RankType.rare)
                            {
                                soft_currency = m_config_Dismantle.m_dismantleConfigs[z].soft_currency_rare;
                            }
                            else if (m_list_dismantle[x].m_rank == GlobalEnum.RankType.epic)
                            {
                                soft_currency = m_config_Dismantle.m_dismantleConfigs[z].soft_currency_epic;
                            }
                            else if (m_list_dismantle[x].m_rank == GlobalEnum.RankType.legend)
                            {
                                soft_currency = m_config_Dismantle.m_dismantleConfigs[z].soft_currency_legend;
                            }
                            if (m_list_dismantle[x].m_item_type_ammunition == GlobalEnum.ItemType.head)
                            {
                                upgrade_coin_cost = m_armor_Head_config.upgrade_coin_cost;
                            }
                            else if (m_list_dismantle[x].m_item_type_ammunition == GlobalEnum.ItemType.body)
                            {
                                upgrade_coin_cost = m_armor_Body_config.upgrade_coin_cost;
                            }
                            else if (m_list_dismantle[x].m_item_type_ammunition == GlobalEnum.ItemType.legs)
                            {
                                upgrade_coin_cost = m_armor_Legs_config.upgrade_coin_cost;
                            }
                            upgrade_coin_cost_d = m_weapon_base_config.upgrade_coin_cost_d;
                        }
                        else if (m_list_dismantle[x].m_item_type_ammunition == GlobalEnum.ItemType.weapon)
                        {
                            if (m_list_dismantle[x].m_rank == GlobalEnum.RankType.common)
                            {
                                soft_currency = m_config_Dismantle.m_dismantleConfigs[z].soft_currency_common;
                            }
                            else if (m_list_dismantle[x].m_rank == GlobalEnum.RankType.great)
                            {
                                soft_currency = m_config_Dismantle.m_dismantleConfigs[z].soft_currency_great;
                            }
                            else if (m_list_dismantle[x].m_rank == GlobalEnum.RankType.rare)
                            {
                                soft_currency = m_config_Dismantle.m_dismantleConfigs[z].soft_currency_rare;
                            }
                            else if (m_list_dismantle[x].m_rank == GlobalEnum.RankType.epic)
                            {
                                soft_currency = m_config_Dismantle.m_dismantleConfigs[z].soft_currency_epic;
                            }
                            else if (m_list_dismantle[x].m_rank == GlobalEnum.RankType.legend)
                            {
                                soft_currency = m_config_Dismantle.m_dismantleConfigs[z].soft_currency_legend;
                            }
                            upgrade_coin_cost = m_weapon_base_config.upgrade_coin_cost;
                            upgrade_coin_cost_d = m_weapon_base_config.upgrade_coin_cost_d;
                        }
                    }
                }
            }
            KPB = soft_currency + (currLevel - 1) * (upgrade_coin_cost + (upgrade_coin_cost + upgrade_coin_cost_d * (currLevel - 2))) / 2;
            m_bitCoinQuantity += KPB;
        }
        return KPB;
    }

    private void CalculateBlueprint()
    {
        float blueprint_weapon_cost_q = 0;
        int blueprint_count = 0;
        int currLevel = 0;
        List<ItemSlotAmmunition> m_list_dismantle = new List<ItemSlotAmmunition>();

        for (int i = 0; i < m_list_dismantle_candidates.Count; i++)
        {
            if (m_list_dismantle_candidates[i].m_isDismantle == true)
            {
                m_list_dismantle.Add(m_list_dismantle_candidates[i]);
            }
        }
        for (int x = 0; x < m_list_dismantle.Count; x++)
        {
            currLevel = m_list_dismantle[x].m_level_item;
            {
                for (int z = 0; z < m_config_Dismantle.m_dismantleConfigs.Count; z++)
                {
                    if (m_config_Dismantle.m_dismantleConfigs[z].equipment_type == m_list_dismantle[x].m_item_type_ammunition)
                    {
                        if (m_list_dismantle[x].m_item_type_ammunition == GlobalEnum.ItemType.head ^
                            m_list_dismantle[x].m_item_type_ammunition == GlobalEnum.ItemType.body ^
                            m_list_dismantle[x].m_item_type_ammunition == GlobalEnum.ItemType.legs)
                        {
                            if (m_list_dismantle[x].m_rank == GlobalEnum.RankType.common)
                            {
                                blueprint_count = m_config_Dismantle.m_dismantleConfigs[z].blueprint_count_common;
                            }
                            else if (m_list_dismantle[x].m_rank == GlobalEnum.RankType.great)
                            {
                                blueprint_count = m_config_Dismantle.m_dismantleConfigs[z].blueprint_count_great;
                            }
                            else if (m_list_dismantle[x].m_rank == GlobalEnum.RankType.rare)
                            {
                                blueprint_count = m_config_Dismantle.m_dismantleConfigs[z].blueprint_count_rare;
                            }
                            else if (m_list_dismantle[x].m_rank == GlobalEnum.RankType.epic)
                            {
                                blueprint_count = m_config_Dismantle.m_dismantleConfigs[z].blueprint_count_epic;
                            }
                            else if (m_list_dismantle[x].m_rank == GlobalEnum.RankType.legend)
                            {
                                blueprint_count = m_config_Dismantle.m_dismantleConfigs[z].blueprint_count_legend;
                            }
                            blueprint_weapon_cost_q = m_weapon_base_config.blueprint_weapon_cost_q;
                        }
                        else if (m_list_dismantle[x].m_item_type_ammunition == GlobalEnum.ItemType.weapon)
                        {
                            if (m_list_dismantle[x].m_rank == GlobalEnum.RankType.common)
                            {
                                blueprint_count = m_config_Dismantle.m_dismantleConfigs[z].blueprint_count_common;
                            }
                            else if (m_list_dismantle[x].m_rank == GlobalEnum.RankType.great)
                            {
                                blueprint_count = m_config_Dismantle.m_dismantleConfigs[z].blueprint_count_great;
                            }
                            else if (m_list_dismantle[x].m_rank == GlobalEnum.RankType.rare)
                            {
                                blueprint_count = m_config_Dismantle.m_dismantleConfigs[z].blueprint_count_rare;
                            }
                            else if (m_list_dismantle[x].m_rank == GlobalEnum.RankType.epic)
                            {
                                blueprint_count = m_config_Dismantle.m_dismantleConfigs[z].blueprint_count_epic;
                            }
                            else if (m_list_dismantle[x].m_rank == GlobalEnum.RankType.legend)
                            {
                                blueprint_count = m_config_Dismantle.m_dismantleConfigs[z].blueprint_count_legend;
                            }
                            blueprint_weapon_cost_q = m_weapon_base_config.blueprint_weapon_cost_q;
                        }
                    }
                }
            }
            float i = Mathf.Pow(currLevel - 1, 2);
            float v = Mathf.Pow((currLevel - 1), (1 / blueprint_weapon_cost_q));
            float blueprint = ((5f * i * (2 * (currLevel - 1) + 1)) / (1 + 18 * v)) + blueprint_count;
            int bluepr = (int)Mathf.Ceil(blueprint);
            if (m_list_dismantle[x].m_item_type_ammunition == GlobalEnum.ItemType.head)
            {
                m_bluerprint_head += bluepr;
            }
            else if (m_list_dismantle[x].m_item_type_ammunition == GlobalEnum.ItemType.body)
            {
                m_bluerprint_body += bluepr;
            }
            else if (m_list_dismantle[x].m_item_type_ammunition == GlobalEnum.ItemType.legs)
            {
                m_bluerprint_legs += bluepr;
            }
            else if (m_list_dismantle[x].m_item_type_ammunition == GlobalEnum.ItemType.weapon)
            {
                m_bluerprint_weapon += bluepr;
            }
        }
    }

    public void FillingDismantleBagList()
    {
        ClearLists();
        ItemSlotAmmunition itemSlotAmmu;
        if (m_controllerForge.m_inventory_controller.m_inventoryBag.m_list_items_bag.Count != 0 && m_controllerForge.m_inventory_controller.m_inventoryBag.m_list_items_bag != null)
        {
            for (int i = 0; i < m_controllerForge.m_inventory_controller.m_inventoryBag.m_list_items_bag.Count; i++)
            {
                itemSlotAmmu = new ItemSlotAmmunition();
                itemSlotAmmu.m_my_id_string = m_controllerForge.m_inventory_controller.m_inventoryBag.m_list_items_bag[i].m_my_id_string;
                itemSlotAmmu.m_id_ammunition_item = m_controllerForge.m_inventory_controller.m_inventoryBag.m_list_items_bag[i].m_id_ammunition_item;
                itemSlotAmmu.m_item_type_ammunition = m_controllerForge.m_inventory_controller.m_inventoryBag.m_list_items_bag[i].m_item_type_ammunition;
                itemSlotAmmu.m_level_item = m_controllerForge.m_inventory_controller.m_inventoryBag.m_list_items_bag[i].m_level_item;
                itemSlotAmmu.m_rank = m_controllerForge.m_inventory_controller.m_inventoryBag.m_list_items_bag[i].m_rank;
                itemSlotAmmu.m_base_deviation = m_controllerForge.m_inventory_controller.m_inventoryBag.m_list_items_bag[i].m_base_deviation;
                itemSlotAmmu.m_level_deviation = m_controllerForge.m_inventory_controller.m_inventoryBag.m_list_items_bag[i].m_level_deviation;
                itemSlotAmmu.frameSprite = m_controllerForge.m_inventory_controller.m_inventoryBag.m_list_items_bag[i].frameSprite;
                itemSlotAmmu.itemSprite = m_controllerForge.m_inventory_controller.m_inventoryBag.m_list_items_bag[i].itemSprite;
                itemSlotAmmu.fromEqipFlag = false;
                m_list_dismantle_items_ammunitions.Add(itemSlotAmmu);
            }
        }
        if (m_model.DataGame.m_equiped_items_inventory.Count != 0 && m_model.DataGame.m_equiped_items_inventory != null)
        {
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
                itemSlotAmmu.frameSprite = m_currentEqipment.m_list_current_eqipment[i].frameSprite;///may be empty
                itemSlotAmmu.itemSprite = m_currentEqipment.m_list_current_eqipment[i].itemSprite;
                itemSlotAmmu.fromEqipFlag = true;

                ItemConfig item_conf = m_controllerForge.m_inventory_controller.m_items_resources.m_list_all_items.FirstOrDefault(x => x.m_id_ammunition_item == itemSlotAmmu.m_id_ammunition_item);
                itemSlotAmmu.itemSprite = item_conf?.itemSprite;
                itemSlotAmmu.frameSprite = m_controllerForge.m_inventory_controller.GetFrameSpriteRank(itemSlotAmmu.m_rank);
                m_list_dismantle_items_ammunitions.Add(itemSlotAmmu);
            }
        }
        AddToForgeBagItems(m_list_dismantle_items_ammunitions);
    }

    public void AddToForgeBagItems(List<ItemSlotAmmunition> list_registration_new_items)
    {
        for (int i = 0; i < list_registration_new_items.Count; i++)
        {
            item = Instantiate(itemPrefab, Vector2.zero, Quaternion.identity, m_BagContainer.transform) as GameObject;
            item.transform.SetParent(m_BagContainer.transform, false);
            item.transform.position = new Vector3(item.transform.position.x, item.transform.position.y, m_BagContainer.transform.position.z);
            InventorySlotView inventorySlotView = item.GetComponent<InventorySlotView>();
            ItemSlotAmmunition itemSlotAmmu = item.AddComponent(list_registration_new_items[i].GetType()) as ItemSlotAmmunition;
            itemSlotAmmu.m_my_inventory_slot_View = inventorySlotView;
            itemSlotAmmu.CopyDataEqip(list_registration_new_items[i]);
            itemSlotAmmu.LoadView();
            ItemSlotAmmunition item_copy = new ItemSlotAmmunition();
            item_copy.CopyDataEqip(itemSlotAmmu);
            inventorySlotView.ButtonObject.onClick.RemoveAllListeners();
            inventorySlotView.ButtonObject.onClick.AddListener(() =>
            {
                AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.add_equipment_dismantle);
                ProcessingDismantle(item_copy);
            });
            m_list_dismantle_candidates.Add(itemSlotAmmu);
        }
        SortingItemsForge(m_list_dismantle_candidates);
        StartCoroutine(WaitForSizeFitter());
        EqippedMark();
    }

    public void RestartContentSizeFitter()
    {
        m_scrollContainerDismantle.enabled = false;
        m_scrollContainerDismantle.enabled = true;
        m_BagContainer.enabled = false;
        m_BagContainer.enabled = true;
    }

    internal void SortingItemsForge(List<ItemSlotAmmunition> m_list_forge_items_sort)
    {
        var resultType = m_list_forge_items_sort.OrderBy(item => item.m_item_type_ammunition);
        m_list_forge_items_sort = resultType.ToList<ItemSlotAmmunition>();
        var resultLevel = m_list_forge_items_sort.OrderBy(item => item.m_level_item).Reverse();
        m_list_forge_items_sort = resultLevel.ToList<ItemSlotAmmunition>();

        var resultRank = m_list_forge_items_sort.OrderByDescending(item => item.m_rank);//.ThenBy(item => item.m_item_type_ammunition);
        m_list_forge_items_sort = resultRank.ToList<ItemSlotAmmunition>();
        
        var resultBaseDeviation = m_list_forge_items_sort.OrderByDescending(item => item.m_base_deviation);//.ThenBy(item => item.m_item_type_ammunition);
        m_list_forge_items_sort = resultBaseDeviation.ToList<ItemSlotAmmunition>();

        for (int i = 0; i < m_list_forge_items_sort.Count; i++)
        {
            m_list_forge_items_sort[i].transform.SetSiblingIndex(i);
        }
    }
    internal void EqippedMark()
    {
        for (int i = 0; i < m_list_dismantle_candidates.Count; i++)
        {
            if (m_list_dismantle_candidates[i].fromEqipFlag == true)
            {
                m_list_dismantle_candidates[i].m_my_inventory_slot_View.m_EqippedMark.SetActive(true);
            }
        }
    }
    private void ProcessingDismantle(ItemSlotAmmunition itemSlotAmmunition)
    {
        ItemSlotAmmunition thatSlotAmmunition = m_list_dismantle_candidates.Find(x => x.m_my_id_string == itemSlotAmmunition.m_my_id_string);
        InventorySlotView inventorySlotView = thatSlotAmmunition.m_my_inventory_slot_View;
        thatSlotAmmunition.m_isDismantle = true;
        inventorySlotView.lockSpriteObject.sprite = m_CheckMarkSprite;
        inventorySlotView.lockSpriteObject.gameObject.SetActive(true);
        inventorySlotView.ButtonObject.onClick.RemoveAllListeners();
        inventorySlotView.ButtonObject.onClick.AddListener(() =>
        {
            AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.drop_equipment_dismantle);
            CancelSelectedCandidate(thatSlotAmmunition);
        });
        SetSpareParts();
        ClearSparePartsQuantity();
        SparePartsCalculating();
    }
    private void ClearSparePartsQuantity()
    {
        m_bitCoinQuantity = 0;
        m_bluerprint_head = 0;
        m_bluerprint_body = 0;
        m_bluerprint_weapon = 0;
        m_bluerprint_legs = 0;
    }

    internal void CancelSelectedCandidate(ItemSlotAmmunition itemSlotAmmunition)
    {
        itemSlotAmmunition.m_isDismantle = false;
        itemSlotAmmunition.m_my_inventory_slot_View.lockSpriteObject.gameObject.SetActive(false);
        itemSlotAmmunition.m_my_inventory_slot_View.ButtonObject.onClick.RemoveAllListeners();
        itemSlotAmmunition.m_my_inventory_slot_View.ButtonObject.onClick.AddListener(() =>
                  {
                      AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
                      ProcessingDismantle(itemSlotAmmunition);
                  });
        SetSpareParts();
        ClearSparePartsQuantity();
        SparePartsCalculating();
        if (m_slotBitCoin.activeSelf == false)
        {
            m_button_Dismantle.gameObject.SetActive(false);
        }
    }
    private void SetSpareParts()
    {
        m_slotBitCoin.SetActive(false);
        m_slotHead.SetActive(false);
        m_slotWeapon.SetActive(false);
        m_slotBody.SetActive(false);
        m_slotLegs.SetActive(false);
        m_success_slotHead.SetActive(false);
        m_success_slotWeapon.SetActive(false);
        m_success_slotBody.SetActive(false);
        m_success_slotLegs.SetActive(false);

        for (int i = 0; i < m_list_dismantle_candidates.Count; i++)
        {
            if (m_list_dismantle_candidates[i].m_isDismantle == true)
            {
                m_slotBitCoin.SetActive(true);
                m_button_Dismantle.gameObject.SetActive(true);
                if (m_list_dismantle_candidates[i].m_item_type_ammunition == GlobalEnum.ItemType.head)
                {
                    m_slotHead.SetActive(true);
                }
                else if (m_list_dismantle_candidates[i].m_item_type_ammunition == GlobalEnum.ItemType.weapon)
                {
                    m_slotWeapon.SetActive(true);
                }
                else if (m_list_dismantle_candidates[i].m_item_type_ammunition == GlobalEnum.ItemType.body)
                {
                    m_slotBody.SetActive(true);
                }
                else if (m_list_dismantle_candidates[i].m_item_type_ammunition == GlobalEnum.ItemType.legs)
                {
                    m_slotLegs.SetActive(true);
                }
            }
        }
    }
    public void DismantleButton()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_dismantlePopUp_YouShure.SetActive(true);
      //  spr_state = m_button_Dismantle.spriteState;
      //  spr_state.pressedSprite = pressedSprite;
      //   m_button_Dismantle.spriteState = spr_state;
    }

    public void ConfirmYouShurePopUp()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.equipment_dismantle);
        for (int i = 0; i < m_list_dismantle_candidates.Count; i++)
        {
            if (m_list_dismantle_candidates[i].m_isDismantle == true)
            {
                Dictionary<string, object> parametres = new Dictionary<string, object>();
                parametres["type"] = m_list_dismantle_candidates[i].m_item_type_ammunition.ToString();
                parametres["name"] = m_list_dismantle_candidates[i].m_id_ammunition_item.ToString();
                parametres["rarity"] = m_list_dismantle_candidates[i].m_rank.ToString();
                AnalyticManager.Instance.CustomEvent("dismantled", parametres, AnalyticsType.All);
                m_list_dismantle_candidates[i].gameObject.SetActive(false);
                m_daily_quests_tracker.TrackQuestAction(GlobalEnum.DailyQuestType.bulk_dismantle, 1);
            }
        }
        CloseYouShurePopUp();
        ShowSuccessDismantle();
    }

    public void CloseYouShurePopUp()
    {
        m_dismantlePopUp_YouShure.SetActive(false);
    }

    private void SparePartsCalculating()
    {
        CalculateBitCoin();
        CalculateBlueprint();
        for (int i = 0; i < m_list_dismantle_candidates.Count; i++)
        {
            if (m_list_dismantle_candidates[i].m_isDismantle == true)
            {
                if (m_list_dismantle_candidates[i].m_item_type_ammunition == GlobalEnum.ItemType.head)
                {
                    CalculateSuccessDismantle(m_bluerprint_head, m_success_slotHead, m_FXon_slotHead);
                    CalculateSuccessDismantle(m_bluerprint_head, m_slotHead);
                }
                else if (m_list_dismantle_candidates[i].m_item_type_ammunition == GlobalEnum.ItemType.weapon)
                {
                    CalculateSuccessDismantle(m_bluerprint_weapon, m_success_slotWeapon, m_FXon_slotWeapon);
                    CalculateSuccessDismantle(m_bluerprint_weapon, m_slotWeapon);
                }
                else if (m_list_dismantle_candidates[i].m_item_type_ammunition == GlobalEnum.ItemType.body)
                {
                    CalculateSuccessDismantle(m_bluerprint_body, m_success_slotBody, m_FXon_slotBody);
                    CalculateSuccessDismantle(m_bluerprint_body, m_slotBody);
                }
                else if (m_list_dismantle_candidates[i].m_item_type_ammunition == GlobalEnum.ItemType.legs)
                {
                    CalculateSuccessDismantle(m_bluerprint_legs, m_success_slotLegs, m_FXon_slotLegs);
                    CalculateSuccessDismantle(m_bluerprint_legs, m_slotLegs);
                }
            }
        }
        CalculateSuccessDismantle(m_bitCoinQuantity, m_success_slotBitCoin, m_FXon_BitCoin);
        CalculateSuccessDismantle(m_bitCoinQuantity, m_slotBitCoin);
    }
    private void CalculateSuccessDismantle(int SpareParts, GameObject gameObj, GameObject m_FX = null)
    {
        if (SpareParts > 0)
        {
            gameObj.SetActive(true);
            if (m_FX != null)
            { m_FX.SetActive(true); }
           
        }
        foreach (TMP_Text _text in gameObj.gameObject.GetComponentsInChildren<TMP_Text>())
        {
            _text.text = $"{"x"}{SpareParts.ToString()}";
            return;
        }
    }
    private void ShowSuccessDismantle()
    {
        m_dismantlePopUpSuccessful.gameObject.SetActive(true); // popup turnON
        m_dismantlePopUpSuccessful.GetComponent<Button>().onClick.AddListener(() => {
           m_dismantlePopUpSuccessful.gameObject.SetActive(false);
           ClearSparePartsView();
           ClearSuccessSlotsView();
           DismantleCompleted();
           m_button_Dismantle.gameObject.SetActive(false);
           var bitCoins = m_model.GetItem<BitCoinCurrency>();
           m_model.GetItem<BitCoinCurrency>().Value += m_bitCoinQuantity;
           m_balance_calculator.CalculatePlayerModel();
         
           int _scrollHead = m_controllerForge.m_inventory_controller.GetScrollCountOfType(GlobalEnum.ScrollType.head);
           int _scrollWeapon = m_controllerForge.m_inventory_controller.GetScrollCountOfType(GlobalEnum.ScrollType.weapon);
           int _scrollBody = m_controllerForge.m_inventory_controller.GetScrollCountOfType(GlobalEnum.ScrollType.body);
           int _scrollLegs = m_controllerForge.m_inventory_controller.GetScrollCountOfType(GlobalEnum.ScrollType.legs);
         
           AddScrollCount(GlobalEnum.ScrollType.head, GlobalEnum.IDsScrollsEquipment.scrollHead, m_bluerprint_head);
           AddScrollCount(GlobalEnum.ScrollType.body, GlobalEnum.IDsScrollsEquipment.scrollBody, m_bluerprint_body);
           AddScrollCount(GlobalEnum.ScrollType.weapon, GlobalEnum.IDsScrollsEquipment.scrollWeapon, m_bluerprint_weapon);
           AddScrollCount(GlobalEnum.ScrollType.legs, GlobalEnum.IDsScrollsEquipment.scrollLeg, m_bluerprint_legs);
           m_bluerprint_head = 0; m_bluerprint_body = 0; m_bluerprint_weapon = 0; m_bluerprint_legs = 0;
        });
        SuccessCount(m_success_slotBitCoin);
        SuccessCount(m_success_slotWeapon);
        SuccessCount(m_success_slotHead);
        SuccessCount(m_success_slotBody);
        SuccessCount(m_success_slotLegs);

        if (m_successCount == 4)
        {
            m_sparePartsDismantled.sizeDelta = new Vector2(1500, m_sparePartsDismantled.sizeDelta.y);
        }
        else
        {
            m_sparePartsDismantled.sizeDelta = new Vector2(1745, 1100);
        }
        RestartContentSizeFitter();
        StartCoroutine(WaitForSizeFitter());
    }

    private void SuccessCount(GameObject gameObject)
        {
        if (gameObject.activeSelf)
        {
            m_successCount += 1;
        }
    }

    internal void AddScrollCount(GlobalEnum.ScrollType scrollType, GlobalEnum.IDsScrollsEquipment idsScrollType, int scrollCount )
    {
            m_controllerForge.m_inventory_controller.AddScrollsItem(idsScrollType);
            m_controllerForge.m_inventory_controller.AddScrollCountOfType(scrollType, scrollCount);
            m_controllerForge.m_inventory_controller.SubstractScrollCountOfType(scrollType, 1);
    }

    private void ClearSparePartsView()
    {
        for (int i = m_list_dismantle_candidates.Count - 1; i >= 0; i--)
        {
            if (m_list_dismantle_candidates[i].m_isDismantle == true)
            {
                m_list_dismantle_candidates.Remove(m_list_dismantle_candidates[i]);
            }
        }
        m_slotBitCoin.SetActive(false);
        m_slotHead.SetActive(false);
        m_slotWeapon.SetActive(false);
        m_slotBody.SetActive(false);
        m_slotLegs.SetActive(false);
    }
    private void ClearSuccessSlotsView()
    {
        m_success_slotBitCoin.SetActive(false);
        m_success_slotHead.SetActive(false);
        m_success_slotWeapon.SetActive(false);
        m_success_slotBody.SetActive(false);
        m_success_slotLegs.SetActive(false);
        m_successCount = 0;
    }
    internal void ClearDismantlePanel()
    {
        m_slotBitCoin.SetActive(false);
        m_slotHead.SetActive(false);
        m_slotWeapon.SetActive(false);
        m_slotBody.SetActive(false);
        m_slotLegs.SetActive(false);
        m_button_Dismantle.gameObject.SetActive(false);
    }

    internal void AddToListEqipItemsList(ItemSlotAmmunition itemSlotAmmunition)
    {
        ModelItemAmmunition modelItemAmmunition = new ModelItemAmmunition();
        modelItemAmmunition.m_my_id_string = itemSlotAmmunition.m_my_id_string;
        modelItemAmmunition.m_id_ammunition_item = itemSlotAmmunition.m_id_ammunition_item;
        modelItemAmmunition.m_level_item = itemSlotAmmunition.m_level_item;
        modelItemAmmunition.m_rank = itemSlotAmmunition.m_rank;
        modelItemAmmunition.m_base_deviation = itemSlotAmmunition.m_base_deviation;
        modelItemAmmunition.m_level_deviation = itemSlotAmmunition.m_level_deviation;
        modelItemAmmunition.m_item_type_ammunition = itemSlotAmmunition.m_item_type_ammunition;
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
    public void ClearLists()
    {
        for (int i = 0; i < m_list_dismantle_candidates.Count; i++)
        {
            m_list_dismantle_candidates[i].gameObject.SetActive(false);
        }
        m_list_dismantle_candidates.Clear();
        m_list_dismantle_items_ammunitions.Clear();
    }

    IEnumerator WaitForSizeFitter()
    {
        yield return new WaitForSeconds(0.001f);
        RestartContentSizeFitter();
    }

    internal void DismantleCompleted()
    {
        m_controllerForge.m_forge_bag.RemoveFromListEqipItemsList();
        m_controllerForge.m_inventory_controller.m_inventoryBag.m_list_items_bag.Clear();
        for (int i = 0; i < m_list_dismantle_candidates.Count; i++)
        {
            ItemSlotAmmunition itemSlot = m_list_dismantle_candidates[i];
            if (itemSlot.fromEqipFlag == false)
            {
                m_controllerForge.m_inventory_controller.m_inventoryBag.m_list_items_bag.Add(m_list_dismantle_candidates[i]);
              //  m_controllerForge.m_inventory_controller.m_inventoryBag.ReupdateBagAmmunition();
              //  m_controllerForge.m_inventory_controller.m_inventoryBag.SaveCurrentBagItemsAmmunition();
            }
            else if (itemSlot.fromEqipFlag == true)
            {
                AddToListEqipItemsList(itemSlot);
            }
        }
        //     m_controllerForge.m_inventory_controller.m_inventoryBag.ReupdateBagAmmunition();
        m_controllerForge.m_inventory_controller.m_inventoryBag.ReupdateBagAmmunition();
        m_controllerForge.m_inventory_controller.m_inventoryBag.SaveCurrentBagItemsAmmunition();
    }
}