using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System.Linq;
using Zenject;
using Model;
using I2.Loc;
using UnityEngine.UI;
using TMPro;
using GameCore.Scripts.Rewards;

public class ForgeBag : MonoBehaviour
{
    [Header("Global Links")]
    [SerializeField] internal ControllerForge m_controllerForge;
    [SerializeField] internal CurrentEqipment m_currentEqipment;

    [Header("Lists&Configs")]
    private List<ItemSlotAmmunition> m_list_forge_items_ammunitions = new List<ItemSlotAmmunition>();
    internal List<ItemSlotAmmunition> m_list_forge_items = new List<ItemSlotAmmunition>();
    internal List<ItemSlotAmmunition> m_list_forge_items_objects = new List<ItemSlotAmmunition>();
    private List<ItemSlotAmmunition> m_list_current_forge_items = new List<ItemSlotAmmunition>();
    internal List<ItemSlotAmmunition> m_list_selected_forge_items = new List<ItemSlotAmmunition>();

    [Header("Zenject")]
    private MainMenuView m_mainMenuView;
    private SaveManager m_saveManger;
    private ModelData m_model;
    private CharactersBalanceCalculations m_character_balance;
    private DailyQuestsTracker m_daily_quests_tracker;

    [Header("Scene Items")]
    private GameObject item;
    [SerializeField] internal ForgingPopUp m_forgingPopUp;
    [SerializeField] internal GameObject itemPrefab;
    [SerializeField] internal GameObject BagContainer;
    [SerializeField] internal Sprite m_LockSprite;
    [SerializeField] internal Sprite m_CheckMarkSprite;
    [SerializeField] internal CurEqipItem m_currentForge1;
    [SerializeField] internal CurEqipItem m_currentForge2;
    [SerializeField] internal CurEqipItem m_currentForge3;

   // [SerializeField] internal Image m_currentForgeImage1;
   // [SerializeField] internal Image m_currentForgeImage2;
   // [SerializeField] internal Image m_currentForgeImage3;
   //
    // [SerializeField] internal CurEqipItem m_currentFrameImage1;
    [SerializeField] internal Image m_currentFrameImage2;
    [SerializeField] internal Image m_currentFrameImage3;
                              
    [SerializeField] internal Image m_currentItemImage2;
    [SerializeField] internal Image m_currentItemImage3;

    [SerializeField] internal Sprite m_currentItemSpriteActive;
    [SerializeField] internal Sprite m_currentItemSpriteInactive;

    private Color colorOrig;


    [SerializeField] internal Button m_button_Forge;

    [SerializeField] internal Sprite m_defaultMainSprite;
    [SerializeField] internal Sprite m_defaultFrameSprite;
    [SerializeField] internal Sprite m_textolite_hollow_0;
    [SerializeField] internal Sprite m_textolite_hollow_1;
    [SerializeField] internal Sprite m_textolite_hollow_2;
    [SerializeField] internal Sprite m_textolite_hollow_3;
    [SerializeField] internal Sprite m_textolite_0;
    [SerializeField] internal Sprite m_textolite_1;

    [SerializeField] internal Button m_currentForge_Button_1;
    [SerializeField] internal Button m_currentForge_Button_2;
    [SerializeField] internal Button m_currentForge_Button_3;
    [SerializeField] internal Image m_textolite_hollow;
    [SerializeField] internal Image m_textolite_up;
    [SerializeField] internal Image m_textolite_down;

    [SerializeField] internal CurEqipItem SlotEqip1;
    [SerializeField] internal CurEqipItem SlotEqip2;
    [SerializeField] internal CurEqipItem SlotEqip3;
    [SerializeField] internal CurEqipItem SlotEqip4;

    [Header("UI")]
    [SerializeField] internal ContentSizeFitter m_scrollContainerForge;
    [SerializeField] internal ContentSizeFitter m_BagContainer;

    [Header("FX")]
    [SerializeField] internal GameObject m_FX_ForgeObject;
    [SerializeField] internal GameObject m_FX_Slot1;
    [SerializeField] internal GameObject m_FX_Slot2;
    [SerializeField] internal GameObject m_FX_Slot3;

    internal int previousMaxHp;
    private int m_add_count_objects;
    private List<CurEqipItem> _currentForges = new List<CurEqipItem>();
    internal ItemSlotAmmunition itemSlotForged;

    [Inject]
    private void Initialize(SaveManager saveManager, ModelData modelData, CharactersBalanceCalculations charactersBalance,
        MainMenuView mainMenuView, DailyQuestsTracker daily_quests_tracker)
    {
        m_mainMenuView = mainMenuView;
        m_saveManger = saveManager;
        m_model = modelData;
        m_character_balance = charactersBalance;
        m_daily_quests_tracker = daily_quests_tracker;
    }

    private void Start()
    {
        m_button_Forge.gameObject.SetActive(false);
        _currentForges.Add(m_currentForge1);
        _currentForges.Add(m_currentForge2);
        _currentForges.Add(m_currentForge3);
        HideCurrentThirdItem();
    }
    private void HideCurrentThirdItem()
    {
        colorOrig = m_currentFrameImage3.material.color;
        m_currentForge1.gameObject.SetActive(false);
        m_currentFrameImage3.color = new Color(colorOrig.r, colorOrig.g, colorOrig.b, 0f);
        m_currentItemImage3.color = new Color(colorOrig.r, colorOrig.g, colorOrig.b, 0.5f);
    }

    public void FillingForgeBagItemsList()
    {
        ClearLists();
        TextoliteClear(m_list_selected_forge_items);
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
                m_list_forge_items_ammunitions.Add(itemSlotAmmu);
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
                m_list_forge_items_ammunitions.Add(itemSlotAmmu);
            }
        }
        AddToForgeBagItems(m_list_forge_items_ammunitions);
    }

    public void AddToForgeBagItems(List<ItemSlotAmmunition> list_registration_new_items)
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
            itemSlotAmmu.LoadView();
            ItemSlotAmmunition item_copy = new ItemSlotAmmunition();
            item_copy.CopyDataEqip(itemSlotAmmu);
            inventorySlotView.ButtonObject.onClick.RemoveAllListeners();
            inventorySlotView.ButtonObject.onClick.AddListener(() =>
            {
                AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.add_equipment_forge);
                ProcessingForgeItems(item_copy);
            });
            m_list_forge_items_objects.Add(itemSlotAmmu);
            m_list_forge_items.Add(item_copy);
        }
        m_add_count_objects = m_list_forge_items_objects.Count;
        EqippedMark();
        LockTheLegend();
        CanSelectedCalculation();
        SortingItemsForge(m_list_forge_items_objects);
    }

    public void RestartContentSizeFitter()
    {
        m_scrollContainerForge.enabled = false;
        m_scrollContainerForge.enabled = true;
        m_BagContainer.enabled = false;
        m_BagContainer.enabled = true;
    }

    internal void SortingItemsForge(List<ItemSlotAmmunition> m_list_forge_items_sort)
    {
        var result = m_list_forge_items_sort.OrderBy(item => item.m_isNotificate).ThenByDescending(item => item.m_rank)
            .ThenBy(item => item.m_item_type_ammunition).ThenBy(item => item.m_id_ammunition_item);
        m_list_forge_items_sort = result.ToList<ItemSlotAmmunition>();

        for (int i = 0; i < m_list_forge_items_sort.Count; i++)
        {
            m_list_forge_items_sort[i].transform.SetSiblingIndex(i);
        }
    }
    internal void EqippedMark()
    {
        for (int i = 0; i < m_list_forge_items_objects.Count; i++)
        {
            if (m_list_forge_items_objects[i].fromEqipFlag == true)
            {
                m_list_forge_items_objects[i].m_my_inventory_slot_View.m_EqippedMark.SetActive(true);
            }
        }
    }

    internal void CancelSelectedObject(ItemSlotAmmunition itemSlotAmmunition)
    {
        for (int i = 0; i < m_list_forge_items_objects.Count; i++) // addlistener Processing
        {
            if (m_list_forge_items_objects[i].m_my_id_string == itemSlotAmmunition.m_my_id_string)
            {
                m_list_forge_items_objects[i].m_my_inventory_slot_View.ButtonObject.onClick.RemoveAllListeners();
                m_list_forge_items_objects[i].m_my_inventory_slot_View.ButtonObject.onClick.AddListener(() =>
                {
                    ProcessingForgeItems(itemSlotAmmunition);
                });
            }
        }
        for (int z = 0; z < m_list_selected_forge_items.Count; z++)
        {
            if (itemSlotAmmunition.m_my_id_string == m_list_selected_forge_items[z].m_my_id_string)
            {
                CurEqipItem curEqipItem = null;
                if (itemSlotAmmunition.m_my_id_string == m_currentForge1.m_string_object)
                {
                    curEqipItem = m_currentForge1;
                }
                else if (itemSlotAmmunition.m_my_id_string == m_currentForge2.m_string_object)
                {
                    curEqipItem = m_currentForge2;
                }
                else if (itemSlotAmmunition.m_my_id_string == m_currentForge3.m_string_object)
                {
                    curEqipItem = m_currentForge3;
                }
                curEqipItem.m_string_object = "empty";
                curEqipItem.defaultFrameImage.sprite = m_defaultMainSprite;
                curEqipItem.defaultMainImage.sprite = m_defaultFrameSprite;
                //curEqipItem.defaultFrameImage.sprite = null;
                //curEqipItem.defaultMainImage.sprite = null;

                m_list_selected_forge_items.RemoveAt(z);
            }
        }
        if (m_list_selected_forge_items.Count == 0)
        {
            FillingForgeBagItemsList();
        }
        else if ((m_list_selected_forge_items.Count == 1))
        {
            ClickToCurrentForge1(itemSlotAmmunition, m_currentForge2, m_currentForge_Button_2);
        }
        else if ((m_list_selected_forge_items.Count == 2))
        {
            ClickToCurrentForge1(itemSlotAmmunition, m_currentForge3, m_currentForge_Button_3);
        }
        TextoliteClear(m_list_selected_forge_items);
        CancelLockForFourth(itemSlotAmmunition);
    }

    internal void ProcessingForgeItems(ItemSlotAmmunition itemSlotAmmunition)
    {
        ItemSlotAmmunition thatSlotAmmunition = m_list_forge_items_objects.Find(x => x.m_my_id_string == itemSlotAmmunition.m_my_id_string);
        InventorySlotView inventorySlotView = thatSlotAmmunition.m_my_inventory_slot_View;
        m_list_selected_forge_items.Add(itemSlotAmmunition);

        inventorySlotView.lockSpriteObject.sprite = m_CheckMarkSprite;
        inventorySlotView.lockSpriteObject.gameObject.SetActive(true);
        inventorySlotView.ButtonObject.onClick.RemoveAllListeners();
        inventorySlotView.ButtonObject.onClick.AddListener(() =>
        {
            AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.drop_equipment_forge);
            CancelSelectedObject(thatSlotAmmunition);
        });

        SelectedReupdate(thatSlotAmmunition);
        LockForFourth(itemSlotAmmunition);
        for (int i = 0; i < m_list_forge_items_objects.Count; i++)
        {
            if (m_list_forge_items_objects[i].m_id_ammunition_item != itemSlotAmmunition.m_id_ammunition_item || m_list_forge_items_objects[i].m_rank != itemSlotAmmunition.m_rank)
            {
                InventorySlotView inventorSlotView = m_list_forge_items_objects[i].GetComponent<InventorySlotView>();
                inventorSlotView.lockSpriteObject.sprite = m_LockSprite;
                inventorSlotView.lockSpriteObject.gameObject.SetActive(true);
                inventorSlotView.ButtonObject.onClick.RemoveAllListeners();
            }
        }
        if (m_list_selected_forge_items.Count >= 3)
        {
            var highest_level_item =
                m_list_selected_forge_items.OrderByDescending(ei => ei.m_level_item).First();
            m_forgingPopUp.SetStartItem(highest_level_item);
            OpenSuccessPopUp(highest_level_item);
        }
        else
        {
            m_button_Forge.onClick.RemoveAllListeners();
            m_button_Forge.gameObject.SetActive(false);
        }
        TextoliteClear(m_list_selected_forge_items);
    }
    private void LockForFourth(ItemSlotAmmunition itemSlotAmmunition)
    {
        for (int i = 0; i < m_list_forge_items_objects.Count; i++)
        {
            if (m_list_selected_forge_items.Count == 3 &&
                m_list_forge_items_objects[i].m_my_inventory_slot_View.lockSpriteObject.sprite != m_CheckMarkSprite &&
                m_list_forge_items_objects[i].m_my_inventory_slot_View.lockSpriteObject.isActiveAndEnabled == false
                )
            {
                InventorySlotView inventorSlotView = m_list_forge_items_objects[i].GetComponent<InventorySlotView>();
                inventorSlotView.lockSpriteObject.sprite = m_LockSprite;
                inventorSlotView.lockSpriteObject.gameObject.SetActive(true);
                inventorSlotView.ButtonObject.interactable = false;
            }
        }
    }
    private void CancelLockForFourth(ItemSlotAmmunition itemSlotAmmunition)
    {
        if (m_list_selected_forge_items.Count < 3)
        {
            for (int i = 0; i < m_list_forge_items_objects.Count; i++)
            {
                if (m_list_forge_items_objects[i].m_my_inventory_slot_View.lockSpriteObject.sprite != m_CheckMarkSprite &&
                    m_list_forge_items_objects[i].m_id_ammunition_item == itemSlotAmmunition.m_id_ammunition_item &&
                    m_list_forge_items_objects[i].m_rank == itemSlotAmmunition.m_rank
                    )
                {
                    InventorySlotView inventorSlotView = m_list_forge_items_objects[i].GetComponent<InventorySlotView>();
                    inventorSlotView.lockSpriteObject.gameObject.SetActive(false);
                    inventorSlotView.ButtonObject.interactable = true;
                }
            }
        }
    }

    private void SelectedReupdate(ItemSlotAmmunition itemSlotAmmunition)
    {
        for (int i = 0; i < m_list_selected_forge_items.Count; i++)
        {
            CurEqipItem curEqipItemGameObject = _currentForges.Find(x => x.GetComponent<CurEqipItem>().m_string_object == m_list_selected_forge_items[i].m_my_id_string);
            if (curEqipItemGameObject == null)
            {
                curEqipItemGameObject = _currentForges.First(x => x.m_string_object == "empty");
                CurEqipItem curEqipItem = curEqipItemGameObject;
                curEqipItem.defaultFrameImage.sprite = m_list_selected_forge_items[i].frameSprite;
                curEqipItem.defaultMainImage.sprite = m_list_selected_forge_items[i].itemSprite;
                curEqipItem.m_string_object = m_list_selected_forge_items[i].m_my_id_string;
                curEqipItem.buttonCurEquip.interactable = true;
                InventorySlotView inventorySlotView = m_list_selected_forge_items[i].m_my_inventory_slot_View;
                ItemSlotAmmunition item = m_list_selected_forge_items[i];
                curEqipItem.buttonCurEquip.onClick.RemoveAllListeners();
                curEqipItem.buttonCurEquip.onClick.AddListener(() =>
                {
                    AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
                    CancelSelectedObject(item);
                    curEqipItem.buttonCurEquip.onClick.RemoveAllListeners();
                });
            }
        }
    }

    internal void OpenSuccessPopUp(ItemSlotAmmunition itemSlotAmmunition)
    {
        m_button_Forge.gameObject.SetActive(true);
        m_button_Forge.onClick.AddListener(() =>
        {
            FXForgeStart();
            StartCoroutine(FXReadyCoroutine(itemSlotAmmunition));
          //  m_forgingPopUp.gameObject.SetActive(true);
          //  ForgingNewObject();
          //  
          //
          //  m_forgingPopUp.PopUpsDataForgingFillig(itemSlotAmmunition);
        });
        m_forgingPopUp.gameObject.GetComponent<Button>().onClick.AddListener(() =>
        {
            CloseSuccessPopUp(itemSlotAmmunition);
            SortingItemsForge(m_list_forge_items_objects);
        });
    }

    IEnumerator FXReadyCoroutine(ItemSlotAmmunition itemSlotAmmunition)

    {
        if(itemSlotAmmunition.m_id_ammunition_item != GlobalEnum.IDsItemsEquipment.empty)
        {
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["type"] = itemSlotAmmunition.m_item_type_ammunition.ToString();
            parametres["name"] = itemSlotAmmunition.m_id_ammunition_item.ToString();
            GlobalEnum.RankType rank = itemSlotAmmunition.m_rank + 1;
            parametres["rarity"] = rank.ToString();
            AnalyticManager.Instance.CustomEvent("forged", parametres, AnalyticsType.All);
            m_daily_quests_tracker.TrackQuestAction(GlobalEnum.DailyQuestType.forge_equipment, 1);
        }
        yield return new WaitForSeconds(1.25f);
        m_forgingPopUp.gameObject.SetActive(true);
        yield return new WaitForSeconds(0.005f);
        ForgingNewObject(itemSlotAmmunition);
        m_forgingPopUp.PopUpsDataForgingFillig(itemSlotAmmunition);
        yield return new WaitForSeconds(1.25f);
        m_FX_ForgeObject.SetActive(false);

    }
    internal void CloseSuccessPopUp(ItemSlotAmmunition itemSlotAmmunition)
    {
        m_button_Forge.onClick.RemoveAllListeners();
        m_button_Forge.gameObject.SetActive(false);
        m_forgingPopUp.gameObject.SetActive(false);
    }
    internal void ForgingNewObject(ItemSlotAmmunition itemSlotAmmunition)
    {
        if (m_list_forge_items.Count != 0 && m_list_selected_forge_items.Count != 0)
        {
            var list_removed_items = new List<int>();
        
            for (int i = 0; i < m_list_forge_items.Count; i++)
            {
                if (itemSlotAmmunition.m_my_id_string == m_list_forge_items[i].m_my_id_string)
                {
                    m_list_forge_items[i].m_rank += 1;
                    m_list_forge_items[i].m_base_deviation = m_list_selected_forge_items.Max(ei => ei.m_base_deviation);
                    m_list_forge_items[i].frameSprite = m_controllerForge.m_inventory_controller.GetFrameSpriteRank(m_list_forge_items[i].m_rank);
                    itemSlotForged = m_list_forge_items[i];
                }
                else if (m_list_selected_forge_items.Any(isa => isa.m_my_id_string == m_list_forge_items[i].m_my_id_string))
                {
                    m_list_forge_items.RemoveAt(i);
                    i--;
                }
            }

            itemSlotAmmunition.fromEqipFlag = m_list_selected_forge_items.Any(isa => isa.fromEqipFlag);
            
            ReupdateForge();
            StartCoroutine(WaitForForgeing());
        }
    }

    IEnumerator WaitForForgeing()
    {
        yield return new WaitForSeconds(0.1f);
        FillingForgeBagItemsList();
        yield return new WaitForSeconds(0.05f);
    }

    internal void ReupdateForge()
    {
        SlotEqip1.DefaultItem();
        SlotEqip2.DefaultItem();
        SlotEqip3.DefaultItem();
        SlotEqip4.DefaultItem();

        if (m_add_count_objects != m_list_forge_items.Count)
        {
            for (int i = 0; i < m_list_forge_items_objects.Count; i++)
            {
                m_list_forge_items_objects[i].gameObject.SetActive(false);
            }
            m_list_forge_items_objects.Clear();
            ItemSlotAmmunition itemSlotAmmunition = new ItemSlotAmmunition();
            for (int i = 0; i < m_list_forge_items.Count; i++)
            {
                item = Instantiate(itemPrefab, Vector2.zero, Quaternion.identity, BagContainer.transform) as GameObject;
                item.transform.SetParent(BagContainer.transform, false);
                item.transform.position = new Vector3(item.transform.position.x, item.transform.position.y, BagContainer.transform.position.z);
                InventorySlotView inventorySlotView = item.GetComponent<InventorySlotView>();
                ItemSlotAmmunition itemSlotAmmu = item.AddComponent(m_list_forge_items[i].GetType()) as ItemSlotAmmunition;
                itemSlotAmmu.m_my_inventory_slot_View = inventorySlotView;
                itemSlotAmmu.CopyDataEqip(m_list_forge_items[i]);
                itemSlotAmmu.LoadView();
                //   // >>> - CREATING COPY DATA ITEM
                ItemSlotAmmunition item_copy = new ItemSlotAmmunition();
                item_copy.CopyDataEqip(itemSlotAmmu);
                //   // <<<
                inventorySlotView.lockSpriteObject.sprite = m_LockSprite;
                inventorySlotView.lockSpriteObject.gameObject.SetActive(false);
                inventorySlotView.ButtonObject.onClick.RemoveAllListeners();
                inventorySlotView.ButtonObject.onClick.AddListener(() => {
                    ProcessingForgeItems(item_copy);
                });
                m_list_forge_items_objects.Add(itemSlotAmmu);
            }
            m_controllerForge.m_inventory_controller.m_inventoryBag.m_list_items_bag.Clear();
            RemoveFromListEqipItemsList();
            for (int i = 0; i < m_list_forge_items.Count; i++)
            {
                ItemSlotAmmunition itemSlot = m_list_forge_items[i];
                if (itemSlot.fromEqipFlag == false)
                {
                    m_controllerForge.m_inventory_controller.m_inventoryBag.m_list_items_bag.Add(itemSlot);
                }
                else if (itemSlot.fromEqipFlag == true)
                {
                    AddToListEqipItemsList(itemSlot);
                }
            }

            m_controllerForge.m_inventory_controller.m_inventoryBag.ReupdateBagAmmunition();
            m_controllerForge.m_inventory_controller.m_inventoryBag.SaveCurrentBagItemsAmmunition();

            LockTheLegend();
            ClearForgeCandidates();
            TextoliteClear(m_list_selected_forge_items);
        }
    }

    internal void CanSelectedCalculation()
    {
        int canSelectedCount = 0;
        for (int i = 0; i < m_list_forge_items_objects.Count; i++)
        {
            canSelectedCount = 0;
            for (int j = 0; j < m_list_forge_items_objects.Count; j++)
            {
                if (m_list_forge_items_objects[i].m_id_ammunition_item == m_list_forge_items_objects[j].m_id_ammunition_item &&
                    m_list_forge_items_objects[i].m_rank == m_list_forge_items_objects[j].m_rank)
                {
                    canSelectedCount++;
                }
            }
            if (canSelectedCount >= 3 && m_list_forge_items_objects[i].m_rank != GlobalEnum.RankType.legend)
            {
                m_list_forge_items_objects[i].m_my_inventory_slot_View.m_Notification_icon.SetActive(true);
                m_list_forge_items_objects[i].m_isNotificate = false;
            }
        }
    }

    internal void TextoliteClear(List<ItemSlotAmmunition> m_list_selected_forge_items)
    {
        if (m_list_selected_forge_items.Count == 0)
        {
            m_textolite_hollow.sprite = m_textolite_hollow_0;
            m_textolite_down.sprite = m_textolite_0;
            m_textolite_up.sprite = m_textolite_0;
            m_currentForge1.gameObject.SetActive(false);

            HideCurrentThirdItem();

            m_currentFrameImage2.color = new Color(colorOrig.r, colorOrig.g, colorOrig.b, 1f);
            m_currentItemImage2.color = new Color(colorOrig.r, colorOrig.g, colorOrig.b, 1f);
            m_currentFrameImage2.sprite = m_currentItemSpriteInactive;

        }
        if (m_currentForge1.m_string_object != "empty")
        {
            m_currentForge1.gameObject.SetActive(true);
            m_textolite_hollow.sprite = m_textolite_hollow_1;
            m_textolite_down.sprite = m_textolite_0;
            m_textolite_up.sprite = m_textolite_0;

            m_currentFrameImage3.color = new Color(colorOrig.r, colorOrig.g, colorOrig.b, 1f);
            m_currentItemImage3.color = new Color(colorOrig.r, colorOrig.g, colorOrig.b, 0f);

            m_currentFrameImage2.color = new Color(colorOrig.r, colorOrig.g, colorOrig.b, 1f);
            m_currentItemImage2.color = new Color(colorOrig.r, colorOrig.g, colorOrig.b, 0f);

         //   m_currentFrameImage3.sprite = m_currentItemSpriteActive;
         //   m_currentFrameImage2.sprite = m_currentItemSpriteActive;
        }
        if (m_currentForge2.m_string_object != "empty")
        {
            m_textolite_hollow.sprite = m_textolite_hollow_2;
            m_textolite_up.sprite = m_textolite_1;
            m_textolite_down.sprite = m_textolite_0;

            m_currentFrameImage2.color = new Color(colorOrig.r, colorOrig.g, colorOrig.b, 1f);
            m_currentItemImage2.color = new Color(colorOrig.r, colorOrig.g, colorOrig.b, 1f);
        }
        if (m_currentForge3.m_string_object != "empty")
        {
            m_textolite_hollow.sprite = m_textolite_hollow_3;
            m_textolite_up.sprite = m_textolite_1;
            m_textolite_down.sprite = m_textolite_1;

            m_currentFrameImage3.color = new Color(colorOrig.r, colorOrig.g, colorOrig.b, 1f);
            m_currentItemImage3.color = new Color(colorOrig.r, colorOrig.g, colorOrig.b, 1f);
        }
      //  m_currentForge2.defaultFrameImage.sprite = m_LockSprite;
      //  m_currentForge3.defaultFrameImage.sprite = m_LockSprite;
        // ItemSlotAmmunition thatSlotAmmunition = m_list_forge_items_objects.Find(x => x.m_my_id_string == itemSlotAmmunition.m_my_id_string);
        // SelectedReupdate(thatSlotAmmunition);
        // curEqipItem.defaultFrameImage.sprite = m_list_selected_forge_items[i].frameSprite;
        // curEqipItem.defaultMainImage.sprite = m_list_selected_forge_items[i].itemSprite;
        FindFrame();
    }
    internal void FindFrame()
    {
        if (m_currentForge2.m_string_object == "empty" & m_list_selected_forge_items.Count >0)
        {
            m_currentFrameImage2.sprite = m_currentItemSpriteActive;
            m_currentItemImage2.sprite = m_currentItemSpriteActive;

        }
        if (m_currentForge3.m_string_object == "empty" & m_list_selected_forge_items.Count > 0)
        {
            m_currentFrameImage3.sprite = m_currentItemSpriteActive;
            m_currentItemImage3.sprite = m_currentItemSpriteActive;
        }
        if (m_currentForge2.m_string_object == "empty"& m_currentForge3.m_string_object != "empty" & m_list_selected_forge_items.Count > 0)
        {
            m_textolite_hollow.sprite = m_textolite_hollow_2;

        }
        // m_currentForge2;
        // m_currentForge3;

        // Debug.Log(" Empty2 ");
        // //ItemSlotAmmunition thatSlotAmmunition = m_list_selected_forge_items.Find(x => x.m_my_id_string == "empty");
        // for (int i = 0; i < m_list_selected_forge_items.Count; i++)
        // {
        //     Debug.Log(" Empty1 ");
        //     if (m_list_selected_forge_items[i].m_my_id_string == "empty")
        //     {
        //         Debug.Log(" Empty ");
        //         m_list_selected_forge_items[i].frameSprite = m_currentItemSpriteActive;
        //         m_list_selected_forge_items[i].itemSprite = m_currentItemSpriteActive;
        //     }
        //  }
        // m_currentFrameImage3.sprite = m_currentItemSpriteActive;
        // m_currentFrameImage2.sprite = m_currentItemSpriteActive;
        //   ItemSlotAmmunition thatSlotAmmunition = m_list_selected_forge_items.Find(x => x.m_my_id_string != "empty");
        //  // Debug.Log(thatSlotAmmunition.m_my_id_string.ToString() +"thatSlotAmmunition.m_my_id_string");
        //  // if (thatSlotAmmunition != null)
        //   {
        //       if (m_currentForge2.m_string_object == "empty")
        //       {
        //       //    m_currentForge2.defaultFrameImage.sprite = thatSlotAmmunition.frameSprite;
        //       //    m_currentForge3.defaultFrameImage.sprite = thatSlotAmmunition.itemSprite;
        //       }
        //      // = thatSlotAmmunition.frameSprite;
        //   }
    }


    internal void RemoveFromListEqipItemsList()
    {
        m_model.DataGame.m_equiped_items_inventory.Clear();
        m_saveManger.SaveData();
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

    internal void ClearForgeCandidates()
    {
        m_list_selected_forge_items.Clear();
        m_currentForge1.defaultFrameImage.sprite = m_defaultFrameSprite;
        m_currentForge1.defaultMainImage.sprite = m_defaultMainSprite;
        m_currentForge2.defaultFrameImage.sprite = m_defaultFrameSprite;
        m_currentForge2.defaultMainImage.sprite = m_defaultMainSprite;
        m_currentForge3.defaultFrameImage.sprite = m_defaultFrameSprite;
        m_currentForge3.defaultMainImage.sprite = m_defaultMainSprite;
    }

    internal void ClickToCurrentForge(ItemSlotAmmunition itemSlotAmmunition, GameObject forgeBag, Button forgeButton)
    {
        forgeBag.GetComponent<CurEqipItem>().defaultFrameImage.sprite = m_defaultFrameSprite;
        forgeBag.GetComponent<CurEqipItem>().defaultMainImage.sprite = m_defaultMainSprite;
        for (int i = 0; i < m_list_forge_items_objects.Count; i++)
        {
            if (m_list_forge_items_objects[i].m_my_id_string == itemSlotAmmunition.m_my_id_string)
            {
                InventorySlotView inventorySlotView = m_list_forge_items_objects[i].GetComponent<InventorySlotView>();
                inventorySlotView.lockSpriteObject.sprite = m_LockSprite;
                inventorySlotView.lockSpriteObject.gameObject.SetActive(false);
            }
        }
        for (int z = 0; z < m_list_selected_forge_items.Count; z++)
        {
            if (m_list_selected_forge_items[z].m_my_id_string == m_currentForge1.m_string_object)
            {
                m_list_selected_forge_items.Remove(m_list_selected_forge_items[z]);
                TextoliteClear(m_list_selected_forge_items);
                break;
            }
            else if (m_list_selected_forge_items[z].m_my_id_string == m_currentForge2.m_string_object)
            {
                m_list_selected_forge_items.Remove(m_list_selected_forge_items[z]);
                TextoliteClear(m_list_selected_forge_items);
                break;
            }
            else if (m_list_selected_forge_items[z].m_my_id_string == m_currentForge3.m_string_object)
            {
                m_list_selected_forge_items.Remove(m_list_selected_forge_items[z]);
                TextoliteClear(m_list_selected_forge_items);
                break;
            }
        }
        if (m_list_selected_forge_items.Count < 3)
        {
            m_button_Forge.gameObject.SetActive(false);
        }
        RemoveLocks();
        if (m_list_selected_forge_items.Count == 0)
        {
            FillingForgeBagItemsList();
        }

    }

    internal void ClickToCurrentForge1(ItemSlotAmmunition itemSlotAmmunition, CurEqipItem forgeBag, Button forgeButton)
    {
        for (int i = 0; i < m_list_forge_items_objects.Count; i++) // remove lock
        {
            if (m_list_forge_items_objects[i].m_my_id_string == itemSlotAmmunition.m_my_id_string)
            {
                InventorySlotView inventorySlotView = m_list_forge_items_objects[i].GetComponent<InventorySlotView>();
                inventorySlotView.lockSpriteObject.sprite = m_LockSprite;
                inventorySlotView.lockSpriteObject.gameObject.SetActive(false);
            }
        }
        for (int z = 0; z < m_list_selected_forge_items.Count; z++)
        {
            if (m_list_selected_forge_items[z].m_my_id_string == m_currentForge1.m_string_object)
            {
                TextoliteClear(m_list_selected_forge_items);
                break;
            }
            else if (m_list_selected_forge_items[z].m_my_id_string == m_currentForge2.m_string_object)
            {
                TextoliteClear(m_list_selected_forge_items);
                break;
            }
            else if (m_list_selected_forge_items[z].m_my_id_string == m_currentForge3.m_string_object)
            {
                TextoliteClear(m_list_selected_forge_items);
                break;
            }
        }
        if (m_list_selected_forge_items.Count < 3) // setOff FORGE button
        {
            m_button_Forge.gameObject.SetActive(false);
        }
        RemoveLocks();
        if (m_list_selected_forge_items.Count == 0)
        {
            FillingForgeBagItemsList();
        }
        // ItemSlotAmmunition thatSlotAmmunition = m_list_forge_items_objects.Find(x => x.m_my_id_string == itemSlotAmmunition.m_my_id_string);
        // SelectedReupdate(thatSlotAmmunition);

        // curEqipItem.defaultFrameImage.sprite = m_list_selected_forge_items[i].frameSprite;
        // curEqipItem.defaultMainImage.sprite = m_list_selected_forge_items[i].itemSprite;
    }

    internal void RemoveLocks()
    {
        if (m_list_selected_forge_items.Count < 1)
        {
            for (int i = 0; i < m_list_forge_items_objects.Count; i++)
            {
                ItemSlotAmmunition itemSlot = m_list_forge_items_objects[i];
                itemSlot.m_my_inventory_slot_View.lockSpriteObject.sprite = m_LockSprite;
                itemSlot.m_my_inventory_slot_View.lockSpriteObject.gameObject.SetActive(false);
                m_list_forge_items_objects[i].m_my_inventory_slot_View.ButtonObject.onClick.AddListener(() => {
                    ProcessingForgeItems(itemSlot); ///trouble
                });
            }
            LockTheLegend();
        }
    }
    internal void LockTheLegend()
    {
        for (int c = 0; c < m_list_forge_items_objects.Count; c++)
        {
            if (m_list_forge_items_objects[c].m_rank == GlobalEnum.RankType.legend)
            {
                m_list_forge_items_objects[c].m_my_inventory_slot_View.lockSpriteObject.sprite = m_LockSprite;
                m_list_forge_items_objects[c].m_my_inventory_slot_View.lockSpriteObject.gameObject.SetActive(true);
                m_list_forge_items_objects[c].m_my_inventory_slot_View.ButtonObject.onClick.RemoveAllListeners();
            }
        }
        StartCoroutine(WaitForSizeFitter());
    }
    public void ClearLists()
    {
        for (int i = 0; i < m_list_forge_items_objects.Count; i++)
        {
            m_list_forge_items_objects[i].gameObject.SetActive(false);
        }
        m_list_forge_items_objects.Clear();
        m_list_forge_items.Clear();
        m_list_forge_items_ammunitions.Clear();
        ClearForgeCandidates();
        m_currentForge1.GetComponent<CurEqipItem>().m_string_object = "empty";
        m_currentForge2.GetComponent<CurEqipItem>().m_string_object = "empty";
        m_currentForge3.GetComponent<CurEqipItem>().m_string_object = "empty";
    }
    IEnumerator WaitForSizeFitter()
    {
        yield return new WaitForSeconds(0.02f);
        RestartContentSizeFitter();
    }

    private void FXForgeStart()
    {
        m_FX_ForgeObject.SetActive(true);
    }
}