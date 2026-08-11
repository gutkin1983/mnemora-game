using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using Zenject;
using Model;

public class ControllerDevelopSceneUI : MonoBehaviour
{
    GameMechanicController m_mechanic_controller;
    CharactersBalanceCalculations m_calculator;
    private InventoryController m_inventory;
    private SaveManager m_save_manager = null;
    private CharacterLevelUp m_character_level_up;
    private IAPManager m_iap_manager;
    private ControllerShop m_ControllerShop;
    private PopUpBoostPack m_popup_boost_pack;
    private DailyRewardsController m_daily_rewards_controller;
    // private IAPManager m_iap_manager;

    [Inject]
    public void Initialize(SaveManager save_manager, InventoryController inventory, GameMechanicController mech_contr)
    {
        m_calculator = FindObjectOfType<CharactersBalanceCalculations>();
        m_save_manager = save_manager;
        m_save_manager.LoadData(null);
        m_inventory = inventory;
        m_character_level_up = FindObjectOfType<CharacterLevelUp>();
        m_mechanic_controller = mech_contr;
        m_iap_manager = FindObjectOfType<IAPManager>();
        m_ControllerShop = FindObjectOfType<ControllerShop>();
        m_popup_boost_pack = FindObjectOfType<PopUpBoostPack>();
        m_daily_rewards_controller = FindObjectOfType<DailyRewardsController>();
    }

    private void Start()
    {
        m_popup_boost_pack.InitializeBoosterPack(m_inventory, m_iap_manager);
        m_iap_manager.InitIAP_Manager(m_ControllerShop, m_popup_boost_pack);
        m_calculator.Initialize();
        m_inventory.InitializeInventoryModule();
        m_character_level_up.Initialize();
        m_daily_rewards_controller.InitializeDailyRewardsModule(null);
    }
}