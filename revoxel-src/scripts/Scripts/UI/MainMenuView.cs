using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using Model;
using Zenject;
using System;
using System.Linq;
using GameCore.Scripts.Rewards;
using UnityEngine.UI;
using TMPro;
using UniRx;
using I2.Loc;

public class MainMenuView : MonoBehaviour
{
    [Header("Configs")]
    [SerializeField] ChaptersConfig m_chapters_config;

    [Header("Canvases Main Menu")]
    [SerializeField] Canvas m_streets_canvas;
    [SerializeField] Canvas m_shop_canvas;
    [SerializeField] MainPanelsCanvas m_main_panels_canvas;
    [SerializeField] FadeCanvas m_fade_loading_gameScene_canvas;

    [Header("UI Links")]
    [SerializeField] PauseMenuView m_pop_up_pause;
    [SerializeField] GameObject m_pop_up_welcome_back;
    [SerializeField] GameObject m_pop_up_energy;
    [SerializeField] WinChestPopUp m_screen_chest_of_luck;
    [SerializeField] PopUpBoostPack m_screen_boost_pack;
    [SerializeField] List<ChapterIntroView> m_list_chapters_views;
    [SerializeField] ScrollStreets m_scroll_street;
    [SerializeField] Button m_button_play;
    [SerializeField] GameObject m_button_play_active_container; 
    [SerializeField] GameObject m_button_play_inactive_container;
    [SerializeField] LocalizationParamsManager m_button_complete_chapter_params;
    [SerializeField] LocalizationParamsManager m_top_stage_value;
    [SerializeField] TextMeshProUGUI m_text_cost_energy_for_chapter_pass;
    [SerializeField] Sprite m_sprite_active_btn;
    [SerializeField] Sprite m_sprite_in_active_btn;
    [SerializeField] GameObject m_settings_pop_up;
    [SerializeField] GameObject m_settings_restore_purchase;
    [SerializeField] Button m_btn_mute_music;
    [SerializeField] Button m_btn_mute_sfx;
    [SerializeField] Sprite m_pressed_btn_mute;
    [SerializeField] Sprite m_un_pressed_btn_mute;
    [SerializeField] Sprite m_pressed_btn_mute_pause_pop_up;
    [SerializeField] Sprite m_un_pressed_pause_pop_up;
    [SerializeField] Localize m_text_btn_mute_music;
    [SerializeField] Localize m_text_btn_mute_sfx;
    [SerializeField] Image m_btn_mute_music_pause_menu;
    [SerializeField] GameObject m_gameobject_icon_offer_booster;
    [SerializeField] TextMeshProUGUI m_text_offer_booster_icon;
    [SerializeField] private GameObject m_daily_activities_icon;
    [SerializeField] private Animator m_daily_activities_animator;
    [SerializeField] private GameObject m_daily_activities_notification;
    [SerializeField] Image m_notification_go_to_shop;
    [SerializeField] private BattlePassButtonView m_battle_pass_button_view;

    private LoadingController m_loading_controller;
    private GameMechanicController m_mechanic_controller;
    private ModelData m_model_data;
    private SaveManager m_save_load_manager;
    private GlobalEnum.TypeCharacter m_current_character_id;
    private CharactersBalanceCalculations m_calculator_balance;
    private CharacterLevelUp m_character_level_up;
    public event Action on_modules_loaded;
    private InventoryController m_inventory_controller;
    private ControllerShop m_shop_controller;
    private AdsManager m_ads_manager;
    private TutorialController m_tutorial_controller;
    private bool is_chapter_starting = false;
    private AudioManager m_audio_manager;
    private IAPManager m_iap_manager;
    private DailyRewardsController m_daily_rewards_controller;
    private DailyQuestsController m_daily_quests_controller;
    private ObtainRewardsController m_obtain_rewards_controller;
    private DailyQuestsTracker m_daily_quests_tracker;
    private BattlePassController m_battle_pass_controller;
    private OfflineRewardController m_offline_reward_controller;
    private WheelOfSuccessController m_wheel_of_success_controller;

    [Inject]
    public void Initialize(ModelData model, SaveManager save_load_manager, CharactersBalanceCalculations balance_calculator,
        GameMechanicController mech_contr, AdsManager ads_manager, TutorialController tut_controller, DailyQuestsTracker daily_quests_tracker)
    {
        m_model_data = model;
        m_save_load_manager = save_load_manager;
        m_calculator_balance = balance_calculator;
        m_mechanic_controller = mech_contr;
        m_ads_manager = ads_manager;
        m_tutorial_controller = tut_controller;
        m_daily_quests_tracker = daily_quests_tracker;
    }

    internal IEnumerator InitializeModules(LoadingController load_controller, Action on_finish=null, bool is_reloading = false)
    {
        bool is_garbage_collect = false;
        float timer_out = 0;
        CollectGarbage(() => is_garbage_collect = true);
        while(!is_garbage_collect)
        {
            timer_out += Time.deltaTime;
            if (timer_out > 3)
                is_garbage_collect = true;
            yield return null;
        }
        m_inventory_controller = FindObjectOfType<InventoryController>();
        m_character_level_up = FindObjectOfType<CharacterLevelUp>();
        m_shop_controller = FindObjectOfType<ControllerShop>();
        m_audio_manager = FindObjectOfType<AudioManager>();
        m_iap_manager = FindObjectOfType<IAPManager>();
        m_loading_controller = load_controller;
        m_daily_rewards_controller = FindObjectOfType<DailyRewardsController>();
        m_daily_quests_controller = FindObjectOfType<DailyQuestsController>();
        m_obtain_rewards_controller = FindObjectOfType<ObtainRewardsController>();
        m_battle_pass_controller = FindObjectOfType<BattlePassController>(); 
        m_offline_reward_controller = FindObjectOfType<OfflineRewardController>();
        m_wheel_of_success_controller = FindObjectOfType<WheelOfSuccessController>();
        
        m_audio_manager.SetMuteMusic(m_model_data.DataGame.m_settings_data.music_muted, true);
        m_audio_manager.SetMuteSFX(m_model_data.DataGame.m_settings_data.sound_muted, true);

        OpenStreets();
        on_modules_loaded += m_calculator_balance.Initialize;
        on_modules_loaded +=() => m_mechanic_controller.Initialize();
        on_modules_loaded += m_character_level_up.Initialize;
        on_modules_loaded += m_inventory_controller.InitializeInventoryModule;
        on_modules_loaded += () => m_shop_controller.InitializeShopModule(m_main_panels_canvas.GetComponent<Canvas>().worldCamera,m_iap_manager);
        on_modules_loaded += () => m_iap_manager.InitIAP_Manager(m_shop_controller, m_screen_boost_pack);
        on_modules_loaded += () => m_screen_boost_pack.InitializeBoosterPack(m_inventory_controller, m_iap_manager);
        on_modules_loaded += () => m_daily_rewards_controller.InitializeDailyRewardsModule(m_main_panels_canvas.GetComponent<Canvas>().worldCamera);
        on_modules_loaded += () => m_daily_quests_controller.InitializeDailyQuestsModule(m_main_panels_canvas.GetComponent<Canvas>().worldCamera);
        on_modules_loaded += () => m_obtain_rewards_controller.InitializeObtainRewardsModule(m_main_panels_canvas.GetComponent<Canvas>().worldCamera);
        on_modules_loaded += () => m_battle_pass_controller.InitializeBattlePassModule(m_main_panels_canvas.GetComponent<Canvas>().worldCamera, m_battle_pass_button_view);
        on_modules_loaded += () => m_offline_reward_controller.InitializeOfflineRewardModule(m_main_panels_canvas.GetComponent<Canvas>().worldCamera);
        on_modules_loaded += () => m_wheel_of_success_controller.InitializeWheelOfSuccessModule(m_main_panels_canvas.GetComponent<Canvas>().worldCamera);

        if (!m_model_data.DataGame.is_tutor_start_finished)
            StartChapter(m_model_data.DataGame.current_chapter, true);
        
        on_modules_loaded?.Invoke();
        if (m_model_data.DataGame.m_current_step_tutor_UI > 0)
        {
            m_model_data.DataGame.is_tutor_shop_inventory_finished = true;
            if (!PlayerPrefs.HasKey("notification"))
            {
                NotificationManager.Instance.RegisterForNotifications();
            }
        }
        if (!is_reloading)
        {
            m_daily_quests_tracker.TrackQuestAction(GlobalEnum.DailyQuestType.enter_the_game, 1);
        }
        m_save_load_manager.SaveData();
        ConfigureCurrentCharacterBalance();
        SetViewsChapters();
        CheckEnergyIncome(DateTime.UtcNow);
        StartCoroutine(TimeInGameHandler());
        GoToChapterSector(m_model_data.DataGame.current_chapter);
        on_finish?.Invoke(); // FINISH FADE LOADING SCREEN
        
        Observable.CombineLatest(m_daily_rewards_controller.HasAvailableReward, m_daily_quests_controller.HasAvailableReward)
            .Subscribe(v => 
        {
            if (v.Any(b => b))
            {
                m_daily_activities_animator.keepAnimatorStateOnDisable = true;
                m_daily_activities_animator.SetBool("active", true);
                m_daily_activities_notification.SetActive(true);
            }
            else
            {
                m_daily_activities_animator.SetBool("active", false);
                m_daily_activities_notification.SetActive(false);
            }
        }).AddTo(this);
        
        m_battle_pass_controller.HasAvailableReward.Subscribe(v => 
        {
            if (v)
            {
                m_battle_pass_button_view.notification.SetActive(true);
            }
            else
            {
                m_battle_pass_button_view.notification.SetActive(false);
            }
        }).AddTo(this);

        if (!m_model_data.DataGame.is_tutor_shop_inventory_finished)
        {
            m_daily_activities_icon.SetActive(false);
            Observable.EveryUpdate().TakeWhile(_ => !m_model_data.DataGame.is_tutor_shop_inventory_finished).Last().Subscribe(
                _ => m_daily_activities_icon.SetActive(true)).AddTo(this);
            m_battle_pass_button_view.gameObject.SetActive(false);
            Observable.EveryUpdate().TakeWhile(_ => !m_model_data.DataGame.is_tutor_shop_inventory_finished).Last().Subscribe(
                _ => m_battle_pass_button_view.gameObject.SetActive(true)).AddTo(this);
        }

        //    Starting Sequence POP_UPS

        bool is_booster_cheking = true;
        m_screen_boost_pack.m_on_pack_goted += () => { m_gameobject_icon_offer_booster.SetActive(false); };
        IsBoosterPackActivate(() => is_booster_cheking = false);
        while (is_booster_cheking)
        {
            yield return null;
        }

        bool is_chest_luck_cheking = true;
        IsChestOfLuckActivate(() => is_chest_luck_cheking = false);
        while (is_chest_luck_cheking)
        {
            yield return null;
        }
        
        bool is_offline_reward_checking = true;
        m_offline_reward_controller.OpenIfActive(() => is_offline_reward_checking = false);
        while (is_offline_reward_checking)
        {
            yield return null;
        }

        if (IsPlayerReturningIntoGame())
        {
            if (m_model_data.DataGame.is_tutor_start_finished)
                m_pop_up_welcome_back.SetActive(true);
        }
        else ClearTemporaryData();

        while (m_pop_up_welcome_back.activeSelf)
        {
            yield return null;
        }
        m_shop_controller.on_open_free_placement += () => m_notification_go_to_shop.enabled = true;
        m_shop_controller.on_open_free_placement += () => m_notification_go_to_shop.enabled = true;
        yield return new WaitForEndOfFrame();
        CheckTutorUI();
      
    }

    internal ChapterInfo GetChapterInfo(int chapter)
    {
        if (m_model_data.DataGame.m_list_chapters_info.Count == 0)
        {
            m_save_load_manager.GenerateChaptersInfo();
        }
        ChapterInfo chapter_info = m_model_data.GetChapterInfo(chapter);
        return chapter_info;

    }

    private void CheckTutorUI()
    {
        if (m_model_data.DataGame.is_tutor_start_finished && !m_model_data.DataGame.is_tutor_shop_inventory_finished && !is_chapter_starting)
            m_tutorial_controller.StartTutorShopInventory(m_inventory_controller, m_shop_controller);
    }

    // Start is called before the first frame update
    private void Awake()
    {
    }
    void Start()
    {
    }

    

    private void SetViewsChapters()
    {
        for (int i = 0; i< m_list_chapters_views.Count; i++)
        {
            if (i + 1 <= m_model_data.DataGame.last_open_chapter)
            {
                m_list_chapters_views[i].SetViewEnable(true);
            }
            else
            {
                m_list_chapters_views[i].SetViewEnable(false);
            }
        }
    }

    private void SetButtonPlay()
    {
        
        if (m_scroll_street.scrolling_routine == null)
        {
            if (m_scroll_street.m_scroll.velocity.x > 0)
            {
                if ((m_current_chapter_scroll_set - 1) > 0)
                {
                    m_scroll_street.InterpolatePosition(m_current_chapter_scroll_set - 1, ()=>
                    {
                        ConfigureButtonPlay();
                    });
                    m_current_chapter_scroll_set -= 1;
                    m_button_play.enabled = false;
                    m_button_play.image.sprite = m_sprite_in_active_btn;
                    m_button_play.onClick.RemoveAllListeners();
                }
            }
            if (m_scroll_street.m_scroll.velocity.x < 0)
            {
                if ((m_current_chapter_scroll_set + 1) <= m_scroll_street.max_chapters)
                {
                    m_scroll_street.InterpolatePosition(m_current_chapter_scroll_set + 1, () =>
                    {

                        ConfigureButtonPlay();
                    });
                    m_current_chapter_scroll_set += 1;
                    m_button_play.enabled = false;
                    m_button_play.image.sprite = m_sprite_in_active_btn;
                    m_button_play.onClick.RemoveAllListeners();
                }
            }
        }
    }
    private int m_current_chapter_scroll_set;
    private Coroutine m_routine_check_scroll = null;
    internal void GoToChapterSector(int chapter)
    {
        m_scroll_street.SetScrollChapter(chapter);
        m_current_chapter_scroll_set = chapter;
        ConfigureButtonPlay();
        m_scroll_street.on_end_dragg -= StartCheckingScroll;
        m_scroll_street.on_end_dragg+= StartCheckingScroll;
        m_scroll_street.on_start_dragg -= StopLerp;
        m_scroll_street.on_start_dragg += StopLerp;
    }

    private void StartCheckingScroll()
    {
        if (m_routine_check_scroll != null)
        {
            StopCoroutine(m_routine_check_scroll);
            m_routine_check_scroll = StartCoroutine(CheckingScrollPos());
        }
        else m_routine_check_scroll = StartCoroutine(CheckingScrollPos());
    }

    private void StopLerp()
    {
        m_scroll_street.StopLerpingPosition();
        is_cheking_scroll_finish = false;
    }
    bool is_cheking_scroll_finish = false;
    private IEnumerator CheckingScrollPos()
    {
        while(!is_cheking_scroll_finish)
        {
            m_button_play.enabled = false;
            m_button_play.image.sprite = m_sprite_in_active_btn;
            m_button_play.onClick.RemoveAllListeners();
            if (m_scroll_street.m_scroll.velocity.magnitude < 1500)
            {
                int chapter = m_scroll_street.FindChapterOnPosScroll(m_scroll_street.m_scroll.normalizedPosition.x);
                m_scroll_street.InterpolatePosition(chapter, () =>
                {
                    m_current_chapter_scroll_set = chapter;
                    ConfigureButtonPlay();
                });
                is_cheking_scroll_finish = true;


            }
          
            yield return null;
        }
    }

    private void ConfigureButtonPlay()
    {
        if (m_current_chapter_scroll_set <= m_model_data.DataGame.last_open_chapter)
        {
            m_button_play.enabled = true;
            m_button_play.image.sprite = m_sprite_active_btn;
            m_button_play_active_container.SetActive(true);
            m_button_play_inactive_container.SetActive(false);
            m_button_play.onClick.RemoveAllListeners();
            m_button_play.onClick.AddListener(() =>
            {
                AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
                StartChapter(m_current_chapter_scroll_set);
            });
        }
        else
        {
            m_button_play.enabled = false;
            m_button_play.image.sprite = m_sprite_in_active_btn;
            m_button_play_active_container.SetActive(false);
            m_button_play_inactive_container.SetActive(true);
            m_button_complete_chapter_params.SetParameterValue("VALUE", (m_current_chapter_scroll_set-1).ToString());
            m_button_play.onClick.RemoveAllListeners();

        }
        m_text_cost_energy_for_chapter_pass.text = $"X{GetEnergyCostPassChapter(m_current_chapter_scroll_set)}";
       
        ChapterInfo chapter_info = GetChapterInfo(m_current_chapter_scroll_set);
        if(chapter_info!=null)
        {
            m_top_stage_value.SetParameterValue("VALUE", chapter_info.m_top_level.ToString());
            m_top_stage_value.SetParameterValue("MAXVALUE", chapter_info.m_max_level.ToString());
        }
    }
    private int m_max_energy_value = 30;
    private bool CheckEnergyIncome(DateTime time_now)
    {
        TimeSpan span = time_now - m_model_data.DataGame.last_time_in_game;
        if (span.TotalMinutes > 2)
        {
            IItem currency = m_model_data.GetItem<EnergyCurrency>();
            int new_value = (int)span.TotalMinutes / 2;
            int check_value = currency.Value + (int)span.TotalMinutes / 2;
            if (check_value >= m_max_energy_value)
            {
                new_value = (m_max_energy_value - currency.Value) < 0 ? 0 : m_max_energy_value - currency.Value;
            }
            currency.Value += new_value;
            m_save_load_manager.SaveData();
            return true;
        }
        else return false;
    }

    private IEnumerator TimeInGameHandler()
    {
        bool is_offer_bouncing = false;
        while (true)
        {
            DateTime time_into_the_game = DateTime.UtcNow;
            if (CheckEnergyIncome(time_into_the_game))
            {
                m_model_data.DataGame.last_time_in_game = DateTime.UtcNow;
            }
            BoostPackData booster_data = m_model_data.DataGame.m_boost_pack_data;
            if(booster_data.is_offer_executed && !booster_data.is_boost_past)
            {
                m_gameobject_icon_offer_booster.SetActive(true);
                TimeSpan offset = time_into_the_game - booster_data.date_time_starting;
                TimeSpan time_offer = new TimeSpan(2, 0, 0);
                TimeSpan timer_value = time_offer - offset;
                if (timer_value.Minutes > 1)
                {
                    string timer_booster_value = $"{timer_value.Hours}H {timer_value.Minutes}M";
                    m_text_offer_booster_icon.text = timer_booster_value;
                    if (timer_value.Minutes <= 15 && !is_offer_bouncing)
                    {
                        is_offer_bouncing = true;
                        m_gameobject_icon_offer_booster.GetComponent<Animator>().SetTrigger("bounce");
                    }
                }
                else
                {
                    booster_data.is_boost_past = true;
                }
            }
            else
            {
                m_gameobject_icon_offer_booster.SetActive(false);
            }
            yield return new WaitForSeconds(5f);
        }
    }

    internal bool IsPlayerReturningIntoGame()
    {
        if (m_model_data.DataGame.m_cleansable_data_player.current_level>1)
        {
            return true;
        }
        else
        {
            return false;
        }
    }

    internal bool IsChestOfLuckActivate(Action on_finish)
    {
        ChestOfLuckData chest_of_luck_data = m_model_data.DataGame.m_chest_of_luck_data;
        TimeSpan past_time = DateTime.UtcNow - chest_of_luck_data.date_time_first_ad_chest;
        if (DateTime.UtcNow.Day != chest_of_luck_data.date_time_first_ad_chest.Day && DateTime.UtcNow.Hour >= 24)
        {
            chest_of_luck_data.current_count_offers = 0;
            chest_of_luck_data.current_count_games_past = 0;
            m_save_load_manager.SaveData();
        }
        int currrent_count_offers_been = chest_of_luck_data.current_count_offers;
        int current_count_games_past = chest_of_luck_data.current_count_games_past;
        if (currrent_count_offers_been < 3 && current_count_games_past >= 5)
        {
            m_screen_chest_of_luck.StartLogic(on_finish);
            chest_of_luck_data.current_count_offers += 1;
            chest_of_luck_data.current_count_games_past = 0;
            m_save_load_manager.SaveData();
            return true;
        }
        else
        {
            on_finish?.Invoke();
            return false;
        }
    }

    internal bool IsBoosterPackActivate(Action on_finish)
    {
        BoostPackData booster_data = m_model_data.DataGame.m_boost_pack_data;
        TimeSpan past_time = DateTime.UtcNow - booster_data.date_time_starting;
        if(booster_data.current_count_games_past >=3 && !booster_data.is_boost_past && !booster_data.is_offer_executed)
        {
            booster_data.date_time_starting = DateTime.UtcNow;
            booster_data.is_offer_executed = true;
            m_screen_boost_pack.StartLogicBooster(on_finish);
            return true;
        }
        else
        {
            on_finish?.Invoke();
            return false;
        }
    
    }

    public void OnBtnReturn_No()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_pop_up_welcome_back.SetActive(false);
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        parametres["type"] = "no";
        parametres["all_killed_enemies"] = m_model_data.DataGame.m_cleansable_data_player.m_count_enemies_defeated_in_chapter;
        parametres["chapter"] = m_model_data.DataGame.current_chapter;
        parametres["level"] = m_model_data.DataGame.m_cleansable_data_player.current_level;
        parametres["character_level"] = m_model_data.GetCharacter(GlobalEnum.TypeCharacter.character_main).m_level_character;
        AnalyticManager.Instance.CustomEvent("welcome_back", parametres, AnalyticsType.All);
        ClearTemporaryData();
    }
    public void OnBtnReturn_Yes()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        StartChapter(m_model_data.DataGame.current_chapter,true);
        CloseAllWindowsMainMenu();
        m_pop_up_welcome_back.SetActive(false);
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        parametres["type"] = "yes";
        parametres["all_killed_enemies"] = m_model_data.DataGame.m_cleansable_data_player.m_count_enemies_defeated_in_chapter;
        parametres["chapter"] = m_model_data.DataGame.current_chapter;
        parametres["level"] = m_model_data.DataGame.m_cleansable_data_player.current_level;
        parametres["character_level"] = m_model_data.GetCharacter(GlobalEnum.TypeCharacter.character_main).m_level_character;
        AnalyticManager.Instance.CustomEvent("welcome_back", parametres, AnalyticsType.All);
    }

    public void ClearTemporaryData()
    {
        m_model_data.DataGame.m_cleansable_data_player.m_temporary_bit_coin_reward = 0;
        m_model_data.DataGame.m_cleansable_data_player.m_temporary_items_reward.Clear();
        m_model_data.DataGame.m_cleansable_data_player.m_temporary_scrolls_reward.Clear();
        m_model_data.DataGame.m_cleansable_data_player.m_temporary_xp_reward = 0;
        m_model_data.DataGame.m_cleansable_data_player.m_temporary_xp_reputation = 0;
        m_model_data.DataGame.m_cleansable_data_player.current_level = 1;
        m_model_data.DataGame.m_cleansable_data_player.m_list_active_abilities.Clear();
        m_model_data.DataGame.m_cleansable_data_player.count_success_rewiwes = 0;
        m_model_data.DataGame.m_cleansable_data_player.last_hp_player = 0;
        m_model_data.DataGame.m_cleansable_data_player.m_count_enemies_defeated_in_chapter = 0;
        m_model_data.GetItem<TemporaryLevelCharacter>().Value = 1;
        m_model_data.GetItem<TemporaryBitCoins>().Value = 0;
        m_save_load_manager.SaveData();
    }

    public void StartChapter(int number_chapter,bool without_check_cost_energy = false)
    {
        
        is_chapter_starting = true;
        bool decision_pass = false;
        if (without_check_cost_energy)
            decision_pass = true;
        else
        {
            decision_pass = ChechCostAndPayEnergy(number_chapter);
        }
        if (decision_pass)
        {
            SetFadeLevelLoading(true);
            m_daily_quests_tracker.TrackQuestAction(GlobalEnum.DailyQuestType.enter_to_chapter,1);
            StartCoroutine(OpenChapter(m_chapters_config, number_chapter));
        }
        else OnSetEnergyPopUp(true);
        
    }

    private bool ChechCostAndPayEnergy(int number_chapter, bool is_just_check = false)
    {
        var energy_currency = m_model_data.GetItem<EnergyCurrency>();
        if(m_chapters_config.m_chapters.Count >= number_chapter)
        {
            if (energy_currency.Value >= m_chapters_config.m_chapters[number_chapter - 1].cost_energy_for_entrance)
            {
                if (!is_just_check)
                {
                    energy_currency.Value -= m_chapters_config.m_chapters[number_chapter - 1].cost_energy_for_entrance;
                    m_daily_quests_tracker.TrackQuestAction(GlobalEnum.DailyQuestType.spend_energy, m_chapters_config.m_chapters[number_chapter - 1].cost_energy_for_entrance);
                    m_save_load_manager.SaveData();
                }
                return true;
            }
            else return false;
        }
        else return false;
    }

    private int GetEnergyCostPassChapter(int number_chapter)
    {
        return m_chapters_config.m_chapters[number_chapter - 1].cost_energy_for_entrance;
    }

    // Update is called once per frame
    void Update()
    {
    }

    public void OpenInventory()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_main_panels_canvas.SetEnableAllView(true);
        m_main_panels_canvas.SetEnableTextsButtonsDownArea(false);
        m_inventory_controller.SetShowInventoryModule(true);
        m_streets_canvas.gameObject.SetActive(false);
        m_shop_controller.m_list_canvases_shop.ForEach(x => x.gameObject.SetActive(false));
        m_fade_loading_gameScene_canvas.gameObject.SetActive(false);
        GameMechanicController.CurrentDataLevel cur_level_data = m_mechanic_controller.GetDataLevel();
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        parametres["screen_type"] = "inventory";
        AnalyticManager.Instance.CustomEvent("screen_open", parametres, AnalyticsType.All);
    }

    public void OpenStreets()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        if (!m_streets_canvas.gameObject.activeSelf)
        GoToChapterSector(m_model_data.DataGame.current_chapter);
        m_main_panels_canvas.SetEnableAllView(true);
        m_main_panels_canvas.SetEnableTextsButtonsDownArea(true);
        m_inventory_controller.SetShowInventoryModule(false);
        m_streets_canvas.gameObject.SetActive(true);
        m_shop_controller.m_list_canvases_shop.ForEach(x => x.gameObject.SetActive(false));
        m_fade_loading_gameScene_canvas.gameObject.SetActive(false);
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        parametres["screen_type"] = "main";
        AnalyticManager.Instance.CustomEvent("screen_open", parametres, AnalyticsType.All);
    }

    public void OpenShop()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_shop_controller.m_checkWalletAction?.Invoke();
        m_main_panels_canvas.SetEnableAllView(true);
        m_main_panels_canvas.SetEnableTextsButtonsDownArea(false);
        m_inventory_controller.SetShowInventoryModule(false);
        m_streets_canvas.gameObject.SetActive(false);
        m_shop_controller.ChestsSector();
        m_shop_controller.m_list_canvases_shop.ForEach(x => x.gameObject.SetActive(true));
        if (m_model_data.DataGame.is_tutor_shop_inventory_finished)
            m_shop_controller.NewBiePackSector();
        else m_shop_controller.ChestsSector();
        m_fade_loading_gameScene_canvas.gameObject.SetActive(false);
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        parametres["screen_type"] = "shop";
        AnalyticManager.Instance.CustomEvent("screen_open", parametres, AnalyticsType.All);
    }

    public void OnSetEnergyPopUp(bool value)
    {
        if (value)
        {
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["screen_type"] = "energy";
            AnalyticManager.Instance.CustomEvent("screen_open", parametres, AnalyticsType.All);
            AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        }
        m_pop_up_energy.SetActive(value);
    }

    public void OpenShopBitCoinsSector()
    {
        OpenShop();
        m_shop_controller.BitCoinsSector();
    }
    public void OpenShopHardCurrencySector()
    {
        OpenShop();
        m_shop_controller.HardCurrencySector();
    }
    public void OpenShopChestsSector()
    {
        OpenShop();
        m_shop_controller.ChestsSector();
    }
    

    public void OpenDailyRewards()
    {
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        parametres["screen_type"] = "daily_reward";
        AnalyticManager.Instance.CustomEvent("screen_open", parametres, AnalyticsType.All);
        m_daily_rewards_controller.OpenPopup();
    }
    
    public void OpenDailyQuests()
    {
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        parametres["screen_type"] = "daily_quest";
        AnalyticManager.Instance.CustomEvent("screen_open", parametres, AnalyticsType.All);
        m_daily_quests_controller.OpenPopup();
    }
    
    public void OpenBattlePass()
    {
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        parametres["screen_type"] = "battle_pass";
        AnalyticManager.Instance.CustomEvent("screen_open", parametres, AnalyticsType.All);
        m_battle_pass_controller.OpenPopup();
    }

    public void OpenWheelOfSuccess()
    {
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        parametres["screen_type"] = "wheel_of_success";
        AnalyticManager.Instance.CustomEvent("screen_open", parametres, AnalyticsType.All);
        m_wheel_of_success_controller.OpenPopup();
    }

    public void ShowMainButtons(bool value)
    {
        m_main_panels_canvas.SetEnableDownArea(value);
    }

    public void CloseAllWindowsMainMenu()
    {
        m_streets_canvas.gameObject.SetActive(false);
        m_inventory_controller.SetShowInventoryModule(false);
        //m_shop_canvas.gameObject.SetActive(false);
        m_main_panels_canvas.SetEnableAllView(false);
    }

    private void ConfigureCurrentCharacterBalance()
    {
        m_current_character_id = GlobalEnum.TypeCharacter.character_main;
        Character m_current_character = m_model_data.GetCharacter(m_current_character_id);
        m_calculator_balance.SetCurrentCharacterForCalculations(m_current_character);
        m_calculator_balance.CalculatePlayerModel();
    }
    public void SetFadeLevelLoading(bool value, bool is_with_alpha = false, Action on_finish = null)
    {
        m_fade_loading_gameScene_canvas.gameObject.SetActive(value);
        if (value)
            StartCoroutine(FadeAlphaScreen(value, is_with_alpha,on_finish));

    }

    private IEnumerator FadeAlphaScreen(bool value, bool is_with_alpha = false, Action on_finish = null)
    {
        if(is_with_alpha)
        {
            float fraction = 0;
            float timer = 0;
            while (fraction < 1)
            {
                timer += Time.deltaTime;
                fraction = Mathf.Clamp01(timer / 0.2f);
                SetFadeAlpha(fraction);
                yield return null;
            }
            yield return null;
        }
        yield return null;
        if (value)
        {
            CollectGarbage();
        }
        on_finish?.Invoke();
    }

    private void CollectGarbage(Action on_finish = null)
    {
        var tmp = new System.Object[1024];
        // make allocations in smaller blocks to avoid them to be treated in a special way, which is designed for large blocks
        for (int i = 0; i < 1024; i++)
            tmp[i] = new byte[1024];

        // release reference
        tmp = null;
        System.GC.Collect();
        Resources.UnloadUnusedAssets();
        on_finish?.Invoke();
    }

    public void SetFadeAlpha(float value_alpha)
    {
        Color color_fade = m_fade_loading_gameScene_canvas.m_fade_image.color;
        color_fade.a = value_alpha;
        m_fade_loading_gameScene_canvas.m_fade_image.color = color_fade;
    }

    public bool IsFadeEnable
    {
        get => m_fade_loading_gameScene_canvas.gameObject.activeSelf;
    }
    private IEnumerator OpenChapter(ChaptersConfig conf, int number_chapter)
    {
        while(!m_mechanic_controller.Is_MechanicControllerInit)
        {
            yield return null;
        }
        AudioManager.Instance.PlayMusic(GlobalEnum.AudioClips.music_gameplay, true, 0.88f);
        CloseAllWindowsMainMenu();
        m_model_data.DataGame.current_chapter = number_chapter;
        m_save_load_manager.SaveData();
        StartCoroutine(m_loading_controller.UnloadGameScene(GlobalEnum.Scenes.ShopScene.ToString()));
        StartCoroutine(m_loading_controller.UnloadGameScene(GlobalEnum.Scenes.DailyActivitiesScene.ToString()));
        StaticResourceHanlder.Instance.UnloadResourcesMainMenu();
        yield return new WaitForSeconds(1.7f);
        
        m_mechanic_controller.InstantiateLevelsChapter(conf, number_chapter);
        yield return null;
    }
    private float current_fixed_time;
    public void OnBtnPause()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_pop_up_pause.OpenPauseMenu();
        current_fixed_time = Time.fixedDeltaTime;
        Time.fixedDeltaTime = 0;
        GlobalHelper.Instance.SetScaleDeltaTime = 0;
    }
    public void OnBtnReturnMainMenuYes()
    {
        GlobalHelper.Instance.SetScaleDeltaTime = 1;
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        Time.fixedDeltaTime = current_fixed_time;
        GameMechanicController.CurrentDataLevel cur_level_data = m_mechanic_controller.GetDataLevel();
        AudioManager.Instance.PlayMusic(GlobalEnum.AudioClips.music_menu, true, 0.3f);
        AudioManager.Instance.SetPlayerRun(true);
        m_model_data.DataGame.m_cleansable_data_player.m_count_enemies_defeated_in_chapter += cur_level_data.m_count_enemies_defeated_last_level;
        m_save_load_manager.SaveData();
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        parametres["type"] = "exit";
        parametres["all_killed_enemies"] = m_model_data.DataGame.m_cleansable_data_player.m_count_enemies_defeated_in_chapter;
        parametres["last_level_count_enemies"] = cur_level_data.m_count_enemies_last_level;
        parametres["last_level_killed_enemies"] = cur_level_data.m_count_enemies_defeated_last_level;
        parametres["chapter"] = cur_level_data.m_current_chapter;
        parametres["level"] = cur_level_data.m_current_level;
        parametres["character_level"] = cur_level_data.m_current_level_player;
        AnalyticManager.Instance.CustomEvent("game_over", parametres, AnalyticsType.All);

        m_model_data.DataGame.m_cleansable_data_player.current_level = 1;
        m_model_data.DataGame.is_tutor_start_finished = true;
        ClearTemporaryData();
        m_save_load_manager.SaveData();
        m_loading_controller.StartReloadScenes();
    }
    public void OnBtnReturnMainMenuNo()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        GlobalHelper.Instance.SetScaleDeltaTime = 1;
        Time.fixedDeltaTime = current_fixed_time;
        m_pop_up_pause.CloseMenuPause();
    }

    public void OnBtnLootClose()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        AudioManager.Instance.PlayMusic(GlobalEnum.AudioClips.music_menu, true, 0.3f);
        AudioManager.Instance.SetPlayerRun(true);
        m_loading_controller.StartReloadScenes();
    }

    public void OnBtnADEnergy()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_ads_manager.ShowAdWithRewardCallback(RewardEnergy, "reward_video");
    }
    private void RewardEnergy(AdsManager.AdShowResult showResult)
    {
        switch (showResult)
        {
            case AdsManager.AdShowResult.Failed:
                Dictionary<string, object> parametres = new Dictionary<string, object>();
                parametres["placement"] = "energy";
                parametres["status"] = "failed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "energy");
                break;
            case AdsManager.AdShowResult.Skipped:
                Dictionary<string, object> parametres_1 = new Dictionary<string, object>();
                parametres_1["placement"] = "energy";
                parametres_1["status"] = "canceled";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_1, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "energy");
                break;
            case AdsManager.AdShowResult.Finished:
                Dictionary<string, object> parametres_2 = new Dictionary<string, object>();
                parametres_2["placement"] = "energy";
                parametres_2["status"] = "viewed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_2, AnalyticsType.All);
                var energy = m_model_data.GetItem<EnergyCurrency>();
                energy.Value += 5;
                m_daily_quests_tracker.TrackQuestAction(GlobalEnum.DailyQuestType.add_enery, 1);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.RewardReceived, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "energy");
                m_save_load_manager.SaveData();
                OnSetEnergyPopUp(false);
                break;
        }
    }
    public void OnBtnHardEnergy()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        var hard_currency = m_model_data.GetItem<HardCurrency>();
        if (hard_currency.Value >= 100)
        {
            hard_currency.Value -= 100;
            if (hard_currency.Value < 0)
                hard_currency.Value = 0;
            var energy = m_model_data.GetItem<EnergyCurrency>();
            energy.Value += 30;
            m_save_load_manager.SaveData();
            m_daily_quests_tracker.TrackQuestAction(GlobalEnum.DailyQuestType.add_enery,1);
            
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["purchase_type"] = "energy";
            AnalyticManager.Instance.CustomEvent("spend_gems", parametres, AnalyticsType.All);
        }
        else
        {
            OnSetEnergyPopUp(false);
            OpenShop();
            m_shop_controller.HardCurrencySector();
        }
    }

    public void OnSetSettingsPopUp(bool value)
    {
        if(value)
        {
            AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["screen_type"] = "options";
            AnalyticManager.Instance.CustomEvent("screen_open", parametres, AnalyticsType.All);
#if UNITY_ANDROID
            m_settings_restore_purchase.SetActive(false);
#endif
        }
        m_settings_pop_up.SetActive(value);
        UpdateMuteButtons();
    }

    private void UpdateMuteButtons()
    {
        if (m_audio_manager._isMuted)
        {
            m_btn_mute_music.image.sprite = m_pressed_btn_mute;
            m_text_btn_mute_music.SetTerm("settings_button_text_off");
        }
        else
        {
            m_btn_mute_music.image.sprite = m_un_pressed_btn_mute;
            m_text_btn_mute_music.SetTerm("settings_button_text_on");
        }
            
        if (m_audio_manager._isMuted_sfx)
        {
            m_btn_mute_sfx.image.sprite = m_pressed_btn_mute;
            m_text_btn_mute_sfx.SetTerm("settings_button_text_off");
        }
        else
        {
            m_btn_mute_sfx.image.sprite = m_un_pressed_btn_mute;
            m_text_btn_mute_sfx.SetTerm("settings_button_text_on");
        }

        if (m_audio_manager._isMuted && m_audio_manager._isMuted_sfx)
        {
            m_btn_mute_music_pause_menu.sprite = m_pressed_btn_mute_pause_pop_up;
        }
        else
        {
            m_btn_mute_music_pause_menu.sprite = m_un_pressed_pause_pop_up;
        }
    }

    public void OnBtnDailyActivities()
    {
        if (m_daily_rewards_controller.HasAvailableReward.Value)
        {
            OpenDailyRewards();
        }
        else
        {
            OpenDailyQuests();
        }
    }
    
    public void OnBtnBattlePass()
    {
        OpenBattlePass();
    }
    
    public void OnBtnWheelOfSuccess()
    {
        OpenWheelOfSuccess();
    }

    public void OnMuteMusic()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        if (!m_audio_manager._isMuted)
        {
            m_audio_manager.SetMuteMusic(true);
            m_model_data.DataGame.m_settings_data.music_muted = true;
            m_save_load_manager.SaveData();
            UpdateMuteButtons();
        }
        else
        {
            m_audio_manager.SetMuteMusic(false);
            m_model_data.DataGame.m_settings_data.music_muted = false;
            m_save_load_manager.SaveData();
            UpdateMuteButtons();
        }
    }

    public void OnMuteSfx()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        if (!m_audio_manager._isMuted_sfx)
        {
            m_audio_manager.SetMuteSFX(true);
            m_model_data.DataGame.m_settings_data.sound_muted = true;
            m_save_load_manager.SaveData();
            UpdateMuteButtons();
        }
        else
        {
            m_audio_manager.SetMuteSFX(false);
            m_model_data.DataGame.m_settings_data.sound_muted = false;
            m_save_load_manager.SaveData();
            UpdateMuteButtons();
        }
    }

    public void OnMuteAll()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        if (!m_audio_manager._isMuted_sfx && !m_audio_manager._isMuted)
        {
            m_audio_manager.SetMuteSFX(true);
            m_audio_manager.SetMuteMusic(true);
            m_model_data.DataGame.m_settings_data.music_muted = true;
            m_model_data.DataGame.m_settings_data.sound_muted = true;
            m_save_load_manager.SaveData();
            UpdateMuteButtons();
        }
        else
        {
            m_audio_manager.SetMuteSFX(false);
            m_audio_manager.SetMuteMusic(false);
            m_model_data.DataGame.m_settings_data.music_muted = false;
            m_model_data.DataGame.m_settings_data.sound_muted = false;
            m_save_load_manager.SaveData();
            UpdateMuteButtons();
        }
    }

    public void OnLinkPrivacyPolicy()
    {
        Application.OpenURL("https://revolver.by/privacy/");
    }
    public void OnLinkTerm()
    {
        Application.OpenURL("https://revolver.by/terms/");
    }

    public void OnRestoreTransactionsIOS()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_iap_manager.RestorePurchases();
    }

    public GameObject m_popUp_music_by;
    public void OpenPopUpMusicBy(bool value)
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_popUp_music_by.SetActive(value);
    }
    public void OnLinkMusicBy_1()
    {
        Application.OpenURL("https://soundcloud.com/ghostrifter-official");
    }
    public void OnLinkMusicBy_2()
    {
        Application.OpenURL("https://www.free-stock-music.com");
    }
    public void OnLinkMusicBy_3()
    {
        Application.OpenURL("https://creativecommons.org/licenses/by-sa/3.0/deed.en_US");
    }
}
