using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using Zenject;
using System.Linq;
using UnityEngine.UI;
using Model;
using TMPro;
using I2.Loc;
using GameCore.Scripts.Rewards;

public class CharacterLevelUp : MonoBehaviour
{
    [SerializeField] List<SpecificationCharacterView> m_list_spec_views;
    [SerializeField] GameObject m_my_view;
    [SerializeField] internal Button m_btn_close_pop_up;
    [SerializeField] Button m_btn_level_UP;
    [SerializeField] Image m_img_level_UP;
    [SerializeField] TextMeshProUGUI m_text_btn_level_up;
    [SerializeField] Sprite m_sprite_btn_levelUP_lock;
    [SerializeField] Sprite m_sprite_btn_levelUP_lock_pressed;
    [SerializeField] Sprite m_sprite_btn_levelUP_Unlock;
    [SerializeField] Sprite m_sprite_btn_levelUP_Unlock_pressed;
    [SerializeField] Color m_EnoughCostColor;
    [SerializeField] Color m_NotEnoughCostColor;

    [Header("VIEW COMPONENTS")]
    [SerializeField] LocalizationParamsManager m_level_parametres;
    [SerializeField] TextMeshProUGUI m_text_attack_current;
    [SerializeField] TextMeshProUGUI m_text_attack_added;
    [SerializeField] TextMeshProUGUI m_text_health_current;
    [SerializeField] TextMeshProUGUI m_text_health_added;
    [SerializeField] TextMeshProUGUI m_text_know_books_current;
    [SerializeField] TextMeshProUGUI m_text_know_books_needed;
    [SerializeField] PlayerAnimationsHandler m_3d_model;
    [SerializeField] GameObject m_3D_model_podium;
    [SerializeField] Camera m_camera_pop_Ups;
    public Vector3 m_offset_3d_model;
    private CharactersBalanceCalculations m_balance_calculator;
    private ModelData m_model_saving_data;
    private SaveManager m_save_manager;
    private InventoryController m_inventory_controller;
    private InvetoryBag bag_;
    private bool is_this_init;
    private bool Is_pop_up_Open = false;
    private DailyQuestsTracker m_daily_quests_tracker;

    [Inject]
    private void Initialize(CharactersBalanceCalculations calculator_balance, ModelData model_data,
        SaveManager saver, DailyQuestsTracker daily_quests_tracker)
    {
        m_balance_calculator = calculator_balance;
        m_model_saving_data = model_data;
        m_save_manager = saver;
        m_daily_quests_tracker = daily_quests_tracker;
    }

    public void Initialize()
    {
        m_inventory_controller = FindObjectOfType<InventoryController>();
        is_this_init = true;
    }

    // Start is called before the first frame update
    public void OpenPopUp()
    {
        m_3d_model.gameObject.SetActive(true);
        m_3d_model.InitializeAnimationHandler(() => m_3d_model.PlayRunStatesSkinned());
        Is_pop_up_Open = true;
        m_my_view.SetActive(true);
        UpdateView();
        UpdateSpecificationsView();
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        parametres["popup_type"] = "character";
        AnalyticManager.Instance.CustomEvent("inventory_popup", parametres, AnalyticsType.All);
    }

    public void ClosePopUp()
    {
        m_3d_model.gameObject.SetActive(false);
        m_my_view.SetActive(false);
    }

    private void LateUpdate()
    {
        if (Is_pop_up_Open)
            m_3d_model.transform.position = m_camera_pop_Ups.ScreenToWorldPoint(m_camera_pop_Ups.WorldToScreenPoint(m_3D_model_podium.transform.position + m_offset_3d_model));
    }

    internal void UpdateView()
    {
        int damage_current = m_balance_calculator.m_model_player_data.damage_summary;
        int damage_next_level = m_balance_calculator.GetAttackCharacterForLevel(m_balance_calculator.m_model_player_data.m_level_player + 1);
        int diffrence_damage = damage_next_level - damage_current;
        int health_current = m_balance_calculator.m_model_player_data.health_summary;
        int health_next_level = m_balance_calculator.GetHealthCharacterForLevel(m_balance_calculator.m_model_player_data.m_level_player + 1);
        int diffrence_health = health_next_level - health_current;

        m_level_parametres.SetParameterValue("VALUE", m_balance_calculator.m_model_player_data.m_level_player.ToString());
        m_level_parametres.SetParameterValue("MAXVALUE", m_model_saving_data.GetItem<ReputationLevel>().Value.ToString());
        m_text_attack_current.text = $"{damage_current}";
        m_text_attack_added.text = $"+({diffrence_damage})";
        m_text_health_current.text = $"{health_current}";
        m_text_health_added.text = $"+({diffrence_health})";
        int count_books = m_inventory_controller.GetScrollCountOfType(GlobalEnum.ScrollType.knowledge_book);
        int count_next_books = m_balance_calculator.m_model_player_data.upgrade_book_cost_summary;
        m_text_know_books_current.text = $"{m_inventory_controller.GetScrollCountOfType(GlobalEnum.ScrollType.knowledge_book)}";
        m_text_know_books_needed.text = $"/{m_balance_calculator.m_model_player_data.upgrade_book_cost_summary}";
        if (count_books < count_next_books)
            //   m_text_know_books_current.color = Color.red;
            //else m_text_know_books_current.color = Color.white;
            m_text_know_books_current.color = m_NotEnoughCostColor;
        else m_text_know_books_current.color = m_EnoughCostColor;
    }

    internal void UpdateSpecificationsView()
    {
        ConfigureButtonLevelUP(CheckCostLevelUP());
        m_list_spec_views.ForEach(x=> x.gameObject.SetActive(false));
        for(int i=0; i< m_balance_calculator.m_list_current_views_scpecifications.Count && i< m_list_spec_views.Count; i++)
        {
            ViewSpecificationCharacter view_spec = m_balance_calculator.m_list_current_views_scpecifications[i];
            m_list_spec_views[i].SetView(view_spec.m_term_specification, view_spec.m_param_specification, view_spec.m_param_level, view_spec.m_is_lock);
            m_list_spec_views[i].gameObject.SetActive(true);
        }
    }

    private bool CheckCostLevelUP()
    {
        int count_books = m_inventory_controller.GetScrollCountOfType(GlobalEnum.ScrollType.knowledge_book);
        var bit_coins = m_model_saving_data.GetItem<BitCoinCurrency>().Value;
        var level_reputation = m_model_saving_data.GetItem<ReputationLevel>().Value;
        var current_level_player = m_balance_calculator.m_model_player_data.m_current_character.m_level_character;
        if (count_books >= m_balance_calculator.m_model_player_data.upgrade_book_cost_summary &&
            bit_coins >= m_balance_calculator.m_model_player_data.upgrade_coin_cost_summary &&
            current_level_player < level_reputation)
        {
            return true;
        }
        return false;
    }

    private void ConfigureButtonLevelUP(bool is_unlock)
    {
        m_btn_level_UP.onClick.RemoveAllListeners();
        m_btn_level_UP.onClick.AddListener(()=> AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click));
        m_text_btn_level_up.text = $"X{m_balance_calculator.m_model_player_data.upgrade_coin_cost_summary}";
        if (is_unlock)
        {
            m_btn_level_UP.onClick.AddListener(LevelUP);
            m_img_level_UP.sprite = m_sprite_btn_levelUP_Unlock;
            SpriteState spr_state = new SpriteState();
            spr_state.pressedSprite = m_sprite_btn_levelUP_Unlock_pressed;
            m_btn_level_UP.spriteState = spr_state;
        }
        else
        {
            m_img_level_UP.sprite = m_sprite_btn_levelUP_lock;
            SpriteState spr_state = new SpriteState();
            spr_state.pressedSprite = m_sprite_btn_levelUP_lock_pressed;
            m_btn_level_UP.spriteState = spr_state;
        }
    }

    private void LevelUP()
    {
        var bit_coins = m_model_saving_data.GetItem<BitCoinCurrency>();
        int books = m_balance_calculator.m_model_player_data.upgrade_book_cost_summary;
        bit_coins.Value -= m_balance_calculator.m_model_player_data.upgrade_coin_cost_summary;
        m_inventory_controller.SubstractScrollCountOfType(GlobalEnum.ScrollType.knowledge_book, books);
        m_balance_calculator.m_model_player_data.m_current_character.m_level_character += 1;

        m_balance_calculator.CalculatePlayerModel();
        UpdateView();
        UpdateSpecificationsView();
        m_inventory_controller.ReupdateHeroAttributes();
        m_save_manager.SaveData();
        ConfigureButtonLevelUP(CheckCostLevelUP());
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        parametres["type"] = "character";
        parametres["name"] = "MainCharacter";
        parametres["level"] = m_balance_calculator.m_model_player_data.m_current_character.m_level_character;
        AnalyticManager.Instance.CustomEvent("inventory_upgrade", parametres, AnalyticsType.All);
        m_daily_quests_tracker.TrackQuestAction(GlobalEnum.DailyQuestType.level_up_hero, 1);
    }

    private void TakePayment(int bit_coin_payment, int books_payment)
    {
  
    }
    
}
