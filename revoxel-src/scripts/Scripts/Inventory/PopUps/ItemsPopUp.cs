using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using TMPro;
using Model;
using UnityEngine.UI;
using Zenject;
using I2.Loc;
using System.Linq;
using System.Security.Cryptography;
//using GameAnalyticsSDK.Setup;
using GameCore.Scripts.Tools;
using UnityEngine.EventSystems;

public class ItemsPopUp : MonoBehaviour
{

    [SerializeField] internal Color m_NotEnoughCostColor;
    [SerializeField] internal Color m_EnoughCostColor;

    [SerializeField] internal Color m_CommonColor;
    [SerializeField] internal Color m_GreatColor;
    [SerializeField] internal Color m_RareColor;
    [SerializeField] internal Color m_EpicColor;
    [SerializeField] internal Color m_LegendColor;
    [SerializeField] internal Color m_LevelColor;
    [SerializeField] internal Color m_TranslucentColor;


    [SerializeField] internal InventoryController inventoryController;
    [SerializeField] internal Localize m_textWeaponsName;
    [SerializeField] internal Localize m_textLevel;
    [SerializeField] internal Localize m_textRare;
    [SerializeField] internal Localize m_textDescriptionItem;
    [SerializeField] internal Image m_imageIconItem;
    [SerializeField] internal Image m_imageIconFrame;
    [SerializeField] internal Image m_imageSkillUp;

    [SerializeField] internal Localize m_Localize_BlueprintItem;
    [SerializeField] internal TextMeshProUGUI m_tmp_BlueprintItem_Value;
    [SerializeField] internal TextMeshProUGUI m_tmp_BlueprintItem_ValueEnd;
    
    [SerializeField] internal Localize m_text_atack;
    [SerializeField] internal TextMeshProUGUI m_text_atack_number;
    [SerializeField] internal GameObject m_text_atack_number_fly;
    [SerializeField] internal Localize m_text_health;
    [SerializeField] internal TextMeshProUGUI m_text_health_number;
    [SerializeField] internal GameObject m_text_health_number_fly;
    [SerializeField] internal Button m_Dismantal;

    [SerializeField] internal Localize m_specification_common;
    [SerializeField] internal Localize m_specification_rare;
    [SerializeField] internal Localize m_specification_epic;
    [SerializeField] internal Localize m_specification_global_1;
    [SerializeField] internal Localize m_specification_global_2;

    [SerializeField] internal GameObject m_specification_common_parent;
    [SerializeField] internal GameObject m_specification_rare_parent;
    [SerializeField] internal GameObject m_specification_epic_parent;
    [SerializeField] internal GameObject m_specification_global_1_parent;
    [SerializeField] internal GameObject m_specification_global_2_parent;


    private LocalizationParamsManager m_Localize_specification_common;
    private LocalizationParamsManager m_Localize_specification_rare;
    private LocalizationParamsManager m_Localize_specification_epic;
    private LocalizationParamsManager m_Localize_specification_global_1;
    private LocalizationParamsManager m_Localize_specification_global_2;
    
    [SerializeField] internal GameObject[] m_Lock_obj;

    [SerializeField] internal Button m_selectButton;

    [SerializeField] internal Button m_upgradeButton;
    [SerializeField] internal Image m_upgradeImage;
    [SerializeField] internal Sprite m_SpriteInactive;
    [SerializeField] internal Sprite m_SpriteYellow;
    [SerializeField] internal GameObject m_upgradeButton_noDiscount;
    [SerializeField] internal GameObject m_upgradeButton_withDiscount;
    [SerializeField] internal TextMeshProUGUI m_text_upgrade;
    [SerializeField] internal TextMeshProUGUI m_text_upgrade_discount;
    [SerializeField] internal TextMeshProUGUI m_text_upgrade_old_price;
    [SerializeField] internal Button m_watch_ad;
    [SerializeField] internal GameObject m_watch_ad_inactive;
    [SerializeField] internal TextMeshProUGUI m_watch_ad_count;
    [SerializeField] internal LocalizationParamsManager m_watch_ad_text_loc_params;
    [SerializeField] internal LocalizationParamsManager m_watch_ad_inactive_text_loc_params;

    [SerializeField] internal GameObject m_atack_container;
    [SerializeField] internal GameObject m_health_container;

    private LocalizationParamsManager m_LocalizeParamsLevel;
    private LocalizationParamsManager m_LocalizeParams_atack;
    private LocalizationParamsManager m_LocalizeParams_health;

    [SerializeField] internal Button m_BtnClose;
    [SerializeField] internal GameObject m_thisContainer;

    [Header("Lists&Configs")]
    [SerializeField] internal ConfigScrollData m_scrolls_data_config;
    [SerializeField] internal ListInventoryScrollsConfig m_scrolls_config;

    [Header("Zenject")]
    private SaveManager m_save_manager;
    private ModelData m_model_data;
    private CharactersBalanceCalculations m_character_balance;
    private AdsManager m_ads_manager;

    [Header("Variables")]
    [SerializeField] internal int blueCost;
    private int ScrollInt;
    public int bitCoinCost;
    private Sprite sprite;
    private int m_differenceDamage;
    private int m_differenceHealth;

    private Color colorBlue;

    [SerializeField] private Sprite pressedSpriteUpgradeGreen;
    [SerializeField] private Sprite pressedSpriteUpgradeGrey;

    SpriteState spr_state = new SpriteState();

    private List<GameObject> m_text_stat_fly_copies = new List<GameObject>();

    private static int discounts_max = 3;
    private static float discount_value = 0.3f;
    private float discount = 0f;
    private int discounts_left = discounts_max;
    private ItemSlotAmmunition item_slot_ammunition;

    [Inject]
    public void Initialize(SaveManager save_manager, ModelData model, CharactersBalanceCalculations charactersBalance, AdsManager adsManager)
    {
        m_save_manager = save_manager;
        m_model_data = model;
        m_character_balance = charactersBalance;
        m_ads_manager = adsManager;
    }
    private void Awake()
    {
        InitItemPopUp();
    }

    private void InitItemPopUp()
    {
        TextMeshProUGUI m_tmp_BlueprintWeapon = m_textWeaponsName.GetComponent<TextMeshProUGUI>();
        m_Localize_specification_common = m_specification_common.GetComponent<LocalizationParamsManager>();
        m_Localize_specification_rare = m_specification_rare.GetComponent<LocalizationParamsManager>();
        m_Localize_specification_epic = m_specification_epic.GetComponent<LocalizationParamsManager>();
        m_Localize_specification_global_1 = m_specification_global_1.GetComponent<LocalizationParamsManager>();
        m_Localize_specification_global_2 = m_specification_global_2.GetComponent<LocalizationParamsManager>();
        m_LocalizeParamsLevel = m_textLevel.GetComponent<LocalizationParamsManager>();
        m_LocalizeParams_atack = m_text_atack.GetComponent<LocalizationParamsManager>();
        m_LocalizeParams_health = m_text_health.GetComponent<LocalizationParamsManager>();
    }

    public void InitializePopUpsItemsView(ItemSlotAmmunition itemSlotAmmunition, bool resetDiscount = false)
    {
        item_slot_ammunition = itemSlotAmmunition;
        if (resetDiscount)
        {
            discount = 0f;
            discounts_left = discounts_max;
        }
        
        if (itemSlotAmmunition.m_item_type_ammunition != GlobalEnum.ItemType.weapon)
        {
            PopUpsDataArmourFillig(itemSlotAmmunition);
        }
        else
        {
            PopUpsDataWeaponFillig(itemSlotAmmunition);
        }
    }

    public void CreateStatIncreaseFlying(int value)
    {
        GameObject copy;
        TextMeshProUGUI text;
        if (m_atack_container.activeSelf)
        {
            copy = Instantiate(m_text_atack_number_fly, m_text_atack_number_fly.transform.parent);
        }
        else
        {
            copy = Instantiate(m_text_health_number_fly, m_text_health_number_fly.transform.parent);
        }
        copy.SetActive(true);
        text = copy.GetComponent<TextMeshProUGUI>();
        text.text = $"+{value}";
        StartCoroutine(FlyCoroutine());
        m_text_stat_fly_copies.Add(copy);

        IEnumerator FlyCoroutine()
        {
            var timer = 0f;
            var totalTime = 2f;

            do
            {
                if (timer < totalTime / 2f)
                {
                    copy.transform.Translate(Vector3.up * Time.deltaTime/4f);
                }
                if (timer > totalTime / 2f)
                {
                    text.color = text.color.WithA(1f - (timer - totalTime / 2f) / (totalTime / 2f));
                }
                yield return null;
                timer += Time.deltaTime;
            } while (timer < totalTime);
            
            Destroy(copy);
            m_text_stat_fly_copies.Remove(copy);
        }
    }

    public void CloseThisPopUp()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_thisContainer.SetActive(false);
        item_slot_ammunition = null;
    }

    public void PopUpsDataWeaponFillig(ItemSlotAmmunition itemSlotAmmunition)
    {
        // Debug.Log("Weapon");
        m_selectButton.gameObject.SetActive(true);
        ModelWeapon modelWeaponCurrent = m_character_balance.GetModelWeapon(itemSlotAmmunition);
        m_differenceDamage = modelWeaponCurrent.damage_weapon - modelWeaponCurrent.damage_weapon;
        m_atack_container.SetActive(true);
        m_health_container.SetActive(false);

        m_textWeaponsName.SetTerm(m_character_balance.GetModelWeapon(itemSlotAmmunition).term_name_weapon);
        m_LocalizeParamsLevel.SetParameterValue("VALUE", itemSlotAmmunition.m_level_item.ToString());

        m_LocalizeParamsLevel.SetParameterValue("MAXVALUE", modelWeaponCurrent.max_level.ToString());
        m_textRare.SetTerm(m_character_balance.GetModelWeapon(itemSlotAmmunition).term_rank);
        ChangeColorRare();
        m_textDescriptionItem.SetTerm(m_character_balance.GetModelWeapon(itemSlotAmmunition).term_description_weapon);
        m_imageIconItem.sprite = itemSlotAmmunition.itemSprite; //itemSPrite
        m_imageIconFrame.sprite = itemSlotAmmunition.frameSprite;
        bitCoinCost = Mathf.RoundToInt(modelWeaponCurrent.upgrade_coin_cost * (1f-discount));
        m_text_upgrade.text = "x" + bitCoinCost;
        m_text_upgrade_discount.text = "x" + bitCoinCost;
        m_text_upgrade_old_price.text = "x" + modelWeaponCurrent.upgrade_coin_cost;
        m_LocalizeParams_atack.SetParameterValue("VALUE", modelWeaponCurrent.damage_weapon.ToString());
        var level_deviation = m_character_balance.GetItemLevelDeviation(itemSlotAmmunition);
        m_text_atack_number.text = ($"<color=#00D14F> (+{(modelWeaponCurrent.damage_d-level_deviation*2).ToString()}-{(modelWeaponCurrent.damage_d+level_deviation*2).ToString()})");

        m_LocalizeParams_atack.SetParameterValue("STEPVALUE", m_character_balance.GetModelWeapon(itemSlotAmmunition).damage_d.ToString());
        m_imageSkillUp.sprite = SetScrollTypeSprite(itemSlotAmmunition);
        m_Localize_BlueprintItem.SetTerm("equipment_text_blueprint_weapon");

        if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.weapon)
        {
            ScrollInt = inventoryController.GetScrollCountOfType(GlobalEnum.ScrollType.weapon);
        }
        if (ScrollInt < modelWeaponCurrent.blueprint_weapon_cost)
        {
            m_tmp_BlueprintItem_Value.text = ($"{ScrollInt.ToString()}");
            m_tmp_BlueprintItem_Value.color = m_NotEnoughCostColor;

            m_tmp_BlueprintItem_ValueEnd.text = $"/{ modelWeaponCurrent.blueprint_weapon_cost.ToString()}";
            m_tmp_BlueprintItem_ValueEnd.color = m_EnoughCostColor;
        }
        else
        {
            m_tmp_BlueprintItem_Value.text = ($"{ScrollInt.ToString()}");
            m_tmp_BlueprintItem_Value.color = m_EnoughCostColor;

            m_tmp_BlueprintItem_ValueEnd.text = $"/{ modelWeaponCurrent.blueprint_weapon_cost.ToString()}";
            m_tmp_BlueprintItem_ValueEnd.color = m_EnoughCostColor;
        }
        m_selectButton.onClick.AddListener(() =>
        {
           // AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.equip);
            m_character_balance.CalculatePlayerModel();
        });
        SetUpgradeButtonWeapon(itemSlotAmmunition, modelWeaponCurrent);

        if (itemSlotAmmunition.m_rank == GlobalEnum.RankType.common || itemSlotAmmunition.m_rank == GlobalEnum.RankType.great)
        {
            TextMeshProUGUI text_m_specification_rare = m_specification_rare.gameObject.GetComponent<TextMeshProUGUI>();
            TextMeshProUGUI text_m_specification_epic = m_specification_epic.gameObject.GetComponent<TextMeshProUGUI>();
            SetWeaponSpecification(itemSlotAmmunition);
            m_specification_rare.gameObject.GetComponent<TextMeshProUGUI>().color = m_TranslucentColor;
            m_specification_epic.gameObject.GetComponent<TextMeshProUGUI>().color = m_TranslucentColor;
            m_Lock_obj[1].SetActive(true);
            m_Lock_obj[2].SetActive(true);
            string str = m_specification_rare.gameObject.GetComponent<TextMeshProUGUI>().text.ToString();
            m_specification_rare.SetTerm("specification_rarity_text_rare");
            string str_2 = text_m_specification_rare.text;
            string[] split = str_2.Split(' ');
            string str_firsWord = split[0];
            string str_secondWord = split[1];
            m_specification_rare.GetComponent<TextMeshProUGUI>().text = ($"{str} {"("}<color=#10C6EE>{str_firsWord}</color> {str_secondWord}{")"}");

            str = m_specification_epic.gameObject.GetComponent<TextMeshProUGUI>().text.ToString();
            m_specification_epic.SetTerm("specification_rarity_text_epic");
            str_2 = text_m_specification_epic.text;
            split = str_2.Split(' ');
            str_firsWord = split[0];
            str_secondWord = split[1];
            m_specification_epic.GetComponent<TextMeshProUGUI>().text = ($"{str} {"("}<color=#D24DFF>{str_firsWord}</color> {str_secondWord}{")"}");


        }
        else if (itemSlotAmmunition.m_rank == GlobalEnum.RankType.rare)
        {
            TextMeshProUGUI text_m_specification_epic = m_specification_rare.gameObject.GetComponent<TextMeshProUGUI>();
            SetWeaponSpecification(itemSlotAmmunition);

            // text_m_specification_rare.color = m_EnoughCostColor;
            m_specification_epic.gameObject.GetComponent<TextMeshProUGUI>().color = m_TranslucentColor;

            string str = m_specification_epic.gameObject.GetComponent<TextMeshProUGUI>().text.ToString();

            m_specification_epic.SetTerm("specification_rarity_text_epic");
            text_m_specification_epic = m_specification_epic.gameObject.GetComponent<TextMeshProUGUI>();
            string str_2 = text_m_specification_epic.text;
            string[] split = str_2.Split(' ');
            string str_firsWord = split[0];
            string str_secondWord = split[1];
            m_specification_rare.GetComponent<TextMeshProUGUI>().color = m_EnoughCostColor;
            m_specification_epic.GetComponent<TextMeshProUGUI>().text = ($"{str}{"("}<color=#D24DFF>{str_firsWord}</color> {str_secondWord}{")"}");
            m_Lock_obj[1].SetActive(false);
            m_Lock_obj[2].SetActive(true);
        }
        else if (itemSlotAmmunition.m_rank == GlobalEnum.RankType.epic || itemSlotAmmunition.m_rank == GlobalEnum.RankType.legend)
        {
            SetWeaponSpecification(itemSlotAmmunition);

            m_specification_rare.gameObject.GetComponent<TextMeshProUGUI>().color = m_EnoughCostColor;
            m_specification_epic.gameObject.GetComponent<TextMeshProUGUI>().color = m_EnoughCostColor;
            m_Lock_obj[1].SetActive(false);
            m_Lock_obj[2].SetActive(false);
        }

        if (itemSlotAmmunition.m_level_item < modelWeaponCurrent.specifications.global_specification_level_1)
        {
            TextMeshProUGUI text_m_specification_global_1 = m_specification_global_1.gameObject.GetComponent<TextMeshProUGUI>();
            text_m_specification_global_1.color = m_TranslucentColor;
            string str = text_m_specification_global_1.text.ToString();
            m_specification_global_1.SetTerm("specification_global_text_level");
            m_specification_global_1.gameObject.GetComponent<LocalizationParamsManager>().SetParameterValue("VALUE", 
                modelWeaponCurrent.specifications.global_specification_level_1.ToString());
            string str_2 = text_m_specification_global_1.text;
            string[] split = str_2.Split(' ');
            string str_firsWord = split[0];
            string str_secondWord = split[1];
            string str_thirdWord = split[2];
            text_m_specification_global_1.text = ($"{str}{"("}{str_firsWord} <color=#E59915>{str_secondWord}</color> {str_thirdWord}{")"}");
            m_Lock_obj[3].SetActive(true);
        }
        else
        {
            TextMeshProUGUI text_m_specification_global_1 = m_specification_global_1.gameObject.GetComponent<TextMeshProUGUI>();
            text_m_specification_global_1.color = m_EnoughCostColor;
            m_Lock_obj[3].SetActive(false);
        }
        
        if (itemSlotAmmunition.m_level_item < modelWeaponCurrent.specifications.global_specification_level_2)
        {
            TextMeshProUGUI text_m_specification_global_2 = m_specification_global_2.gameObject.GetComponent<TextMeshProUGUI>();
            text_m_specification_global_2.color = m_TranslucentColor;
            string str = text_m_specification_global_2.text.ToString();
            m_specification_global_2.SetTerm("specification_global_text_level");
            m_specification_global_2.gameObject.GetComponent<LocalizationParamsManager>().SetParameterValue("VALUE", 
                modelWeaponCurrent.specifications.global_specification_level_2.ToString());
            string str_2 = text_m_specification_global_2.text;
            string[] split = str_2.Split(' ');
            string str_firsWord = split[0];
            string str_secondWord = split[1];
            string str_thirdWord = split[2];
            text_m_specification_global_2.text = ($"{str}{"("}{str_firsWord} <color=#E59915>{str_secondWord}</color> {str_thirdWord}{")"}");
            m_Lock_obj[4].SetActive(true);
        }
        else
        {
            TextMeshProUGUI text_m_specification_global_2 = m_specification_global_2.gameObject.GetComponent<TextMeshProUGUI>();
            text_m_specification_global_2.color = m_EnoughCostColor;
            m_Lock_obj[4].SetActive(false);
        }
        
        LayoutTools.RebuildLayout(m_atack_container.transform as RectTransform);
    }

    public void PopUpsDataArmourFillig(ItemSlotAmmunition itemSlotAmmunition)
    {
        m_selectButton.gameObject.SetActive(true);
        ModelArmor modelArmorCurrent = m_character_balance.GetModelArmor(itemSlotAmmunition);
        m_differenceHealth = modelArmorCurrent.hp_armor - modelArmorCurrent.max_level;
        m_atack_container.SetActive(false);
        m_health_container.SetActive(true);
        if (m_differenceDamage == 0) //test with-
        {
            m_differenceHealth = modelArmorCurrent.hp_armor;
        }

        m_textWeaponsName.SetTerm(m_character_balance.GetModelArmor(itemSlotAmmunition).term_name_armor);
        m_LocalizeParamsLevel.SetParameterValue("VALUE", itemSlotAmmunition.m_level_item.ToString());
        m_LocalizeParamsLevel.SetParameterValue("MAXVALUE", modelArmorCurrent.max_level.ToString());
        m_textRare.SetTerm(m_character_balance.GetModelArmor(itemSlotAmmunition).term_rank);
        ChangeColorRare();
        m_textDescriptionItem.SetTerm(m_character_balance.GetModelArmor(itemSlotAmmunition).term_description_armor);
        m_imageIconItem.sprite = itemSlotAmmunition.itemSprite;
        m_imageIconFrame.sprite = itemSlotAmmunition.frameSprite;
        bitCoinCost = Mathf.RoundToInt(modelArmorCurrent.upgrade_coin_cost * (1f-discount));
        m_text_upgrade.text = "x" + bitCoinCost;
        m_text_upgrade_discount.text = "x" + bitCoinCost;
        m_text_upgrade_old_price.text = "x" + modelArmorCurrent.upgrade_coin_cost;
        m_LocalizeParams_health.SetParameterValue("VALUE", modelArmorCurrent.hp_armor.ToString());
        m_LocalizeParams_health.SetParameterValue("STEPVALUE", modelArmorCurrent.HP_d.ToString());
        var level_deviation = m_character_balance.GetItemLevelDeviation(itemSlotAmmunition);
        m_text_health_number.text =
            ($"<color=#00D14F> (+{(modelArmorCurrent.HP_d - level_deviation * 2).ToString()}-{(modelArmorCurrent.HP_d + level_deviation * 2).ToString()})");
        m_imageSkillUp.sprite = SetScrollTypeSprite(itemSlotAmmunition);

        ChooseBluePrint(itemSlotAmmunition, modelArmorCurrent, itemSlotAmmunition.m_item_type_ammunition);
        /*
        m_selectButton.onClick.AddListener(() =>
        {
            m_character_balance.CalculatePlayerModel();
        });
        */
        SetUpgradeButtonArmor(itemSlotAmmunition, modelArmorCurrent);

        if (itemSlotAmmunition.m_rank == GlobalEnum.RankType.common ||
            itemSlotAmmunition.m_rank == GlobalEnum.RankType.great)
        {
            TextMeshProUGUI text_m_specification_rare = m_specification_rare.gameObject.GetComponent<TextMeshProUGUI>();
            TextMeshProUGUI text_m_specification_epic = m_specification_epic.gameObject.GetComponent<TextMeshProUGUI>();
            SetArmorSpecification(itemSlotAmmunition);
            // m_specification_rare.gameObject.GetComponent<TextMeshProUGUI>().color = m_EnoughCostColor;
            m_specification_rare.gameObject.GetComponent<TextMeshProUGUI>().color = m_TranslucentColor;
            m_specification_epic.gameObject.GetComponent<TextMeshProUGUI>().color = m_TranslucentColor;
            m_Lock_obj[1].SetActive(true);
            m_Lock_obj[2].SetActive(true);
            string str = m_specification_rare.gameObject.GetComponent<TextMeshProUGUI>().text.ToString();
            m_specification_rare.SetTerm("specification_rarity_text_rare");
            string str_2 = text_m_specification_rare.text;
            string[] split = str_2.Split(' ');
            string str_firsWord = split[0];
            string str_secondWord = split[1];
            m_specification_rare.GetComponent<TextMeshProUGUI>().text =
                ($"{str} {"("}<color=#10C6EE>{str_firsWord}</color> {str_secondWord}{")"}");

            str = m_specification_epic.gameObject.GetComponent<TextMeshProUGUI>().text.ToString();
            m_specification_epic.SetTerm("specification_rarity_text_epic");
            str_2 = text_m_specification_epic.text;
            split = str_2.Split(' ');
            str_firsWord = split[0];
            str_secondWord = split[1];
            m_specification_epic.GetComponent<TextMeshProUGUI>().text =
                ($"{str} {"("}<color=#D24DFF>{str_firsWord}</color> {str_secondWord}{")"}");
        }
        else if (itemSlotAmmunition.m_rank == GlobalEnum.RankType.rare)
        {
            TextMeshProUGUI text_m_specification_epic = m_specification_rare.gameObject.GetComponent<TextMeshProUGUI>();
            SetArmorSpecification(itemSlotAmmunition);

            // text_m_specification_rare.color = m_EnoughCostColor;
            m_specification_epic.gameObject.GetComponent<TextMeshProUGUI>().color = m_TranslucentColor;
            m_Lock_obj[1].SetActive(false);
            m_Lock_obj[2].SetActive(true);
            string str = m_specification_epic.gameObject.GetComponent<TextMeshProUGUI>().text.ToString();

            m_specification_epic.SetTerm("specification_rarity_text_epic");
            text_m_specification_epic = m_specification_epic.gameObject.GetComponent<TextMeshProUGUI>();
            string str_2 = text_m_specification_epic.text;
            string[] split = str_2.Split(' ');
            string str_firsWord = split[0];
            string str_secondWord = split[1];
            m_specification_rare.GetComponent<TextMeshProUGUI>().color = m_EnoughCostColor;
            m_specification_epic.GetComponent<TextMeshProUGUI>().text =
                ($"{str}{"("}<color=#D24DFF>{str_firsWord}</color> {str_secondWord}{")"}");
            m_Lock_obj[1].SetActive(false);
            m_Lock_obj[2].SetActive(true);
        }
        else if (itemSlotAmmunition.m_rank == GlobalEnum.RankType.epic ||
                 itemSlotAmmunition.m_rank == GlobalEnum.RankType.legend)
        {
            SetArmorSpecification(itemSlotAmmunition);

            m_specification_rare.gameObject.GetComponent<TextMeshProUGUI>().color = m_EnoughCostColor;
            m_specification_epic.gameObject.GetComponent<TextMeshProUGUI>().color = m_EnoughCostColor;
            m_Lock_obj[1].SetActive(false);
            m_Lock_obj[2].SetActive(false);
        }

        if (itemSlotAmmunition.m_level_item < modelArmorCurrent.specifications.global_specification_level_1)
        {
            TextMeshProUGUI text_m_specification_global_1 =
                m_specification_global_1.gameObject.GetComponent<TextMeshProUGUI>();
            text_m_specification_global_1.color = m_TranslucentColor;
            string str = text_m_specification_global_1.text.ToString();
            m_specification_global_1.SetTerm("specification_global_text_level");
            m_specification_global_1.gameObject.GetComponent<LocalizationParamsManager>().SetParameterValue("VALUE",
                modelArmorCurrent.specifications.global_specification_level_1.ToString());
            string str_2 = text_m_specification_global_1.text;
            string[] split = str_2.Split(' ');
            string str_firsWord = split[0];
            string str_secondWord = split[1];
            string str_thirdWord = split[2];
            text_m_specification_global_1.text =
                ($"{str}{"("}{str_firsWord} <color=#E59915>{str_secondWord}</color> {str_thirdWord}{")"}");
            m_Lock_obj[3].SetActive(true);
        }
        else
        {
            TextMeshProUGUI text_m_specification_global_1 =
                m_specification_global_1.gameObject.GetComponent<TextMeshProUGUI>();
            text_m_specification_global_1.color = m_EnoughCostColor;
            m_Lock_obj[3].SetActive(false);
        }

        if (itemSlotAmmunition.m_level_item < modelArmorCurrent.specifications.global_specification_level_2)
        {
            TextMeshProUGUI text_m_specification_global_2 =
                m_specification_global_2.gameObject.GetComponent<TextMeshProUGUI>();
            text_m_specification_global_2.color = m_TranslucentColor;
            string str = text_m_specification_global_2.text.ToString();
            m_specification_global_2.SetTerm("specification_global_text_level");
            m_specification_global_2.gameObject.GetComponent<LocalizationParamsManager>().SetParameterValue("VALUE",
                modelArmorCurrent.specifications.global_specification_level_2.ToString());
            string str_2 = text_m_specification_global_2.text;
            string[] split = str_2.Split(' ');
            string str_firsWord = split[0];
            string str_secondWord = split[1];
            string str_thirdWord = split[2];
            text_m_specification_global_2.text =
                ($"{str}{"("}{str_firsWord} <color=#E59915>{str_secondWord}</color> {str_thirdWord}{")"}");
            m_Lock_obj[4].SetActive(true);
        }
        else
        {
            TextMeshProUGUI text_m_specification_global_2 =
                m_specification_global_2.gameObject.GetComponent<TextMeshProUGUI>();
            text_m_specification_global_2.color = m_EnoughCostColor;
            m_Lock_obj[4].SetActive(false);
        }

        LayoutTools.RebuildLayout(m_health_container.transform as RectTransform);
    }

    void SetArmorSpecification(ItemSlotAmmunition itemSlotAmmunition)
    {
        float m_value;
        ModelArmor modelArmorCurrent = m_character_balance.GetModelArmor(itemSlotAmmunition);
        
        if (modelArmorCurrent.specifications.common_specification_type != GlobalEnum.SpecificationEquipment.empty)
        {
            m_specification_common_parent.SetActive(true);
            m_Localize_specification_common.gameObject.SetActive(true);
            SpecificationLocalizeTerm SpecLoc = inventoryController.m_specifications_localize.m_list_specifications_terms.FirstOrDefault(x => x.m_specification_id == modelArmorCurrent.specifications.common_specification_type);
            m_specification_common.SetTerm(SpecLoc.m_term_specification);
          Debug.Log(m_specification_rare.Term);
          m_value = modelArmorCurrent.specifications.common_specification_value * 
                    (modelArmorCurrent.specifications.common_specification_value <= 1f ? 100 : 1);
            m_Localize_specification_common.SetParameterValue("VALUE", m_value.ToString());
        }
        else
        {
            m_Localize_specification_common.gameObject.SetActive(false);
            m_specification_common_parent.SetActive(false);
        }
        
        /*
        if (modelArmorCurrent.specifications.great_specification_type != GlobalEnum.SpecificationEquipment.empty)
        {
            m_specification_common_parent.SetActive(true);
            m_Localize_specification_common.gameObject.SetActive(true);
            SpecificationLocalizeTerm SpecLoc = inventoryController.m_specifications_localize.m_list_specifications_terms.FirstOrDefault(x => x.m_specification_id == modelArmorCurrent.specifications.common_specification_type);
            m_specification_common.SetTerm(SpecLoc.m_term_specification);
            Debug.Log(m_specification_rare.Term);
            m_value = modelArmorCurrent.specifications.rare_specification_value * 
                      (modelArmorCurrent.specifications.rare_specification_type != GlobalEnum.SpecificationEquipment.specification_damage_modificator_flat ? 100 : 1);
            m_Localize_specification_common.SetParameterValue("VALUE", m_value.ToString());
        }
        else
        {
            m_Localize_specification_common.gameObject.SetActive(false);
            m_specification_common_parent.SetActive(false);
        }
        */
        
        
        if (modelArmorCurrent.specifications.rare_specification_type != GlobalEnum.SpecificationEquipment.empty)
        {
            m_specification_rare_parent.SetActive(true);
            m_Localize_specification_rare.gameObject.SetActive(true);
            SpecificationLocalizeTerm SpecLoc = inventoryController.m_specifications_localize.m_list_specifications_terms.FirstOrDefault(x => x.m_specification_id == modelArmorCurrent.specifications.rare_specification_type);
            m_specification_rare.SetTerm(SpecLoc.m_term_specification);

            m_value = modelArmorCurrent.specifications.rare_specification_value * 
                      (modelArmorCurrent.specifications.rare_specification_value <= 1f ? 100 : 1);
            m_Localize_specification_rare.SetParameterValue("VALUE", m_value.ToString());
        }
        else
        {
            m_Localize_specification_rare.gameObject.SetActive(false);
            m_specification_rare_parent.SetActive(false);
        }
        
        if (modelArmorCurrent.specifications.epic_specification_type != GlobalEnum.SpecificationEquipment.empty)
        {
            m_specification_epic_parent.SetActive(true);
            m_Localize_specification_epic.gameObject.SetActive(true);
            SpecificationLocalizeTerm SpecLoc = inventoryController.m_specifications_localize.m_list_specifications_terms.FirstOrDefault(x => x.m_specification_id == modelArmorCurrent.specifications.epic_specification_type);
            m_specification_epic.SetTerm(SpecLoc.m_term_specification);

            m_value = modelArmorCurrent.specifications.epic_specification_value * 
                      (modelArmorCurrent.specifications.epic_specification_value <= 1f ? 100 : 1);
            m_Localize_specification_epic.SetParameterValue("VALUE", m_value.ToString());
        }
        else
        {
            m_Localize_specification_epic.gameObject.SetActive(false);
            m_specification_epic_parent.SetActive(false);
        }
        
        if (modelArmorCurrent.specifications.global_specification_1 != GlobalEnum.SpecificationEquipment.empty)
        {
            m_specification_global_1_parent.SetActive(true);
            m_Localize_specification_global_1.gameObject.SetActive(true);
            SpecificationLocalizeTerm SpecLoc = inventoryController.m_specifications_localize.m_list_specifications_terms.FirstOrDefault(x => x.m_specification_id == modelArmorCurrent.specifications.global_specification_1);
            m_specification_global_1.SetTerm(SpecLoc.m_term_specification);

            m_value = modelArmorCurrent.specifications.global_specification_value_1 * 
                      (modelArmorCurrent.specifications.global_specification_value_1 <= 1f ? 100 : 1);
            m_Localize_specification_global_1.SetParameterValue("VALUE", m_value.ToString());
        }
        else
        {
            m_Localize_specification_global_1.gameObject.SetActive(false);
            m_specification_global_1_parent.SetActive(false);
        }
        
        if (modelArmorCurrent.specifications.global_specification_2 != GlobalEnum.SpecificationEquipment.empty)
        {
            m_specification_global_2_parent.SetActive(true);
            m_Localize_specification_global_2.gameObject.SetActive(true);
            SpecificationLocalizeTerm SpecLoc = inventoryController.m_specifications_localize.m_list_specifications_terms.FirstOrDefault(x => x.m_specification_id == modelArmorCurrent.specifications.global_specification_2);
            m_specification_global_2.SetTerm(SpecLoc.m_term_specification);

            m_value = modelArmorCurrent.specifications.global_specification_value_2 * 
                      (modelArmorCurrent.specifications.global_specification_value_2 <= 1f ? 100 : 1);
            m_Localize_specification_global_2.SetParameterValue("VALUE", m_value.ToString());
        }
        else
        {
            m_Localize_specification_global_2.gameObject.SetActive(false);
            m_specification_global_2_parent.SetActive(false);
        }
    }

    void SetWeaponSpecification(ItemSlotAmmunition itemSlotAmmunition)
    {
        float m_value;
        ModelWeapon modelWeaponCurrent = m_character_balance.GetModelWeapon(itemSlotAmmunition);
        
        if (modelWeaponCurrent.specifications.common_specification_type != GlobalEnum.SpecificationEquipment.empty)
        {
            m_specification_common_parent.SetActive(true);
            m_Localize_specification_common.gameObject.SetActive(true);
            SpecificationLocalizeTerm SpecLoc = inventoryController.m_specifications_localize.m_list_specifications_terms.FirstOrDefault(x => x.m_specification_id == modelWeaponCurrent.specifications.common_specification_type);
            m_specification_common.SetTerm(SpecLoc.m_term_specification);
            Debug.Log(m_specification_rare.Term);
            m_value = modelWeaponCurrent.specifications.common_specification_value * 
                      (modelWeaponCurrent.specifications.common_specification_value <= 1f ? 100 : 1);
            m_Localize_specification_common.SetParameterValue("VALUE", m_value.ToString());
        }
        else
        {
            m_Localize_specification_common.gameObject.SetActive(false);
            m_specification_common_parent.SetActive(false);
        }
        
        if (modelWeaponCurrent.specifications.great_specification_type != GlobalEnum.SpecificationEquipment.empty)
        {
            //  m_specification_common_parent.SetActive(true);
            //  m_Localize_specification_common.gameObject.SetActive(true);
            //  SpecificationLocalizeTerm SpecLoc = inventoryController.m_specifications_localize.m_list_specifications_terms.FirstOrDefault(x => x.m_specification_id == modelArmorCurrent.specifications.common_specification_type);
            //  m_specification_common.SetTerm(SpecLoc.m_term_specification);
        }
        else
        {
            //  m_Localize_specification_common.gameObject.SetActive(false);
            //  m_specification_common_parent.SetActive(false);
        }
        
        if (modelWeaponCurrent.specifications.rare_specification_type != GlobalEnum.SpecificationEquipment.empty)
        {
            m_specification_rare_parent.SetActive(true);
            m_Localize_specification_rare.gameObject.SetActive(true);
            SpecificationLocalizeTerm SpecLoc = inventoryController.m_specifications_localize.m_list_specifications_terms.FirstOrDefault(x => x.m_specification_id == modelWeaponCurrent.specifications.rare_specification_type);
            m_specification_rare.SetTerm(SpecLoc.m_term_specification);

            m_value = modelWeaponCurrent.specifications.rare_specification_value * 
                      (modelWeaponCurrent.specifications.rare_specification_value <= 1f ? 100 : 1);
            m_Localize_specification_rare.SetParameterValue("VALUE", m_value.ToString());
        }
        else
        {
            m_Localize_specification_rare.gameObject.SetActive(false);
            m_specification_rare_parent.SetActive(false);
        }
        
        if (modelWeaponCurrent.specifications.epic_specification_type != GlobalEnum.SpecificationEquipment.empty)
        {
            m_specification_epic_parent.SetActive(true);
            m_Localize_specification_epic.gameObject.SetActive(true);
            SpecificationLocalizeTerm SpecLoc = inventoryController.m_specifications_localize.m_list_specifications_terms.FirstOrDefault(x => x.m_specification_id == modelWeaponCurrent.specifications.epic_specification_type);
            m_specification_epic.SetTerm(SpecLoc.m_term_specification);

            m_value = modelWeaponCurrent.specifications.epic_specification_value * 
                      (modelWeaponCurrent.specifications.epic_specification_value <= 1f ? 100 : 1);
            m_Localize_specification_epic.SetParameterValue("VALUE", m_value.ToString());
        }
        else
        {
            m_Localize_specification_epic.gameObject.SetActive(false);
            m_specification_epic_parent.SetActive(false);
        }
        
        if (modelWeaponCurrent.specifications.global_specification_1 != GlobalEnum.SpecificationEquipment.empty)
        {
            m_specification_global_1_parent.SetActive(true);
            m_Localize_specification_global_1.gameObject.SetActive(true);
            SpecificationLocalizeTerm SpecLoc = inventoryController.m_specifications_localize.m_list_specifications_terms.FirstOrDefault(x => x.m_specification_id == modelWeaponCurrent.specifications.global_specification_1);
            m_specification_global_1.SetTerm(SpecLoc.m_term_specification);

            m_value = modelWeaponCurrent.specifications.global_specification_value_1 * 
                      (modelWeaponCurrent.specifications.global_specification_value_1 <= 1f ? 100 : 1);
            m_Localize_specification_global_1.SetParameterValue("VALUE", m_value.ToString());
        }
        else
        {
            m_Localize_specification_global_1.gameObject.SetActive(false);
            m_specification_global_1_parent.SetActive(false);
        }
        
        if (modelWeaponCurrent.specifications.global_specification_2 != GlobalEnum.SpecificationEquipment.empty)
        {
            m_specification_global_2_parent.SetActive(true);
            m_Localize_specification_global_2.gameObject.SetActive(true);
            SpecificationLocalizeTerm SpecLoc = inventoryController.m_specifications_localize.m_list_specifications_terms.FirstOrDefault(x => x.m_specification_id == modelWeaponCurrent.specifications.global_specification_2);
            m_specification_global_2.SetTerm(SpecLoc.m_term_specification);

            m_value = modelWeaponCurrent.specifications.global_specification_value_2 * 
                      (modelWeaponCurrent.specifications.global_specification_value_2 <= 1f ? 100 : 1);
            m_Localize_specification_global_2.SetParameterValue("VALUE", m_value.ToString());
        }
        else
        {
            m_Localize_specification_global_2.gameObject.SetActive(false);
            m_specification_global_2_parent.SetActive(false);
        }
    }

    internal void ChooseBluePrint(ItemSlotAmmunition itemSlotAmmunition, ModelArmor modelArmorCurrent, GlobalEnum.ItemType type)
    {
        if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.body)
        {
            m_Localize_BlueprintItem.SetTerm("equipment_text_blueprint_body");
            ScrollInt = inventoryController.GetScrollCountOfType(GlobalEnum.ScrollType.body);
            if (ScrollInt < modelArmorCurrent.blueprint_cost)
            {
                m_tmp_BlueprintItem_Value.text = ($"{ScrollInt.ToString()}");
                m_tmp_BlueprintItem_Value.color = m_NotEnoughCostColor;

                m_tmp_BlueprintItem_ValueEnd.text = $"/{ modelArmorCurrent.blueprint_cost.ToString()}";
                m_tmp_BlueprintItem_ValueEnd.color = m_EnoughCostColor;
            }
            else
            {
                m_tmp_BlueprintItem_Value.text = ($"{ScrollInt.ToString()}");
                m_tmp_BlueprintItem_Value.color = m_EnoughCostColor;

                m_tmp_BlueprintItem_ValueEnd.text = $"/{ modelArmorCurrent.blueprint_cost.ToString()}";
                m_tmp_BlueprintItem_ValueEnd.color = m_EnoughCostColor;
            }
        }
        else if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.head)
        {
            m_Localize_BlueprintItem.SetTerm("equipment_text_blueprint_head");
            ScrollInt = inventoryController.GetScrollCountOfType(GlobalEnum.ScrollType.head);
            if (ScrollInt < modelArmorCurrent.blueprint_cost)
            {
                m_tmp_BlueprintItem_Value.text = ($"{ScrollInt.ToString()}");
                m_tmp_BlueprintItem_Value.color = m_NotEnoughCostColor;

                m_tmp_BlueprintItem_ValueEnd.text = $"/{ modelArmorCurrent.blueprint_cost.ToString()}";
                m_tmp_BlueprintItem_ValueEnd.color = m_EnoughCostColor;
            }
            else
            {
                m_tmp_BlueprintItem_Value.text = ($"{ScrollInt.ToString()}");
                m_tmp_BlueprintItem_Value.color = m_EnoughCostColor;

                m_tmp_BlueprintItem_ValueEnd.text = $"/{ modelArmorCurrent.blueprint_cost.ToString()}";
                m_tmp_BlueprintItem_ValueEnd.color = m_EnoughCostColor;
            }
        }
        else if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.legs)
        {
            m_Localize_BlueprintItem.SetTerm("equipment_text_blueprint_legs");
            ScrollInt = inventoryController.GetScrollCountOfType(GlobalEnum.ScrollType.legs);
            if (ScrollInt < modelArmorCurrent.blueprint_cost)
            {
                 m_tmp_BlueprintItem_Value.text = ($"{ScrollInt.ToString()}");
                 m_tmp_BlueprintItem_Value.color = m_NotEnoughCostColor;
                
                 m_tmp_BlueprintItem_ValueEnd.text = $"/{ modelArmorCurrent.blueprint_cost.ToString()}";
                 m_tmp_BlueprintItem_ValueEnd.color = m_EnoughCostColor;
            }
            else
            {
                  m_tmp_BlueprintItem_Value.text = ($"{ScrollInt.ToString()}");
                  m_tmp_BlueprintItem_Value.color = m_EnoughCostColor;
                
                  m_tmp_BlueprintItem_ValueEnd.text = $"/{ modelArmorCurrent.blueprint_cost.ToString()}";
                  m_tmp_BlueprintItem_ValueEnd.color = m_EnoughCostColor;
            }
        }
    }

    internal Sprite SetScrollTypeSprite(ItemSlotAmmunition itemSlotAmmunition)
    {
        if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.head)
        {
           var currScroll = m_scrolls_config.m_list_all_scrolls.FirstOrDefault(x => x.m_item_type_scrolls == GlobalEnum.ScrollType.head);
            sprite = currScroll.itemSprite;
        }
        else if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.body)
        {
            var currScroll = m_scrolls_config.m_list_all_scrolls.FirstOrDefault(x => x.m_item_type_scrolls == GlobalEnum.ScrollType.body);
            sprite = currScroll.itemSprite;
        }
        else if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.legs)
        {
            var currScroll = m_scrolls_config.m_list_all_scrolls.FirstOrDefault(x => x.m_item_type_scrolls == GlobalEnum.ScrollType.legs);
            sprite = currScroll.itemSprite;
        }
        else if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.weapon)
        {
            var currScroll = m_scrolls_config.m_list_all_scrolls.FirstOrDefault(x => x.m_item_type_scrolls == GlobalEnum.ScrollType.weapon);
            sprite = currScroll.itemSprite;
        }
        return sprite;
    }

    private void SetUpgradeButtonWeapon(ItemSlotAmmunition itemSlotAmmunition, ModelWeapon modelWeapon)
    {
        ModelWeapon modelWeaponCurrent = modelWeapon;
        int costCoin = bitCoinCost;
        var bitCoins = m_model_data.GetItem<BitCoinCurrency>();

        blueCost = modelWeaponCurrent.blueprint_weapon_cost;
        if (costCoin <= bitCoins.Value && blueCost <= ScrollInt &&
            modelWeaponCurrent.max_level > itemSlotAmmunition.m_level_item)
        {
            spr_state = m_upgradeButton.spriteState;
            spr_state.pressedSprite = pressedSpriteUpgradeGreen;
            m_upgradeButton.spriteState = spr_state;
            m_upgradeButton.interactable = true;
            m_upgradeImage.sprite = m_SpriteYellow;
        }
        else
        {
            spr_state = m_upgradeButton.spriteState;
            spr_state.pressedSprite = pressedSpriteUpgradeGrey;
            m_upgradeButton.spriteState = spr_state;
            m_upgradeButton.interactable = false;
            if (m_upgradeImage)
                m_upgradeImage.sprite = m_SpriteInactive;
        }

        if (discounts_left >= discounts_max)
        {
            m_upgradeButton_noDiscount.SetActive(true);
            m_upgradeButton_withDiscount.SetActive(false);
        }
        else
        {
            m_upgradeButton_noDiscount.SetActive(false);
            m_upgradeButton_withDiscount.SetActive(true);
        }

        if (discounts_left > 0)
        {
            m_watch_ad.gameObject.SetActive(true);
            m_watch_ad_inactive.SetActive(false);
            m_watch_ad_text_loc_params.SetParameterValue("VALUE", ((int)(-discount_value*100f)).ToString());
            m_watch_ad_count.text = $"{discounts_left}/{discounts_max}";
        }
        else
        {
            m_watch_ad.gameObject.SetActive(false);
            m_watch_ad_inactive.SetActive(true);
            m_watch_ad_inactive_text_loc_params.SetParameterValue("VALUE", ((int)(-discount_value*100f)).ToString());
        }
    }

    internal void SetUpgradeButtonArmor(ItemSlotAmmunition itemSlotAmmunition, ModelArmor modelArmor)
     {
         ModelArmor modelArmorCurrent = modelArmor;
        int costCoin = bitCoinCost;
        var bitCoins = m_model_data.GetItem<BitCoinCurrency>();
         blueCost = modelArmorCurrent.blueprint_cost;
         if (costCoin <= bitCoins.Value && blueCost<= ScrollInt && modelArmorCurrent.max_level > itemSlotAmmunition.m_level_item)
         {
            spr_state = m_upgradeButton.spriteState;
            spr_state.pressedSprite = pressedSpriteUpgradeGreen;
            m_upgradeButton.spriteState = spr_state;
            m_upgradeButton.interactable = true;
            m_upgradeImage.sprite = m_SpriteYellow;
         }
         else
         {
            spr_state = m_upgradeButton.spriteState;
            spr_state.pressedSprite = pressedSpriteUpgradeGrey;
            m_upgradeButton.spriteState = spr_state;
            m_upgradeButton.interactable = false;
            if(m_upgradeImage)
            m_upgradeImage.sprite = m_SpriteInactive;
         }

         if (discounts_left >= discounts_max)
         {
             m_upgradeButton_noDiscount.SetActive(true);
             m_upgradeButton_withDiscount.SetActive(false);
         }
         else
         {
             m_upgradeButton_noDiscount.SetActive(false);
             m_upgradeButton_withDiscount.SetActive(true);
         }

         if (discounts_left > 0)
         {
             m_watch_ad.gameObject.SetActive(true);
             m_watch_ad_inactive.SetActive(false);
             m_watch_ad_text_loc_params.SetParameterValue("VALUE", ((int)(-discount_value*100f)).ToString());
             m_watch_ad_count.text = $"{discounts_left}/{discounts_max}";
         }
         else
         {
             m_watch_ad.gameObject.SetActive(false);
             m_watch_ad_inactive.SetActive(true);
             m_watch_ad_inactive_text_loc_params.SetParameterValue("VALUE", ((int)(-discount_value*100f)).ToString());
         }
     }
    private void ChangeColorRare()
    {
        string itemRareString = m_textRare.gameObject.GetComponent<TextMeshProUGUI>().text.ToString();
        string itemRareStringLower;
        itemRareStringLower = itemRareString.ToLower();

        if (itemRareStringLower == GlobalEnum.RankType.common.ToString())
        {
            m_textRare.gameObject.GetComponent<TextMeshProUGUI>().color = m_CommonColor;
        }
        else if (itemRareStringLower == GlobalEnum.RankType.great.ToString())
        {
            m_textRare.gameObject.GetComponent<TextMeshProUGUI>().color = m_GreatColor;
        }
        else if (itemRareStringLower == GlobalEnum.RankType.rare.ToString())
        {
            m_textRare.gameObject.GetComponent<TextMeshProUGUI>().color = m_RareColor;
        }
        else if (itemRareStringLower == GlobalEnum.RankType.epic.ToString())
        {
            m_textRare.gameObject.GetComponent<TextMeshProUGUI>().color = m_EpicColor;
        }
        else if (itemRareStringLower == GlobalEnum.RankType.legend.ToString())
        {
            m_textRare.gameObject.GetComponent<TextMeshProUGUI>().color = m_LegendColor;
        }
    }

    public void OnWatchAdButton()
    {
        m_ads_manager.ShowAdWithRewardCallback(RewardsAds, "reward_video");
    }
    
    private void AddDiscount()
    {
        if (discounts_left > 0)
        {
            discount += discount_value;
            discounts_left--;
            InitializePopUpsItemsView(item_slot_ammunition);
        }
    }
    
    private void RewardsAds(AdsManager.AdShowResult showResult)
    {
        switch (showResult)
        {
            case AdsManager.AdShowResult.Failed:
                Dictionary<string, object> parametres = new Dictionary<string, object>();
                parametres["placement"] = "upgrade_item";
                parametres["status"] = "failed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres, AnalyticsType.All);
                //GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "upgrade_item");
                break;
            case AdsManager.AdShowResult.Skipped:
                Dictionary<string, object> parametres_1 = new Dictionary<string, object>();
                parametres_1["placement"] = "upgrade_item";
                parametres_1["status"] = "canceled";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_1, AnalyticsType.All);
                //GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "upgrade_item");
                break;
            case AdsManager.AdShowResult.Finished:
                Dictionary<string, object> parametres_2 = new Dictionary<string, object>();
                parametres_2["placement"] = "upgrade_item";
                parametres_2["status"] = "viewed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_2, AnalyticsType.All);
                //GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.RewardReceived, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "upgrade_item");
                AddDiscount();
                break;
        }
    }
    
    private void OnDisable()
    {
        foreach (var textStatFlyCopy in m_text_stat_fly_copies)
        {
            if (textStatFlyCopy != null) Destroy(textStatFlyCopy);
        }
        m_text_stat_fly_copies.Clear();
    }
}