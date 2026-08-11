using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using Zenject;
using Model;
using UnityEngine.UI;
using System.Linq;

public class TutorialController : MonoBehaviour
{
    // Start is called before the first frame update
    List<TutorStep> m_list_step_buttons = new List<TutorStep>();
    [SerializeField] TutorialDarkPanelHandler m_dark_panel;
    [SerializeField] Canvas m_my_canvas;
    [SerializeField] Camera m_default_camera;
    [SerializeField] Camera m_inventory_camera;
    private ModelData m_model_data;
    private SaveManager m_save_load_manager;
    private CharactersBalanceCalculations m_calculator_parametres;
    private AdsManager m_ads_manager;
    private GameMechanicController m_mech_controller;
    private int m_current_step = 1;
    private bool tutor_on_awake = false;
    private InventoryController m_inventory_controller;
    private ControllerShop m_controller_shop;

    [Inject]
    public void Initialize(ModelData model, SaveManager save_load_manager, CharactersBalanceCalculations _calculator,
        AdsManager ads_manager, GameMechanicController mech_controller)
    {
        m_model_data = model;
        m_save_load_manager = save_load_manager;
        m_calculator_parametres = _calculator;
        m_ads_manager = ads_manager;
        m_mech_controller = mech_controller;
    }

    internal void StartTutorShopInventory(InventoryController inv_controller, ControllerShop cntr_shop)
    {
        m_inventory_controller = inv_controller;
        m_controller_shop = cntr_shop;
        m_inventory_camera = inv_controller.m_camera_inventory;
        m_dark_panel.gameObject.SetActive(true);
        StartCoroutine(TutorSteps());
    }

    private void UpdateDetectionItem()
    {
        ItemSlotAmmunition item = m_inventory_controller.m_inventoryBag.GetItemObjectBag(GlobalEnum.IDsItemsEquipment.char_main_head_gasmask);
        if(item)
        {
            Button btn = item.GetComponent<InventorySlotView>().ButtonObject;
            m_dark_panel.SetUpFromTarget(btn.gameObject);
            btn.onClick.RemoveListener(() => CompleteStep(m_current_step));
            btn.onClick.AddListener(() => CompleteStep(m_current_step));
        }

    }

    IEnumerator TutorSteps()
    {
        while (m_current_step < m_list_step_buttons.Count+1)
        {
            m_controller_shop.scrollRect.enabled = false;
            if (!tutor_on_awake)
            {
                m_model_data.DataGame.m_current_step_tutor_UI = m_current_step;
                if(m_current_step == 1)
                {
                    ChestKey key_common = new ChestKey
                    {
                        m_count = 1,
                        m_rank_key = GlobalEnum.RankType.common
                    };
                    m_model_data.DataGame.m_chest_keys.Add(key_common);
                    m_save_load_manager.SaveData();
                    m_controller_shop.SetSpriteCost(GlobalEnum.RankType.common, ShelfShopEnum.ShopShelf.commonsChest);
                }
                if (m_current_step == 5)
                {
                    ItemSlotAmmunition item = m_inventory_controller.m_inventoryBag.GetItemObjectBag(GlobalEnum.IDsItemsEquipment.char_main_head_gasmask);
                    Button btn = item.GetComponent<InventorySlotView>().ButtonObject;
                    m_dark_panel.SetUpFromTarget(btn.gameObject);
                    btn.onClick.AddListener(() => CompleteStep(m_current_step));
                    m_inventory_controller.m_inventoryBag.on_update_bag -= UpdateDetectionItem;
                    m_inventory_controller.m_inventoryBag.on_update_bag += UpdateDetectionItem;
                    tutor_on_awake = true;
                    m_my_canvas.worldCamera = m_default_camera;
                    m_dark_panel.m_camera = m_inventory_camera;
                    gameObject.layer = (int)GlobalEnum.LayersCollsion.main_panels;
                    yield return null;
                }
                else
                {
                    TutorStep step_btn = m_list_step_buttons.FirstOrDefault(x => x.m_number_of_step == m_current_step);
                    if(step_btn!=null)
                    {
                        if (step_btn.m_camera_UI != null)
                        {
                          
                            m_dark_panel.m_camera = step_btn.m_camera_UI;
                            if(step_btn.is_all_cameras)
                            m_my_canvas.worldCamera = step_btn.m_camera_UI;
                        }
                        else
                        {
                            m_my_canvas.worldCamera = m_default_camera;
                            m_dark_panel.m_camera = m_default_camera;
                        }
                        if (step_btn.layer != GlobalEnum.LayersCollsion.defaul)
                        {
                            gameObject.layer = (int)step_btn.layer;
                        }
                        else gameObject.layer = (int)GlobalEnum.LayersCollsion.main_panels;
                        m_dark_panel.SetUpFromTarget(step_btn.gameObject);
                        if (step_btn.delay > 0)
                        {
                            m_dark_panel.SetVisibleDarkPanel(false);
                            yield return new WaitForSeconds(step_btn.delay);
                            m_dark_panel.SetVisibleDarkPanel(true);
                        }
                        else m_dark_panel.SetVisibleDarkPanel(true);
                        if (step_btn.offset_y != 0)
                            m_dark_panel.offset_hole_Y= step_btn.offset_y;
                        if (step_btn.offset_bounds_x != 0)
                            m_dark_panel.offset_bounds_hole_x = step_btn.offset_bounds_x;
                        if (step_btn.offset_bounds_y != 0)
                            m_dark_panel.offset_bounds_hole_y = step_btn.offset_bounds_y;
                        step_btn.GetComponent<Button>().onClick.AddListener(() => CompleteStep(step_btn.m_number_of_step));
                        tutor_on_awake = true;
                        yield return null;
                    }
                    else
                    {
                        m_model_data.DataGame.is_tutor_shop_inventory_finished = true;
                        m_dark_panel.gameObject.SetActive(false);
                        m_controller_shop.scrollRect.enabled = true;
                        m_current_step = m_list_step_buttons.Count + 1;
                    }
                }
                yield return null;
            }
            yield return null;
        }
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        AnalyticManager.Instance.CustomEvent("Onboarding", parametres, AnalyticsType.All);

        m_model_data.DataGame.is_tutor_shop_inventory_finished = true;
        m_dark_panel.gameObject.SetActive(false);
        if(m_controller_shop)
        m_controller_shop.scrollRect.enabled = true;
        yield return null;
    }

    private void CompleteStep(int my_step)
    {
        if(my_step == m_current_step)
        {
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["step"] = $"{m_current_step}";
            AnalyticManager.Instance.CustomEvent("tutorial", parametres, AnalyticsType.All);
            m_current_step += 1;
            tutor_on_awake = false;
            if (m_current_step == m_list_step_buttons.Count)
                NotificationManager.Instance.RegisterForNotifications();
        }
    }

    internal void RegisterStep(TutorStep tutor_step)
    {
        m_list_step_buttons.Add(tutor_step);
    }    
    internal void CheckExitTutorStart()
    {

    }

}
