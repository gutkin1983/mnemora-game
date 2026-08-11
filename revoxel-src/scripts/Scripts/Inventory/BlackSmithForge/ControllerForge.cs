using System.Collections;
using System.Collections.Generic;
using Model;
using UnityEngine;
using UnityEngine.UI;
using Zenject;

public class ControllerForge : MonoBehaviour
{
    [Header("Global Links")]
    [SerializeField] internal InventoryController m_inventory_controller;
    [SerializeField] internal GameObject m_Inventory_canvas;
    [SerializeField] internal GameObject m_BlackSmith_canvas;
    [SerializeField] internal GameObject m_Dismantle_canvas;
    [SerializeField] internal PlayerAnimationsHandler m_Character3d;
    [SerializeField] internal ForgeBag m_forge_bag;
    [SerializeField] internal DismantleBag m_dismantle_bag;

    [Header("Zenject")]
    private MainMenuView m_mainMenuView;
    private CharactersBalanceCalculations m_character_balance_calculations;
    private SaveManager m_saveManger;
    private ModelData m_model;

    [Inject]
    private void Initialize(CharactersBalanceCalculations Calculator, SaveManager saveManager, ModelData modelData, MainMenuView mainMenuView)
    {
        m_mainMenuView = mainMenuView;
        m_character_balance_calculations = Calculator;
        m_saveManger = saveManager;
        m_model = modelData;
    }

    public void ButtonBlackSmith()
    {
        m_Character3d.gameObject.SetActive(false);
        m_inventory_controller.m_3D_model_podium.SetActive(false);
        m_BlackSmith_canvas.SetActive(true);
        m_forge_bag.ReupdateForge();
        m_mainMenuView.ShowMainButtons(false);
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        parametres["screen_type"] = "forge";
        AnalyticManager.Instance.CustomEvent("screen_open", parametres, AnalyticsType.All);
    }
    public void SoundForge()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.forged);
    }
    public void SoundOpenBlacksmith()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
    }
    public void ButtonBlackSmithBack()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_BlackSmith_canvas.SetActive(false);
        m_inventory_controller.m_currentEqipment.CleanCurrentSlots();
        m_Character3d.gameObject.SetActive(true);
        m_inventory_controller.m_3D_model_podium.SetActive(true);
        m_Character3d.InitializeAnimationHandler(() => m_Character3d.PlayRunStatesSkinned());
        m_inventory_controller.RestoreCurrentItems();
        m_mainMenuView.ShowMainButtons(true);
        m_Dismantle_canvas.SetActive(false);
        m_dismantle_bag.ClearDismantlePanel();
        m_inventory_controller.m_inventoryBag.SortingItems();
    }
    public void ButtonDismantle()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_BlackSmith_canvas.SetActive(false);
        m_Dismantle_canvas.SetActive(true);
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        parametres["screen_type"] = "dismantle";
        AnalyticManager.Instance.CustomEvent("screen_open", parametres, AnalyticsType.All);
    }
}