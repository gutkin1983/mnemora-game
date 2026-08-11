using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using TMPro;
using Model;
using UnityEngine.UI;
using Zenject;
using System;
using System.Globalization;
using System.Linq;

public class PopUpBoostPack : MonoBehaviour
{
    [SerializeField] internal GameObject m_ChestForLuckPopUp;
    [SerializeField] internal Button m_AdvertisingBtn;
    [SerializeField] internal GameObject m_SuccessPopUpObj;
    [SerializeField] internal GameObject m_WeaonObj;
    [SerializeField] internal BoostPackConfig m_BoostPack_config;
    
    [SerializeField] internal TextMeshProUGUI m_costText;
    [SerializeField] internal TextMeshProUGUI m_fake_costText;
    [SerializeField] internal TextMeshProUGUI m_CommonKeyText;
    [SerializeField] internal TextMeshProUGUI m_HardCoinText;
    [SerializeField] internal TextMeshProUGUI m_BitCoinText;
    //[SerializeField] internal TextMeshProUGUI m_free_RevivalText;
    //[SerializeField] internal TextMeshProUGUI m_BookText;
    [SerializeField] internal TextMeshProUGUI m_WeaponText;
    //[SerializeField] internal TextMeshProUGUI m_HeadText;
    //[SerializeField] internal TextMeshProUGUI m_BodyText;
    //[SerializeField] internal TextMeshProUGUI m_LegsText;
    //[SerializeField] internal TextMeshProUGUI m_ClothesCountText;
    [SerializeField] internal TextMeshProUGUI m_WeaponCountText;

    public event Action m_on_pack_goted;
    public Action m_on_StarterPack_finished;

    [Header("Zenject")]
    private SaveManager m_saveManger;
    private ModelData m_model;
    private InventoryController m_invent_controller;
    private IAPManager m_iap_manager;

    [Inject]
    private void Initialize(SaveManager saveManager, ModelData modelData)
    {
        m_saveManger = saveManager;
        m_model = modelData;
    }

    public void InitializeBoosterPack(InventoryController inventory_controller, IAPManager iap_manager)
    {
        m_invent_controller = inventory_controller;
        m_iap_manager = iap_manager;
    }

    public void StartLogicBooster(Action on_finish)
    {
        m_on_StarterPack_finished = null;
        m_on_StarterPack_finished = on_finish;
        OpenBooster();
    }

    public void OpenBooster()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        ActivatePopup();
        SetStarterPackTexts();
        PressAdvertisingButton();
    }

    private void ActivatePopup()
    {
        m_ChestForLuckPopUp.SetActive(true);
    }

    private void SetStarterPackTexts(Action on_StarterPack_finished = null)
    {
        string[] prices = m_iap_manager.GetShopPrices();
        string cost = prices[8];
        m_costText.text = cost;
        int num = 0;
        m_fake_costText.text = FakeCost(cost);



        m_CommonKeyText.text = $"x{m_BoostPack_config.m_BoostPack_config.m_commonKey.ToString()}";
        m_HardCoinText.text = $"x{m_BoostPack_config.m_BoostPack_config.m_hardCoin.ToString()}";
        m_BitCoinText.text = $"x{m_BoostPack_config.m_BoostPack_config.m_bitCoin.ToString()}";
        m_WeaponText.text = $"x{m_BoostPack_config.m_BoostPack_config.m_weapon_Count.ToString()}";
    }

    private void PressAdvertisingButton()
    {
        m_AdvertisingBtn.onClick.AddListener(() =>
        {
            AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
            m_iap_manager.BuyBoosterPack();
        });
    }

    public void GiveAward()
    {
        m_model.AddChestKey(GlobalEnum.RankType.common, m_BoostPack_config.m_BoostPack_config.m_commonKey);
        m_model.GetItem<BitCoinCurrency>().Value += m_BoostPack_config.m_BoostPack_config.m_bitCoin;
        m_model.GetItem<HardCurrency>().Value += m_BoostPack_config.m_BoostPack_config.m_hardCoin;
        m_invent_controller.AddAmunitionItem(GlobalEnum.IDsItemsEquipment.char_main_weapon_bow, GlobalEnum.RankType.rare, 1);
        m_model.DataGame.m_boost_pack_data.is_boost_past = true;
        m_saveManger.SaveData();
        m_SuccessPopUpObj.gameObject.SetActive(true);
        m_WeaonObj.gameObject.SetActive(false);
        m_on_pack_goted?.Invoke();
    }

    public void CloseStarterPackPopup()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_on_StarterPack_finished?.Invoke();
        m_on_StarterPack_finished = null;
        m_AdvertisingBtn.onClick.RemoveAllListeners();
        m_SuccessPopUpObj.gameObject.SetActive(false);
        m_WeaonObj.gameObject.SetActive(true);
        
        m_ChestForLuckPopUp.SetActive(false);
    }

    private string FakeCost(string costOld)
    {
        var mass = costOld.ToCharArray();

        double distinctionBoostPack = 1.81;
        double distinctionStarterPack = 1.29;
        double distinctionHackPack = 1.11;
        double PreCost;
        double FinalCost;
        string currencyType;
        string result = "";
        List<string> cost = new List<string>();
        List<string> another = new List<string>();
        int check = 0;
        bool comma = false;

        for (int i = 0; i < mass.Length; i++)
        {
            switch (mass[i])
            {
                case '0': if (check == 0) { check = 1; } cost.Add(mass[i].ToString()); break;
                case '1': if (check == 0) { check = 1; } cost.Add(mass[i].ToString()); break;
                case '2': if (check == 0) { check = 1; } cost.Add(mass[i].ToString()); break;
                case '3': if (check == 0) { check = 1; } cost.Add(mass[i].ToString()); break;
                case '4': if (check == 0) { check = 1; } cost.Add(mass[i].ToString()); break;
                case '5': if (check == 0) { check = 1; } cost.Add(mass[i].ToString()); break;
                case '6': if (check == 0) { check = 1; } cost.Add(mass[i].ToString()); break;
                case '7': if (check == 0) { check = 1; } cost.Add(mass[i].ToString()); break;
                case '8': if (check == 0) { check = 1; } cost.Add(mass[i].ToString()); break;
                case '9': if (check == 0) { check = 1; } cost.Add(mass[i].ToString()); break;
                case '.': if (check == 0) { check = 1; } cost.Add(mass[i].ToString()); break;
                case ',': if (check == 0) { check = 1; } comma = true; cost.Add("."); break;
                default:
                    if (check == 0) { check = 2; }
                    another.Add(mass[i].ToString());
                    break;
            }
        }

        currencyType = String.Join("", another.ToArray());
        string new_value = String.Join("", cost.ToArray());

        if (!Double.TryParse(new_value, NumberStyles.Any, CultureInfo.CurrentCulture, out PreCost))
        {
            new_value = new_value.Replace('.', ',');
            Double.TryParse(new_value, NumberStyles.Any, CultureInfo.InvariantCulture, out PreCost);
        }
        
        FinalCost = PreCost * distinctionBoostPack;
        FinalCost = Math.Round(FinalCost, 2);

        switch (check)
        {
            case 1: result = FinalCost.ToString() + currencyType; break;
            case 2: result = currencyType + FinalCost.ToString(); break;
            case 0: result = "WHF ?"; break;
        }
        if (comma == true) result = result.Replace('.', ',');

        return result;
        Debug.Log("Result = " + result);
        // Console.WriteLine(“Result = ” +result);
    }
}