using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using TMPro;
using Model;
using UnityEngine.UI;
using Zenject;
using System;

public class WinChestPopUp : MonoBehaviour
{
    public bool is_debug = false;
    [SerializeField] internal GameObject m_ChestForLuckPopUp;
    [SerializeField] internal Button m_AdvertisingBtn;
    [SerializeField] internal GameObject m_SuccessPopUpObj;
    [SerializeField] internal GameObject m_KeyObj;
    
    [SerializeField] internal ChestForLuck m_ChestForLuck;

    [SerializeField] internal TextMeshProUGUI m_BitCoinText;
    [SerializeField] internal TextMeshProUGUI m_BookText;
    [SerializeField] internal TextMeshProUGUI m_WeaponText;

    [SerializeField] internal TextMeshProUGUI m_LuckyBitCoinText;
    [SerializeField] internal TextMeshProUGUI m_LuckyBookText;
    [SerializeField] internal TextMeshProUGUI m_LuckyWeaponText;

    [SerializeField] internal Sprite m_BitCoinSprite;
    [SerializeField] internal Sprite m_BookSprite;
    [SerializeField] internal Sprite m_WeaponSprite;

    [SerializeField] internal string m_bit_coins_string;
    [SerializeField] internal int m_bit_coins_int;

    public Action m_On_LuckChest_finished = null;

    [Header("Zenject")]

    private CharactersBalanceCalculations m_calculator_balance;
    private SaveManager m_saveManger;
    private ModelData m_model;
    private InventoryController m_invent_controller;
    private AdsManager m_ads_manager;

    [Inject]
    private void Initialize(SaveManager saveManager, ModelData modelData, AdsManager ads_manager, CharactersBalanceCalculations calculator_balance)
    {
        m_calculator_balance = calculator_balance;
        m_saveManger = saveManager;
        m_model = modelData;
        m_ads_manager = ads_manager;
    }

    public void StartLuckChest()
    {
        StartLogic();
    }

    public void StartLogic(Action on_finish = null)
    {
        m_On_LuckChest_finished = null;
        m_On_LuckChest_finished = on_finish;
        StartingChestOfLuck();
    }

    public void StartingChestOfLuck()
    {
        m_invent_controller = FindObjectOfType<InventoryController>();
        ActivatePopup();
        SetLuckChestTexts();
        PressAdvertisingButton();
    }

    private void ActivatePopup()
    {
        m_ChestForLuckPopUp.SetActive(true);
    }

    private void SetLuckChestTexts()
    {
        ModelCurrencyBalance model_currency = m_calculator_balance.GetModelCurrencyBalance();
        m_bit_coins_string = model_currency.m_lucky_pack_count.ToString();
        m_bit_coins_int = Int32.Parse(m_bit_coins_string);

        m_LuckyBitCoinText.text = $"x{m_bit_coins_string}";
        m_LuckyBookText.text = $"x{m_ChestForLuck.m_luckChest_config.m_blurprint_Weapon.ToString()}";
        m_LuckyWeaponText.text = $"x{ m_ChestForLuck.m_luckChest_config.m_blurprint_KnowledgeBook.ToString()}";

        m_BitCoinText.text = $"x{m_bit_coins_string}";
        m_WeaponText.text = $"x{m_ChestForLuck.m_luckChest_config.m_blurprint_Weapon.ToString()}";
        m_BookText.text = $"x{m_ChestForLuck.m_luckChest_config.m_blurprint_KnowledgeBook.ToString()}";
    }

    private void PressAdvertisingButton()
    {
        if (!is_debug)
            m_AdvertisingBtn.onClick.AddListener(() =>
            {
                AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
                m_ads_manager.ShowAdWithRewardCallback(RewardChestOfLuck, "reward_video");
            });
        else m_AdvertisingBtn.onClick.AddListener(OpenPack);
    }

    private void OpenPack()
    {

        m_model.GetItem<BitCoinCurrency>().Value += m_bit_coins_int;



        // m_model.GetItem<BitCoinCurrency>().Value += 
        if (m_invent_controller.GetScrollCountOfType(GlobalEnum.ScrollType.weapon) == 0)
        {
            m_invent_controller.AddScrollsItem(GlobalEnum.IDsScrollsEquipment.scrollWeapon);
            m_invent_controller.AddScrollCountOfType(GlobalEnum.ScrollType.weapon, m_ChestForLuck.m_luckChest_config.m_blurprint_Weapon);
            m_invent_controller.SubstractScrollCountOfType(GlobalEnum.ScrollType.weapon, 1);
        }
        else
        {
            m_invent_controller.AddScrollCountOfType(GlobalEnum.ScrollType.weapon, m_ChestForLuck.m_luckChest_config.m_blurprint_Weapon);
        }
        if (m_invent_controller.GetScrollCountOfType(GlobalEnum.ScrollType.knowledge_book) == 0)
        {
            m_invent_controller.AddScrollsItem(GlobalEnum.IDsScrollsEquipment.scrollKnowledgeBook);
            m_invent_controller.AddScrollCountOfType(GlobalEnum.ScrollType.knowledge_book, m_ChestForLuck.m_luckChest_config.m_blurprint_KnowledgeBook);
            m_invent_controller.SubstractScrollCountOfType(GlobalEnum.ScrollType.knowledge_book, 1);
        }
        else
        {
            m_invent_controller.AddScrollCountOfType(GlobalEnum.ScrollType.knowledge_book, m_ChestForLuck.m_luckChest_config.m_blurprint_KnowledgeBook);
        }
        m_model.AddChestKey( GlobalEnum.RankType.common,1);
        m_invent_controller.m_inventoryBag.SaveModelItemScroll();
        m_saveManger.SaveData();
        m_SuccessPopUpObj.gameObject.SetActive(true);
        m_KeyObj.gameObject.SetActive(false);
    }
    public void CloseWinChestPopup()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_AdvertisingBtn.onClick.RemoveAllListeners();
        m_SuccessPopUpObj.gameObject.SetActive(false);
        m_KeyObj.gameObject.SetActive(true);
        m_ChestForLuckPopUp.SetActive(false);
        m_On_LuckChest_finished?.Invoke();
    }

    private void RewardChestOfLuck(AdsManager.AdShowResult showResult)
    {
        switch (showResult)
        {
            case AdsManager.AdShowResult.Failed:
                Dictionary<string, object> parametres = new Dictionary<string, object>();
                parametres["placement"] = "victory_chest";
                parametres["status"] = "failed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "victory_chest");
                break;
            case AdsManager.AdShowResult.Skipped:
                Dictionary<string, object> parametres_1 = new Dictionary<string, object>();
                parametres_1["placement"] = "victory_chest";
                parametres_1["status"] = "canceled";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_1, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "victory_chest");
                break;
            case AdsManager.AdShowResult.Finished:
                Dictionary<string, object> parametres_2 = new Dictionary<string, object>();
                parametres_2["placement"] = "victory_chest";
                parametres_2["status"] = "viewed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_2, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.RewardReceived, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "victory_chest");
                OpenPack();
                break;
        }
    }
}