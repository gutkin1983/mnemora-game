using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using TMPro;
using UnityEngine.UI;
using Lean.Touch;
using UnityEngine.EventSystems;
using System.Linq;
using Model;
using Zenject;
using System;
using GameCore.Scripts;
using GameCore.Scripts.Configs.Balance;
using GameCore.Scripts.Configs.Chapters;
using GameCore.Scripts.Enemies;
using GameCore.Scripts.Map;
//using UnityEngine.AI;
using Unity.AI.Navigation;
using GameCore.Scripts.Rewards;
using GameCore.Scripts.Tools;

public class GameMechanicController : MonoBehaviour
{
    [Header("BUILD SETTINGS")]
    [SerializeField] bool is_debug_on = true;
    [SerializeField] internal bool is_ads_on = true;
    [SerializeField] private bool is_dev_arena;
    [SerializeField] private bool is_dev_no_loot;
    [Header("TUTORIAL")]
    public int m_level_finish_tutor_start = 3;
    [Header("Controllers")]
    [SerializeField] internal MainMenuView m_main_menu_controller;
    [Header("Configs")]
    [SerializeField] internal ResourceDropItems m_resource_all_drops;
    [SerializeField] DropItemChancesConfig m_items_drop_chances;
    [SerializeField] DropScrollChancesConfig m_scrolls_drop_chances;
    [SerializeField] internal ChaptersConfig m_all_chapters_config;

    [Header("Prefabs")]
    [SerializeField] DropItemFromEnemy m_coin_drop_prefab;
    [SerializeField] PlayerObject m_prefab_player;
    [SerializeField] VoxelExplosion m_my_prefab_voxel_explosion;
    [SerializeField] VoxelExplosion m_my_prefab_voxel_explosion_take_damage;
    [SerializeField] GameObject m_prefab_shine_droping;
    [SerializeField] AudioSource m_prefab_audiosource_enemy;
    [SerializeField] Transform m_camera;
    [SerializeField] Joystick m_joystick;
    [SerializeField] Camera m_main_camera;
    [SerializeField] Camera m_UI_camera;
    [SerializeField] CameraShake3d m_camera_shake;
    [SerializeField] GameObject m_critical_death_effect;

    [Header("UI_Links")]
    [SerializeField] GameObject m_pop_up_rewiwe;
    [SerializeField] Image m_image_timer_filling_revive;
    [SerializeField] TextMeshProUGUI m_text_counter_timer_revive;
    [SerializeField] GameOverResult m_pop_up_gameover;
    [SerializeField] BitCoinViewPanel m_bitcoin_panel;
    [SerializeField] Canvas m_canvas_game;
    [SerializeField] HUD_CanvasView m_canvas_hud_view;
    [SerializeField] FlyingHUD m_flying_hud_taking_damage;
    [SerializeField] private Button m_button_next_level;

    [Header("AI")]
    [SerializeField] NavMeshSurface m_nav_mesh_sruface_ground;
    [SerializeField] NavMeshSurface m_nav_mesh_sruface_flying;
    [SerializeField] private float m_min_retarget_distance = 0.1f;

    [Header("CAMERA")]
    public float m_offset_vertical = 50;
    public float m_border_limitation_up;
    public float m_border_limitation_down;

    public event Action on_chapter_finish;
    public event Action on_player_died;
    internal List<Enemy> m_list_enemies = new List<Enemy>();
    internal List<Enemy> m_list_barrels = new List<Enemy>();
    private List<NpcObject> m_list_npc_friend = new List<NpcObject>();
    private List<EnemyObject> m_list_enemies_objects = new List<EnemyObject>();
    private Enemy m_enemy_on_target;
    internal ChaptersConfig.Chapter chapter_conf;
    private List<LevelMap> m_list_current_levels;
    private int m_current_level;
    private int currently_opened_chapter = 1;
    internal LevelMap m_current_level_map;
    private LevelMap m_next_level_map;
    private LevelMap m_previously_level_map;
    internal MainCharacter m_player;
    private PlayerObject m_player_object;
    private Coroutine UpdateRoutine=null;
    private Vector3 m_start_pos_camera;
    private bool is_going_toNextLevel;
    private bool is_player_die;
    private bool is_Level_ready;
    private ModelData m_model_data;
    private SaveManager m_save_load_manager;
    private List<DropItemFromEnemy> m_list_coins_drop_enemy = new List<DropItemFromEnemy>();
    private List<DropItemFromEnemy> m_list_items_drop_enemy = new List<DropItemFromEnemy>();
    private CharactersBalanceCalculations m_calculator_parametres;
    private bool is_this_init;
    private bool is_player_return_to_game;
    private CleansableData m_cleansable_data_player;
    internal RouleteAbilitites m_roulet_controller;
    private TempLevelCharPanel m_tempLevelCharPanel;
    private bool is_shadow_on = true;
    internal Color m_color_rim_effect_on_enemies;
    internal float time_shaking_enemy;
    internal float intensitive_shaking;
    private int m_count_enemies_last_level = 0;
    private int m_count_enemies_defeated_last_level = 0;
    private AdsManager m_ads_manager;
    internal MainCharacterSettings m_current_settings;
    private float time_in_chapter;
    private float timer_place_hud;
    private float timer_saving_hp_player;
    private DailyQuestsTracker m_daily_quests_tracker;
    private SkillsBalanceValuesConfig m_skills_balance;
    #region Modules
    internal InventoryController m_inventory_controller;
    #endregion

    public class CurrentDataLevel
    {
        internal int m_current_level = 1;
        internal int m_current_chapter = 1;
        internal int m_current_level_player = 1;
        internal int m_count_enemies_last_level = 0;
        internal int m_count_enemies_defeated_last_level = 0;
    }

    public CurrentDataLevel GetDataLevel()
    {
        CurrentDataLevel m_current_data_level = new CurrentDataLevel
        {
            m_current_chapter = m_model_data.DataGame.current_chapter,
            m_current_level = m_cleansable_data_player.current_level,
            m_current_level_player = m_calculator_parametres.m_model_player_data.m_level_player,
            m_count_enemies_defeated_last_level = m_count_enemies_defeated_last_level,
            m_count_enemies_last_level = m_count_enemies_last_level
        };
        return m_current_data_level;
    }

    [Inject]
    public void Initialize(ModelData model, SaveManager save_load_manager, CharactersBalanceCalculations _calculator,
        RouleteAbilitites roulet_controller, TempLevelCharPanel tempLevelCharPanel, AdsManager ads_manager, DailyQuestsTracker daily_quests_tracker, SkillsBalanceValuesConfig skillsBalance)
    {
        m_model_data = model;
        m_save_load_manager = save_load_manager;
        m_calculator_parametres = _calculator;
        m_cleansable_data_player = m_model_data.DataGame.m_cleansable_data_player;
        m_roulet_controller = roulet_controller;
        m_tempLevelCharPanel = tempLevelCharPanel;
        m_ads_manager = ads_manager;
        m_daily_quests_tracker = daily_quests_tracker;
        m_skills_balance = skillsBalance;
    }
    public void Initialize()
    {
        m_inventory_controller = FindObjectOfType<InventoryController>();
        m_list_current_levels = new List<LevelMap>();
        ReturningIntoGameHandler();
        LayersCollisionHandler();
        m_speed_debug.value = 20;
        Is_MechanicControllerInit = true;
        SetStencilIds();
        
        m_button_next_level.onClick.AddListener(() => StartCoroutine(GoToNextLevel()));
    }

    private void ReturningIntoGameHandler()
    {
        if (m_main_menu_controller.IsPlayerReturningIntoGame())
        {
            m_current_level = m_cleansable_data_player.current_level - 1;
            if (m_current_level < 1)
                m_current_level = 1;
            is_player_return_to_game = true;
        }
        else
        {
            m_current_level = 1;
            is_player_return_to_game = false;
        }
    }

    private bool is_roulet_start = false;
    internal IEnumerator ChoseActiveAbilities()
    {
        while (is_roulet_start)
        {
            yield return null;
        }
        is_roulet_start = true;
        
        yield return new WaitForSeconds(0.1f);
        if (IsLevelInitAndReady)
        {
            m_roulet_controller.on_exit_roulet -= () => is_roulet_start = false;
            m_roulet_controller.on_exit_roulet += () => is_roulet_start = false;
            m_roulet_controller.StartRouletLogic(() => { m_tempLevelCharPanel.Is_Level_Counter_Active = false; });
        }
         
        else
        {
            is_roulet_start = false;
            m_tempLevelCharPanel.Is_Level_Counter_Active = false;
        }
    }

    public bool Is_MechanicControllerInit
    {
        get => is_this_init;
        set
        {
            is_this_init = value;
        }
    }

    public bool IsLevelInitAndReady
    {
        get => is_Level_ready;
        set
        {
            is_Level_ready = value;
            if (value)
            {
                if (!is_player_return_to_game && m_current_level == 1)
                {
                    if (m_model_data.DataGame.is_tutor_start_finished)
                    {
                        HealMatrix[] matrixs = FindObjectsOfType<HealMatrix>();
                        for (int i = 0; i < matrixs.Length; i++)
                        {
                            if (matrixs[i].m_type_matrix == type_matrix.random_skill)
                            {
                                HealMatrix matrix_heal_screen = matrixs[i];
                                matrix_heal_screen.StartLogic(() => StartCoroutine(ChoseActiveAbilities()));
                            }
                        }
                    }
                    else
                    {
                        StartCoroutine(ChoseActiveAbilities());
                    }
                }
                
                CheckResultLevelFinishing();
                is_player_return_to_game = false;
            }
        }
    }
    // Start is called before the first frame update

    public bool Is_Player_dies
    {
        get => is_player_die;
        set
        {
            on_player_died?.Invoke();
            is_player_die = value;
        }
    }

    public int SetTemporaryBitCoins
    {
        get => m_cleansable_data_player.m_temporary_bit_coin_reward;
        set
        {
            if(m_bitcoin_panel && m_bitcoin_panel.isActiveAndEnabled)
            m_bitcoin_panel.AnimatedCounterTemporaryBitCoins(value);
            m_cleansable_data_player.m_temporary_bit_coin_reward = value;
            m_save_load_manager.SaveData();
        }
    }

    private void Awake()
    {

    }

    private void LayersCollisionHandler()
    {
        Physics.IgnoreLayerCollision((int)GlobalEnum.LayersCollsion.ignore_dinamyc_collision, (int)GlobalEnum.LayersCollsion.Enemies); // ignore player
        Physics.IgnoreLayerCollision((int)GlobalEnum.LayersCollsion.ignore_dinamyc_collision, (int)GlobalEnum.LayersCollsion.Player); // ignore enimies
        Physics.IgnoreLayerCollision((int)GlobalEnum.LayersCollsion.ignore_dinamyc_collision, (int)GlobalEnum.LayersCollsion.ignore_dinamyc_collision); // ignore self
    }

    IEnumerator Start()
    {
        if(m_camera!=null)
        m_start_pos_camera = m_camera.transform.position;
        yield return null;
    }

    internal IEnumerator UpdateCoroutine()
    {
        while (true)
        {
            //TargetingOnEnemy();
            yield return null;
        }
    }
    float timer_debug = 0;
    bool debug_is_debug_init = false;
    void Update()
    {
        time_in_chapter += Time.deltaTime;
        timer_place_hud += Time.deltaTime;
        timer_saving_hp_player += Time.deltaTime;
        if (is_debug_on)
        {
            if(!debug_is_debug_init && m_skills_dropdown!=null)
            {
                string[] names = Enum.GetNames(typeof(GlobalEnum.ActiveAbilities));
                List<string> names_list = new List<string>(names);
                m_skills_dropdown.ClearOptions();
                m_skills_dropdown.AddOptions(names_list);
                debug_is_debug_init = true;
            }
            timer_debug += Time.deltaTime;
            if (timer_debug > 2) timer_debug = 2;
            if((Input.touchCount > 3 || Input.GetKeyDown(KeyCode.Space)) && timer_debug > 1)
            {
                if (m_debug_window.activeSelf)
                    m_debug_window.SetActive(false);
                else m_debug_window.SetActive(true);
                timer_debug = 0;
            }
        }
#if UNITY_EDITOR
        QualitySettings.vSyncCount = 2;
        Application.targetFrameRate = 50;
#endif
    }
    private void LateUpdate()
    {
       
    }
    private void FixedUpdate()
    {
        if (m_player?.IsPlayerReady == true)
            CameraControl();
    }
    private void Init()
    {
      
    }

    #region _____________________________________________________________________________________________________MAP_CONFIGURATION
    
    private Level2DEnvironment m_current_chapter_2d_environment;
    internal void InstantiateLevelsChapter(ChaptersConfig chapters_conf, int number_of_chapter)
    {
        ReturningIntoGameHandler();
        currently_opened_chapter = number_of_chapter;
        InstancePullObjectsCoins();
        InstancePullFlyingHud();
        Vector3 position_level = new Vector3(0, 0, 0);
        Vector3 offset_position_level = new Vector3(50, 0, 0);
        m_all_chapters_config = chapters_conf;
        chapter_conf = chapters_conf.m_chapters[number_of_chapter-1];

        int random_value_1 = UnityEngine.Random.Range(0, chapter_conf.m_list_2D_chanks.Count);
        var prefab_2d = Resources.Load<Level2DEnvironment>($"{chapter_conf.m_list_2D_chanks[random_value_1].ToString()}");
        m_current_chapter_2d_environment = Instantiate(prefab_2d);
        
        for (int i = 0; i < chapter_conf.m_chapter_config.m_chapter_levels.Count; i++)
        {
            LevelMap map = Instantiate(chapter_conf.m_level_map_short, position_level+ offset_position_level*i, Quaternion.identity);
            map.m_my_2D_environment = m_current_chapter_2d_environment;
            ConfigureMapVisual(map, chapter_conf.m_chapter_config.m_chapter_levels[i].chanks);
            m_list_current_levels.Add(map);
        }
        
        m_nav_mesh_sruface_ground.BuildNavMesh();
        StartCoroutine(ConfigureCurrentLevel());
    }

    private void ConfigureMapVisual(LevelMap map, List<Chank_Obstucles_n_Resps> level_chanks)
    {
        Chank_Obstucles_n_Resps chank = gameObject.AddComponent<Chank_Obstucles_n_Resps>();

        Chank_Obstucles_n_Resps selected_chank;
        if (!m_model_data.DataGame.is_tutor_start_finished && level_chanks.Any(x => x.is_chank_for_tutor))
            selected_chank = level_chanks.Where(x => x.is_chank_for_tutor).Random();
        else
            selected_chank = level_chanks.Where(x => !x.is_chank_for_tutor).Random();

        chank = Instantiate(selected_chank, map.m_parent_3D_chank);

        map.m_my_3D_environment = chank;
    }

    private IEnumerator ConfigureCurrentLevel()
    {
        m_bitcoin_panel.AnimatedCounterTemporaryBitCoins(m_cleansable_data_player.m_temporary_bit_coin_reward);
        yield return new WaitForEndOfFrame();
        if (m_player!=null)
        {
            m_player.is_movement_stop = false;
            m_player.Is_player_Updating = false;
        }

        if (m_current_level<= m_list_current_levels.Count)
        {
            if (m_current_level >= 2)
            {
                m_previously_level_map = m_list_current_levels[m_current_level - 2];
                SwitchLevelVisual(m_previously_level_map, false);
            }
            m_current_level_map = m_list_current_levels[m_current_level - 1];
        }
        m_current_chapter_2d_environment.transform.SetParent(m_current_level_map.m_parent_2D_chank.transform);
        m_current_chapter_2d_environment.transform.localPosition = Vector3.zero;
        SwitchLevelVisual(m_current_level_map, true);
        if(m_previously_level_map!=null)
        Destroy(m_previously_level_map.gameObject);
        DisableNotCurrentLevels();
        ReplaceMainCamera();
        m_current_level_map.m_finish_level_point.OnTriggerExitLevel -= ()=> StartCoroutine(GoToNextLevel());
        m_current_level_map.m_finish_level_point.OnTriggerExitLevel += () => StartCoroutine(GoToNextLevel());
        m_current_level_map.on_fnish_init_level+= ()=> StartCoroutine(CheckAndResp());
        
        if(m_current_level < m_list_current_levels.Count)
        m_current_level_map.InitLevel(is_shadow_on, is_shadow_without_npc, m_current_level, m_list_current_levels[m_current_level]);
        else if(m_current_level == m_list_current_levels.Count)
        {
            m_current_level_map.InitLevel(is_shadow_on, is_shadow_without_npc, m_current_level, null);
        }
        if(m_current_level_map.m_my_3D_environment.is_chank_short)
            m_current_settings.ChangeOffsetCameraUP(m_current_level_map.m_my_3D_environment.offset_z_for_short_chank, true);
        else m_current_settings.ChangeOffsetCameraUP(0, false);
        
        m_button_next_level.gameObject.SetActive(false);
        
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        parametres["chapter"] = currently_opened_chapter;
        parametres["level"] = m_current_level;
        parametres["chank"] = m_current_level_map.m_my_3D_environment.name;
        parametres["sec_in_chapter"] = (int)time_in_chapter;
        AnalyticManager.Instance.CustomEvent("level_start", parametres, AnalyticsType.All);
        GameAnalyticsSDK.GameAnalytics.NewProgressionEvent(GameAnalyticsSDK.GAProgressionStatus.Start, $"Chapter_{currently_opened_chapter}", $"Level_{ m_current_level }");

    }

    private IEnumerator FinishChapter()
    { 
        on_chapter_finish?.Invoke();
        m_pop_up_gameover.EnableResultScreenWin(true, () =>
        {
            if(m_model_data.DataGame.current_chapter == m_model_data.DataGame.last_open_chapter && m_model_data.DataGame.last_open_chapter < m_all_chapters_config.m_chapters.Count)
            {
                m_model_data.DataGame.last_open_chapter += 1;
                if (m_model_data.DataGame.current_chapter < m_all_chapters_config.m_chapters.Count)
                    m_model_data.DataGame.current_chapter += 1;
                m_save_load_manager.SaveData();
            }
            StartCoroutine(GetRewardAndReturnToMenu());
        });
        m_model_data.DataGame.m_cleansable_data_player.m_count_enemies_defeated_in_chapter += m_count_enemies_defeated_last_level;
        m_save_load_manager.SaveData();
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        parametres["type"] = "win";
        parametres["all_killed_enemies"] = m_model_data.DataGame.m_cleansable_data_player.m_count_enemies_defeated_in_chapter;
        parametres["last_level_count_enemies"] = m_count_enemies_last_level;
        parametres["last_level_killed_enemies"] = m_count_enemies_defeated_last_level;
        parametres["chapter"] = currently_opened_chapter;
        parametres["level"] = m_current_level;
        parametres["character_level"] = GetDataLevel().m_current_level_player;
        parametres["chank"] = m_current_level_map.m_my_3D_environment.name;
        AnalyticManager.Instance.CustomEvent("game_over", parametres, AnalyticsType.All);
        m_daily_quests_tracker.TrackQuestAction(GlobalEnum.DailyQuestType.finish_chapter, 1);

        yield return null;
    }

    private void DisableNotCurrentLevels()
    {
        for(int i =0; i< m_list_current_levels.Count; i++)
        {
            if (i != m_current_level - 1)
                SwitchLevelVisual(m_list_current_levels[i],false);
        }
    }

    private void SwitchLevelVisual(LevelMap map, bool value)
    {
        if(map!=null)
        map.gameObject.SetActive(value);
    }

    #endregion
    private Coroutine m_instantiate_player_routine = null;
    internal Coroutine m_instantiate_enemies_routine = null;
    IEnumerator CheckAndResp()
    {
        yield return new WaitForEndOfFrame();
        m_list_enemies.Clear();
        m_list_barrels.Clear();
        m_list_enemies_objects.Clear();
        m_list_enemies_objects = new List<EnemyObject>();
        m_list_enemies = new List<Enemy>();
        m_calculator_parametres.CalculatePlayerModel();
        //Debug.Log("Player start instance");
        if (m_player == null)
        {
            m_instantiate_player_routine = StartCoroutine(InstantiateAndConfigurePlayer());
            while (m_instantiate_player_routine != null)
            {
                yield return null;
            }
        }
        //Debug.Log("Player was instance");
        if (!is_player_return_to_game && m_current_level !=1)
        {
            //Debug.Log(" enemies start instance");
            m_instantiate_enemies_routine = StartCoroutine(InstantiateAndConigureEnemies());
            while (m_instantiate_enemies_routine != null)
            {
                yield return null;
            }
        }
        m_count_enemies_last_level = m_list_enemies.Count;
        //Debug.Log("ENEMIES INIT Finished");
        m_player.enabled = true;
        m_player.IdleAnimation();
        float timer = 0;
        while (timer < 1)
        {
            timer += Time.deltaTime;
            m_player_object.transform.position = m_current_level_map.m_resp_character_point.transform.position;
            m_player_object.m_main_character.transform.localPosition = Vector3.zero;
            yield return null;
        }
        
        var barrels = m_current_level_map.m_my_3D_environment.GetComponentsInChildren<BarrelEnemy>();
        foreach (var barrelEnemy in barrels)
        {
            InitBarrel(barrelEnemy);
        }
        
        var obstaclesDestroyable = m_current_level_map.m_my_3D_environment.GetComponentsInChildren<ObstacleDestroyable>();
        foreach (var obstacleDestroyable in obstaclesDestroyable)
        {
            InitObstacleDestroyable(obstacleDestroyable);
        }

        is_going_toNextLevel = false;
        while(!m_player.IsPlayerReady)
        {
            //Debug.Log("PLAYER NOT READY YEAT");
            yield return null;
        }
        //Debug.Log("PLAYER READY");

        if (UpdateRoutine == null)
        {
            UpdateRoutine = StartCoroutine(UpdateCoroutine());
        }
        else
        {
            StopCoroutine(UpdateRoutine);
            UpdateRoutine = StartCoroutine(UpdateCoroutine());
        }
        var item = m_model_data.GetItem<TemporaryLevelCharacter>();
        m_tempLevelCharPanel.SetLevelCounter(item.Value);
        yield return new WaitForEndOfFrame();
        m_main_menu_controller.SetFadeLevelLoading(false);
        
        yield return new WaitForEndOfFrame();
        yield return new WaitForSeconds(0.35f);
        yield return new WaitForEndOfFrame();
        
        m_player.Is_player_Updating = true;
        m_player.IsPersonInvincibil = false;
        m_player.IsPersonBulletInvincibil = false;
        
        if (!is_player_return_to_game && m_current_level !=1)
        {
            m_list_enemies.ForEach(x =>
            {
                if(!x.m_is_logic_disable)
                    x.StartLogic();
            });
        }
        
        IsLevelInitAndReady = true;
    }

    internal IEnumerator InstantiateAndConfigurePlayer()
    {
        PlayerObject player = Instantiate(m_prefab_player, m_current_level_map.m_resp_character_point.transform.position, Quaternion.identity);
        player.m_main_character.m_joystick = m_joystick;
        player.m_main_character.m_main_camera = m_main_camera;
        m_player = player.m_main_character;
        m_calculator_parametres.CalculatePlayerModel();
        bool is_player_init=false;
        m_player.ConfigurePlayer(m_calculator_parametres,m_calculator_parametres.m_model_player_data, m_canvas_hud_view, this, ()=>
        {
            is_player_init = true;
        },
            m_skills_balance,
            m_model_data.DataGame.m_cleansable_data_player.last_hp_player);
       // Debug.Log("PLAYER INIT STARTED");
        while (!is_player_init)
            yield return null;

        m_player_object = player;
        yield return new WaitForEndOfFrame();
      //  Debug.Log("PLAYER INIT FINISHED");
        m_instantiate_player_routine = null;
    }

    internal void ReconfigurePlayer()
    {
        m_player.ConfigurePlayer(m_calculator_parametres, m_calculator_parametres.m_model_player_data, m_canvas_hud_view, this,null,
       m_skills_balance, m_model_data.DataGame.m_cleansable_data_player.last_hp_player);
    }

    internal void InstantiateAndConfigureEnemy(PersonObjectBase enemy_for_instance, Transform point_resp, float angle_y = 0)
    {
        if (m_all_chapters_config)
        {
            PersonObjectBase person_obj = m_all_chapters_config.m_all_enemies_prefabs.m_pull_all_NPC.FirstOrDefault(x => x.GetID_Person() == enemy_for_instance.GetID_Person());
            InstanceEnemy(person_obj, null, point_resp, true, angle_y);
        }
    }

    internal void RegisterNewPropBlock()
    {
        block = new MaterialPropertyBlock();
    }

    private MaterialPropertyBlock block;
    internal IEnumerator InstantiateAndConigureEnemies()
    {
        RegisterNewPropBlock();

        ChapterLevelConfig level_config;
        if (!is_dev_arena)
        {
            level_config = chapter_conf.m_chapter_config.m_chapter_levels[m_current_level - 1];
        }
        else
        {
            m_current_level = 1;
            level_config = chapter_conf.m_chapter_config.m_chapter_levels[1];
            level_config.npc_min = 10;
            level_config.npc_max = 10;
        }
        
        var enemies_level_config = level_config.npcs;

        List<PersonObjectBase> list_melee_enemies = new List<PersonObjectBase>();
        List<PersonObjectBase> list_range_enemies = new List<PersonObjectBase>();
        List<PersonObjectBase> list_boss_enemies = new List<PersonObjectBase>();
        List<PersonObjectBase> list_flying_enemies = new List<PersonObjectBase>();
        List<PersonObjectBase> list_angel_NPC = new List<PersonObjectBase>();
        
        for (int k=0; k<m_all_chapters_config.m_all_enemies_prefabs.m_pull_all_NPC.Count; k++)
        {
            PersonObjectBase person_obj = m_all_chapters_config.m_all_enemies_prefabs.m_pull_all_NPC[k];

            if (enemies_level_config.Any(x => x.ToString() == person_obj.GetID_Person()))
            {
                switch (person_obj.m_NPC_type)
                {
                    case GlobalEnum.Type_NPC.melee:
                        list_melee_enemies.Add(person_obj);
                        break;
                    case GlobalEnum.Type_NPC.range:
                        list_range_enemies.Add(person_obj);
                        break;
                    case GlobalEnum.Type_NPC.boss:
                        list_boss_enemies.Add(person_obj);
                        break;
                    case GlobalEnum.Type_NPC.flying:
                        list_flying_enemies.Add(person_obj);
                        break;
                    case GlobalEnum.Type_NPC.angel:
                        list_angel_NPC.Add(person_obj);
                        break;
                }
            }
        }
        
        int random_count_enemies = UnityEngine.Random.Range(level_config.npc_min, level_config.npc_max+1);
        
        for (int i = 0; i < random_count_enemies && i< m_current_level_map.m_my_list_resp_enemy.Count; i++)
        {
            RespEnemyPoint enemy_resp_point = m_current_level_map.m_my_list_resp_enemy[i];
            int random_value = 0;
            if (enemy_resp_point.is_locked_person)
            {
                PersonObjectBase person_obj = m_all_chapters_config.m_all_enemies_prefabs.m_pull_all_NPC.FirstOrDefault(x => x.GetID_Person() == enemy_resp_point.m_person.ToString());
                if (person_obj && enemy_resp_point.NPC_type!= GlobalEnum.Type_NPC.angel)
                {
                    InstanceEnemy(person_obj, enemy_resp_point);
                }
                else if(person_obj && enemy_resp_point.NPC_type == GlobalEnum.Type_NPC.angel)
                {
                    InstanceFriendlyNPC(person_obj, enemy_resp_point);
                }
                else Debug.LogError($"DEBUG ERROR: {enemy_resp_point.m_person} enemy not find");
            }
            else
            {
                switch (m_current_level_map.m_my_list_resp_enemy[i].NPC_type)
                {
                    case GlobalEnum.Type_NPC.melee:
                        random_value = UnityEngine.Random.Range(0, list_melee_enemies.Count);
                        InstanceEnemy(list_melee_enemies[random_value], enemy_resp_point);
                        break;
                    case GlobalEnum.Type_NPC.range:
                        random_value = UnityEngine.Random.Range(0, list_range_enemies.Count);
                        InstanceEnemy(list_range_enemies[random_value], enemy_resp_point);
                        break;
                    case GlobalEnum.Type_NPC.boss:
                        random_value = UnityEngine.Random.Range(0, list_boss_enemies.Count);
                        if (list_boss_enemies.Count > random_value && list_boss_enemies[random_value] != null)
                            InstanceEnemy(list_boss_enemies[random_value], enemy_resp_point);
                        else Debug.LogError($" KICK ASS GD -> CHAPTER {m_model_data.DataGame.current_chapter} LEVEL {m_current_level} CHECK ENEMIES IN {level_config}");
                        break;
                    case GlobalEnum.Type_NPC.random:
                        List<PersonObjectBase> list_all_enemies = new List<PersonObjectBase>();
                        list_melee_enemies.ForEach(x => list_all_enemies.Add(x));
                        list_range_enemies.ForEach(x => list_all_enemies.Add(x));
                        list_flying_enemies.ForEach(x => list_all_enemies.Add(x));
                        random_value = UnityEngine.Random.Range(0, list_all_enemies.Count);
                        InstanceEnemy(list_all_enemies[random_value], enemy_resp_point);
                        break;
                    case GlobalEnum.Type_NPC.angel:
                        random_value = UnityEngine.Random.Range(0, list_angel_NPC.Count);
                        InstanceFriendlyNPC(list_angel_NPC[random_value], enemy_resp_point);
                        break;
                    case GlobalEnum.Type_NPC.flying:
                        random_value = UnityEngine.Random.Range(0, list_flying_enemies.Count);
                        InstanceEnemy(list_flying_enemies[random_value], enemy_resp_point);
                        break;
                }
            }
            yield return null;
        }
        yield return new WaitForEndOfFrame();
        m_instantiate_enemies_routine = null;
        yield return null;
    }

    private void InstanceEnemy(PersonObjectBase person_prefab, RespEnemyPoint enemy_resp_point = null,
        Transform point_resp = null, bool is_init_now = false, float angle_y = 0)
    {
        EnemyObject enemy;
        if (person_prefab.m_NPC_type == GlobalEnum.Type_NPC.flying || person_prefab.m_NPC_type == GlobalEnum.Type_NPC.boss)
        {
            m_current_level_map.m_flying_layer.gameObject.SetActive(true);
            m_nav_mesh_sruface_flying.BuildNavMesh();
            m_current_level_map.m_flying_layer.gameObject.SetActive(false);
        }
        if (enemy_resp_point != null)
        {
            if (person_prefab.m_NPC_type == GlobalEnum.Type_NPC.flying)
            {
                Vector3 offset = new Vector3(0, m_current_level_map.m_flying_layer.position.y + 1, 0);
                enemy = Instantiate(person_prefab, enemy_resp_point.transform.position + offset, Quaternion.identity) as EnemyObject;
            }
            else
                enemy = Instantiate(person_prefab, enemy_resp_point.transform.position, Quaternion.identity) as EnemyObject;

            enemy.m_my_enemy.m_is_logic_disable = enemy_resp_point.m_is_logic_disable;
        }
        else
        {
            Quaternion rot = Quaternion.Euler(0, angle_y, 0);
            if (person_prefab.m_NPC_type == GlobalEnum.Type_NPC.flying)
            {
                Vector3 offset = new Vector3(0, m_current_level_map.m_flying_layer.position.y + 1, 0);
                enemy = Instantiate(person_prefab, point_resp.position + offset, rot) as EnemyObject;
            }
            else
                enemy = Instantiate(person_prefab, point_resp.position, rot) as EnemyObject;
        }
        ModelDataEnemy model_enemy_data = m_calculator_parametres.GetModelEnemy(person_prefab.GetID_Person(), chapter_conf.m_chapter_config.m_chapter_levels[m_current_level-1].npc_power);
        VoxelExplosion m_my_voxel_explosion = enemy.m_my_enemy.m_my_voxel_explosion_defined
            ?? Instantiate(m_my_prefab_voxel_explosion, transform.position, Quaternion.identity);
        m_my_voxel_explosion.transform.SetParent(null);
        RegisterInPropBlock(m_my_voxel_explosion);

        enemy.m_my_enemy.ConfigureEnemy(this, m_player, m_canvas_hud_view, model_enemy_data, m_current_level_map, m_model_data, is_shadow_without_npc, m_my_voxel_explosion,
            m_my_prefab_voxel_explosion_take_damage,m_prefab_audiosource_enemy);
        m_list_enemies_objects.Add(enemy);
        m_list_enemies.Add(enemy.m_my_enemy);
        if (is_init_now)
        {
            if (!enemy.m_my_enemy.m_is_logic_disable)
            {
                enemy.m_my_enemy.StartLogic();
            }
        }
    }

    private void InitBarrel(BarrelEnemy barrelEnemy)
    {
        ModelDataEnemy model_enemy_data = new ModelDataEnemy()
        {
            health_summary =
                (int) ((m_player.ReturnModel() as ModelDataCharacter).damage_summary * barrelEnemy.hp_mult),
            damage_summary = (int) ((m_player.ReturnModel() as ModelDataCharacter).health_summary *
                                    barrelEnemy.damage_mult),
            m_type_enemy = GlobalEnum.Type_NPC.melee,
            m_attack_type_enemy = GlobalEnum.Attack_Type_NPC.melee,
            disable_shake = true
        };

        VoxelExplosion m_my_voxel_explosion = barrelEnemy.m_my_voxel_explosion_defined
                                              ?? Instantiate(m_my_prefab_voxel_explosion, transform.position, Quaternion.identity);
        m_my_voxel_explosion.transform.SetParent(null);
        RegisterInPropBlock(m_my_voxel_explosion);

        barrelEnemy.ConfigureEnemy(this, m_player, m_canvas_hud_view, model_enemy_data, m_current_level_map, m_model_data, is_shadow_without_npc, m_my_voxel_explosion,
            m_my_prefab_voxel_explosion_take_damage,m_prefab_audiosource_enemy);
        if (!barrelEnemy.m_is_logic_disable)
        {
            barrelEnemy.StartLogic();
        }
        
        m_list_barrels.Add(barrelEnemy);
    }
    
    private void InitObstacleDestroyable(ObstacleDestroyable obstacleDestroyable)
    {
        obstacleDestroyable.ConfigObstacleDestroyable((int)((m_player.ReturnModel() as ModelDataCharacter).damage_summary * obstacleDestroyable.hp_mult));
    }

    internal void RegisterInPropBlock(VoxelExplosion voxel_explosion)
    {
        voxel_explosion.Init(block);
        voxel_explosion.gameObject.SetActive(false);
    }

    internal void ReInitAllEnemies()
    {
        m_list_enemies.ForEach(x =>
        {
            ModelDataEnemy model_enemy_data = m_calculator_parametres.GetModelEnemy(x.m_parent.GetComponent<EnemyObject>()?.GetID_Person(), chapter_conf.m_chapter_config.m_chapter_levels[m_current_level-1].npc_power);
            if (model_enemy_data!=null)
            x.ConfigureEnemy(this, m_player, m_canvas_hud_view, model_enemy_data, m_current_level_map, m_model_data, is_shadow_without_npc,null,null, m_prefab_audiosource_enemy);
        });
    }
    
    internal IEnumerator CreateCriticalDeathEffect(Enemy hitedEnemy)
    {
        GameObject effect = Instantiate(m_critical_death_effect);
        effect.transform.position = hitedEnemy.transform.position;
        yield return new WaitForSeconds(3f);
        Destroy(effect);
    }

    private void InstanceFriendlyNPC(PersonObjectBase person_prefab, RespEnemyPoint enemy_resp_point)
    {
        NpcObject friendly_npc;
        friendly_npc = Instantiate(person_prefab, enemy_resp_point.transform.position, enemy_resp_point.transform.rotation) as NpcObject;
        friendly_npc.ConfigureNPC(this, m_player);
        m_list_npc_friend.Add(friendly_npc);
    }
    private IEnumerator GoToNextLevel()
    {
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        parametres["chapter"] = currently_opened_chapter;
        parametres["level"] = m_current_level - 1;
        parametres["chank"] = m_current_level_map.m_my_3D_environment.name;
        parametres["sec_in_chapter"] = (int)time_in_chapter;
        AnalyticManager.Instance.CustomEvent("level_end", parametres, AnalyticsType.All);
        GameAnalyticsSDK.GameAnalytics.NewProgressionEvent(GameAnalyticsSDK.GAProgressionStatus.Complete, $"Chapter_{currently_opened_chapter}", $"Level_{ m_current_level - 1}");
        Dictionary<string, object> parametres_ = new Dictionary<string, object>();
        parametres_["af_success"] = "true";
        parametres_["af_level_id"] = m_current_level;
        parametres_["af_chapter_id"] = m_model_data.DataGame.current_chapter;
        AnalyticManager.Instance.CustomEvent("Progress", parametres_, AnalyticsType.All);

        if (m_current_level - 1 >= m_level_finish_tutor_start)
        {
            m_model_data.DataGame.is_tutor_start_finished = true;
            m_save_load_manager.SaveData();
        }
        if (m_current_level > m_list_current_levels.Count)
        {
            StartCoroutine(FinishChapter());
            yield return null;
        }
        else
        {
            
            m_main_menu_controller.SetFadeAlpha(0);
            bool is_check_fade = false;
            float timer_out = 0;
            m_main_menu_controller.SetFadeLevelLoading(true,true,()=> is_check_fade = true);
            while(!is_check_fade)
            {
                timer_out += Time.deltaTime;
                if (timer_out > 3)
                    is_check_fade = true;
                yield return null;
            }
            if (!is_going_toNextLevel)
            {
                IsLevelInitAndReady = false;
                m_player.enabled = false;
                is_going_toNextLevel = true;
                if (UpdateRoutine != null)
                    StopCoroutine(UpdateRoutine);
                StartCoroutine(ConfigureCurrentLevel());
            }
            yield return null;
        }
       
    }

    private void ReplaceMainCamera()
    {
        m_camera.transform.position = m_current_level_map.m_start_point_camera.position.WithX(m_current_level_map.m_start_point_camera.position.x - 21f);
        var rotation = m_current_level_map.m_start_point_camera.rotation;
        rotation.eulerAngles = rotation.eulerAngles.WithY(0f);
        m_camera.transform.rotation = rotation;
    }

    public void TargetingOnEnemy()
    {
        var targeting_list = m_list_enemies.Concat(m_list_barrels).ToList();
        
        if (targeting_list.Count > 0)
        {
            var target = targeting_list.Find(y => y.m_distance_to_player <= targeting_list.Min(x => x.m_distance_to_player));
            if (m_player.m_my_current_target != null && m_player.m_my_current_target.m_distance_to_player - target.m_distance_to_player <
                m_min_retarget_distance) target = m_player.m_my_current_target;
            if (target != m_enemy_on_target || m_player.m_my_current_target == null)
            {
                for (int i = 0; i < targeting_list.Count; i++)
                {
                    if (targeting_list[i] != target)
                    {
                        targeting_list[i].OffTarget();
                    }
                    else
                    {
                        targeting_list[i].OnTarget();
                        m_player.SetCurrentTarget(targeting_list[i]);
                    }
                }
                m_enemy_on_target = target;
            }
        }
        else
        {
            m_enemy_on_target = null;
            m_player.SetCurrentTarget(null);
        }
    }

    internal void RequestOnDestroyEnemy(GameObject enemy_for_destroy, GameObject fx_death)
    {
        var enemy_component = enemy_for_destroy.GetComponent<Enemy>();
        var enemy = m_list_enemies.Find(x => x == enemy_component);
        if(enemy)
        {
            m_count_enemies_defeated_last_level += 1;
            m_list_enemies.Remove(enemy);
            enemy.m_parent.SetActive(false);
            Destroy(enemy.m_parent, 0.2f);
            Destroy(fx_death, 2f);
            if (!is_dev_arena)
            {
                CheckResultLevelFinishing();
                if(enemy.m_my_type != GlobalEnum.Type_NPC.boss)
                    m_daily_quests_tracker.TrackQuestAction(GlobalEnum.DailyQuestType.kill_enemies, 1);
                else m_daily_quests_tracker.TrackQuestAction(GlobalEnum.DailyQuestType.kill_bosses, 1);
            }
            m_camera_shake.Shake();
        }
        
        enemy = m_list_barrels.Find(x => x == enemy_component);
        if(enemy)
        {
            m_list_barrels.Remove(enemy);
            enemy.m_parent.SetActive(false);
            Destroy(enemy.m_parent, 0.2f);
            Destroy(fx_death, 2f);
            m_camera_shake.Shake();
        }
    }

    internal void RequestOnDestroyNPC(NpcObject npc)
    {
        m_list_npc_friend.Remove(npc);
        if(npc!= null && npc.gameObject!=null)
        {
            npc.gameObject.SetActive(false);
            Destroy(npc.gameObject, 0.2f);
        }

        if (!is_dev_arena)
        {
            CheckResultLevelFinishing();
        }
    }

    private void CheckResultLevelFinishing()
    {
        if (m_list_enemies.Count <= 0)
        {
            m_player.IsPersonBulletInvincibil = true;
        }

        if (m_list_enemies.Count <= 0 && is_nps_matrix_luck_instntiated != m_current_level && !is_player_return_to_game)
        {
            CheckInstantiateAssistants();
        }
            
        if (m_list_enemies.Count <= 0 && m_list_npc_friend.Count<=0)
        {
            m_current_level += 1;
            m_model_data.DataGame.m_cleansable_data_player.m_count_enemies_defeated_in_chapter += m_count_enemies_defeated_last_level;
            m_count_enemies_defeated_last_level = 0;
            if (!is_player_return_to_game)
            {
                ChapterInfo chapter_info = m_main_menu_controller.GetChapterInfo(m_model_data.DataGame.current_chapter);
                if (chapter_info != null)
                {
                    if (m_cleansable_data_player.current_level > chapter_info.m_top_level && m_cleansable_data_player.current_level <= chapter_info.m_max_level)
                        chapter_info.m_top_level = m_cleansable_data_player.current_level;
                }
                m_cleansable_data_player.current_level += 1;
            }
            StartCoroutine(OnAllEnemiesDefeat());
        }
        m_save_load_manager.SaveData();
    }

    private void InstantiateOnFinishNpc(GlobalEnum.IDs_NPC npc)
    {
        for(int i=0; i < m_all_chapters_config.m_all_enemies_prefabs.m_pull_all_NPC.Count;i++)
        {
            if(m_all_chapters_config.m_all_enemies_prefabs.m_pull_all_NPC[i].GetID_Person() == npc.ToString())
            {
                PersonObjectBase person = m_all_chapters_config.m_all_enemies_prefabs.m_pull_all_NPC[i];
                InstanceFriendlyNPC(person, m_current_level_map.m_resp_uniq_npc);
            }
        }
    }
    private int is_nps_matrix_luck_instntiated = 0;
    private void CheckInstantiateAssistants()
    {
        bool is_mtx_luck_will_instance =
            chapter_conf.m_chapter_config.m_chapter_levels[m_current_level - 1].matrix_of_luck;
        bool is_battle_mast_will_instance = 
            chapter_conf.m_chapter_config.m_chapter_levels[m_current_level - 1].battle_master;
        
        if (is_mtx_luck_will_instance)
        {
            InstantiateOnFinishNpc(GlobalEnum.IDs_NPC.assistant_matrix_of_luck);
        }

        if (is_battle_mast_will_instance)
        {
            InstantiateOnFinishNpc(GlobalEnum.IDs_NPC.angel_battle_master);
        }

        is_nps_matrix_luck_instntiated = m_current_level;
    }

    public void RegisterCoinDrop(Transform position_coin, int coins_count)
    {
        if (is_dev_no_loot) return;
        
        for (int i = 0; i < coins_count && i<7; i++)
        {
            DropItemFromEnemy prafab_drop = m_resource_all_drops.m_droping_items.FirstOrDefault(x => x.m_type_drop == GlobalEnum.TypeDropItem.coin);
            DropItemFromEnemy coin_drop = GetCoinFromPull();
            coin_drop.transform.position = position_coin.position;
            coin_drop.is_busy_drop_in_pull = true;
            coin_drop.m_current_level_map = m_current_level_map;
            StartCoroutine(coin_drop.StartLife());
            //coin_drop.GetComponent<Rigidbody>().AddForce(new Vector3(UnityEngine.Random.Range(-200, 200), UnityEngine.Random.Range(200, 300), UnityEngine.Random.Range(-200, 200)));
            coin_drop.m_value_coins = 1;
            m_list_coins_drop_enemy.Add(coin_drop);
        }
        if(coins_count>20)
        {
            m_list_coins_drop_enemy[0].m_value_coins += coins_count - 20;
        }
    }

    List<DropItemFromEnemy> m_pull_coins_drop = new List<DropItemFromEnemy>();
    private void InstancePullObjectsCoins()
    {
        for(int i=0; i<100; i++)
        {
            DropItemFromEnemy prafab_drop = m_resource_all_drops.m_droping_items.FirstOrDefault(x => x.m_type_drop == GlobalEnum.TypeDropItem.coin);
            DropItemFromEnemy coin_drop = Instantiate(prafab_drop, Vector3.zero, Quaternion.identity);
            coin_drop.gameObject.SetActive(false);
            m_pull_coins_drop.Add(coin_drop);
        }
    }

    private DropItemFromEnemy GetCoinFromPull()
    {
        DropItemFromEnemy drop_coin = m_pull_coins_drop.FirstOrDefault(x => !x.is_busy_drop_in_pull);
        if(drop_coin!=null)
        {
            drop_coin.gameObject.SetActive(true);
            return drop_coin;
        }
        else
        {
            DropItemFromEnemy prafab_drop = m_resource_all_drops.m_droping_items.FirstOrDefault(x => x.m_type_drop == GlobalEnum.TypeDropItem.coin);
            DropItemFromEnemy coin_drop = Instantiate(prafab_drop, Vector3.zero, Quaternion.identity);
            coin_drop.gameObject.SetActive(true);
            m_pull_coins_drop.Add(coin_drop);
            return coin_drop;
        }
    }

    public void RegisterItemDrop(Transform position_drop, GlobalEnum.TypeDropItem drop_type = GlobalEnum.TypeDropItem.empty)
    {
        if (is_dev_no_loot) return;
        
        if(drop_type == GlobalEnum.TypeDropItem.empty)
        {
            List<DropItemFromEnemy> m_list_items_droping = new List<DropItemFromEnemy>();
            for (int i = 0; i < m_resource_all_drops.m_droping_items.Count; i++)
            {
                if (m_resource_all_drops.m_droping_items[i].m_type_drop != GlobalEnum.TypeDropItem.coin &&
                    m_resource_all_drops.m_droping_items[i].m_type_drop != GlobalEnum.TypeDropItem.key_crates)
                {
                    m_list_items_droping.Add(m_resource_all_drops.m_droping_items[i]);
                }
            }
            string id_droping_item = GetRandomWeightedIndexID();
            DropItemFromEnemy prefab_drop = m_list_items_droping.FirstOrDefault(x => string.Equals(x.GetId(), id_droping_item));
            if (prefab_drop!=null)
            {
                DropItemFromEnemy item_drop = Instantiate(prefab_drop, position_drop.position, Quaternion.identity);
                GameObject shine = Instantiate(m_prefab_shine_droping, item_drop.transform.position, Quaternion.identity, item_drop.transform);
                item_drop.m_shine_fx_droping = shine;
                item_drop.m_shine_fx_droping.SetActive(false);
                item_drop.m_current_level_map = m_current_level_map;
                StartCoroutine(item_drop.StartLife());
                item_drop.m_current_level_map = m_current_level_map;
                //item_drop.GetComponent<Rigidbody>().AddForce(new Vector3(UnityEngine.Random.Range(-200, 200), UnityEngine.Random.Range(200, 300), UnityEngine.Random.Range(-200, 200)));
                m_list_items_drop_enemy.Add(item_drop);
            }
          
        }
        else if(drop_type == GlobalEnum.TypeDropItem.heart)
        {
            DropItemFromEnemy prefab_drop = m_resource_all_drops.m_droping_items.FirstOrDefault(x => x.m_type_drop == GlobalEnum.TypeDropItem.heart);
            if (prefab_drop != null)
            {
                DropItemFromEnemy item_drop = Instantiate(prefab_drop, position_drop.position, Quaternion.identity);
                item_drop.m_current_level_map = m_current_level_map;
                item_drop.m_on_finish_drop -= ()=> LogicHeart(item_drop);
                item_drop.m_on_finish_drop += () => LogicHeart(item_drop);
                StartCoroutine(item_drop.StartLife());
            }
        }
    }

    public void DEBUGCHANCE()
    {
        List<DropItemFromEnemy> m_list_items_droping = new List<DropItemFromEnemy>();
        for (int i = 0; i < m_resource_all_drops.m_droping_items.Count; i++)
        {
            if (m_resource_all_drops.m_droping_items[i].m_type_drop != GlobalEnum.TypeDropItem.coin &&
                m_resource_all_drops.m_droping_items[i].m_type_drop != GlobalEnum.TypeDropItem.key_crates)
            {
                m_list_items_droping.Add(m_resource_all_drops.m_droping_items[i]);
            }
        }
    }

    public string GetRandomWeightedIndexID()
    {
        string id_item = "";
        List<int> list_weights = new List<int>();
        for(int i =0; i< m_items_drop_chances.m_chances.Count;i++)
        {
            list_weights.Add(m_items_drop_chances.m_chances[i].m_weight);
        }
        for (int i = 0; i < m_scrolls_drop_chances.m_chances.Count; i++)
        {
            list_weights.Add(m_scrolls_drop_chances.m_chances[i].m_weight);
        }
        int[] weights = list_weights.ToArray();

        // Get the total sum of all the weights.
        int weightSum = 0;
        for (int i = 0; i < weights.Length; ++i)
        {
            weightSum += weights[i];
        }
        // Step through all the possibilities, one by one, checking to see if each one is selected.
        int index = 0;
        int lastIndex = weights.Length;
        while (index < lastIndex)
        {
            // Do a probability check with a likelihood of weights[index] / weightSum.
            if (UnityEngine.Random.Range(0, weightSum) < weights[index])
            {
                List<DropItemChancesConfig.DropChances> m_list_items_winners = new List<DropItemChancesConfig.DropChances>();
                List<DropScrollChancesConfig.DropChances> m_list_scrolls_winners = new List<DropScrollChancesConfig.DropChances>();
                for (int k = 0; k < m_items_drop_chances.m_chances.Count; k++)
                {
                    if (m_items_drop_chances.m_chances[k].m_weight == weights[index])
                        m_list_items_winners.Add(m_items_drop_chances.m_chances[k]);
                }
                for (int j = 0; j < m_scrolls_drop_chances.m_chances.Count; j++)
                {
                    if (m_scrolls_drop_chances.m_chances[j].m_weight == weights[index])
                        m_list_scrolls_winners.Add(m_scrolls_drop_chances.m_chances[j]);
                }

                if (m_list_items_winners.Count > 0)
                    id_item = m_list_items_winners[UnityEngine.Random.Range(0, m_list_items_winners.Count)].m_name.ToString();
                else if (m_list_scrolls_winners.Count>0)
                    id_item = m_list_scrolls_winners[UnityEngine.Random.Range(0, m_list_scrolls_winners.Count)].m_name.ToString();

                return id_item;
            }
            // Remove the last item from the sum of total untested weights and try again.
            weightSum -= weights[index++];
        }

        // No other item was selected, so return very last index.
      


        return "";
    }

    private void LogicHeart(DropItemFromEnemy drop)
    {
        drop.FlyingAndDestroying(
          ()=>
          {
              m_player.CollectHeartHP();
          },
          null,
          null,
          DropItemFromEnemy.TargetFlying.player,
          m_player.transform);
    }

    public void RegisterXP(int xp)
    {
        if(xp>0 && m_model_data.GetItem<TemporaryLevelCharacter>().Value < m_calculator_parametres.m_model_player_data.max_ingame_level)
        {
            int new_value_xp = (int)(xp * (1 + m_calculator_parametres.m_model_player_data.gain_exp_multiplier));
            m_cleansable_data_player.m_temporary_xp_reward += new_value_xp;
            m_cleansable_data_player.m_temporary_xp_reputation += new_value_xp;
        }
    }

    private IEnumerator OnAllEnemiesDefeat()
    {
        while(is_roulet_start)
        {
            yield return null;
        }
        
        bool is_finish = false;
        FlyItemsDrop();
        FlyCoinDrop(()=> is_finish = true);
        while(!is_finish)
        {
            yield return null;
        }
        is_finish = false;
        StartCoroutine(m_calculator_parametres.CalculateTempLevelChar(() => is_finish = true));
        yield return new WaitForSeconds(0.4f);
        while (!is_finish)
        {
            yield return null;
        }

        while (is_roulet_start)
        {
            yield return null;
        }
        StartCoroutine(OpenExitFromLevel());
        yield return null;
    }

    internal IEnumerator OpenExitFromLevel()
    {
        while(m_tempLevelCharPanel.Is_Level_Counter_Active)
        {
            yield return null;
        }
        yield return new WaitForSeconds(0.2f);
        bool is_roulet_check = true;
        bool is_roulet_restart = false;
        while (is_roulet_check)
        {
            while (is_roulet_start)
            {
                is_roulet_restart = true;
                yield return null;
            }
            if (is_roulet_restart)
                yield return new WaitForSeconds(0.5f);

            if(!is_roulet_start)
            is_roulet_check = false;
            yield return null;
        }
        m_current_level_map.m_finish_level_point.OpenExitFromLevel(m_player);
        m_button_next_level.gameObject.SetActive(true);
        yield return null;
    }

    private void FlyCoinDrop(Action on_finish)
    {
        count_coins_in_list = m_list_coins_drop_enemy.Count;
        m_list_coins_drop_enemy.ForEach(x =>
        {
            x.FlyingAndDestroying(() =>
            {
                //m_model_data.GetItem<BitCoinCurrency>().Value += x.m_value_coins;
                current_bitcoin_currency += x.m_value_coins;
                CheckLastCoin(on_finish);
            },
                null,
                null,
                DropItemFromEnemy.TargetFlying.player,
                m_player.transform
            );
        });
        m_list_coins_drop_enemy.Clear();
        if (count_coins_in_list == 0)
            on_finish?.Invoke();
    }
    private int current_count_coins = 0;
    private int current_bitcoin_currency = 0;
    private int count_coins_in_list = 0;
    private void CheckLastCoin(Action on_finish)
    {
        current_count_coins += 1;
        if (current_count_coins == count_coins_in_list)
        {
            SetTemporaryBitCoins = m_cleansable_data_player.m_temporary_bit_coin_reward + current_bitcoin_currency;
            on_finish?.Invoke();
            current_bitcoin_currency = 0;
            current_count_coins = 0;
        }
        
    }

    private void FlyItemsDrop()
    {
        for (int i = 0; i < m_list_items_drop_enemy.Count; i++)
        {
            if (m_list_items_drop_enemy[i].m_type_drop == GlobalEnum.TypeDropItem.equipment)
            {
                DropItemEquipment item_equipment = m_list_items_drop_enemy[i] as DropItemEquipment;
                m_cleansable_data_player.m_temporary_items_reward.Add(item_equipment.m_id_item);
                m_save_load_manager.SaveData();
                m_list_items_drop_enemy[i].FlyingAndDestroying(
                  null,
                  null,
                  null,
                  DropItemFromEnemy.TargetFlying.player,
                  m_player.transform);
            }
            else if (m_list_items_drop_enemy[i].m_type_drop == GlobalEnum.TypeDropItem.scroll)
            {
                DropItemScroll item_scroll = m_list_items_drop_enemy[i] as DropItemScroll;
                for(int k =0; k< 3; k++)
                {
                    m_cleansable_data_player.m_temporary_scrolls_reward.Add(item_scroll.m_id_scroll);
                }
                m_save_load_manager.SaveData();
                m_list_items_drop_enemy[i].FlyingAndDestroying(
                  null,
                  null,
                  null,
                  DropItemFromEnemy.TargetFlying.player,
                  m_player.transform
                );
            }
        }
        m_list_items_drop_enemy.Clear();
    }

    internal void IncreaseCountDeath()
    {
        m_model_data.DataGame.m_cleansable_data_player.count_success_rewiwes += 1;
    }

    private bool is_rewiwe_been;
    internal void RequestForRewiwe()
    {
        if(!is_rewiwe_been && m_model_data.DataGame.m_cleansable_data_player.count_success_rewiwes<2)
        {
            if(m_pop_up_rewiwe)
            {
                m_pop_up_rewiwe.SetActive(true);
                StartCoroutine(TimerRevive());
                is_rewiwe_been = true;
                m_save_load_manager.SaveData();
            }
            else
            {
                Rewiwe();
            }
        }
        else
        {
            if (m_pop_up_gameover)
            {
                GameOverLose();
            }
            else Rewiwe();
        }
    }

    private bool is_revive_accept = false;
    IEnumerator TimerRevive()
    {
        float fraction = 0;
        float timer = 0;
        while(fraction<1)
        {
            timer += Time.deltaTime;
            fraction = Mathf.Clamp01(timer / 5);
            m_image_timer_filling_revive.fillAmount = fraction;
            m_text_counter_timer_revive.text = $"{5 - (int)timer}";
            yield return null;
        }
        yield return new WaitForSeconds(1);
        if (!is_revive_accept)
        {
            m_pop_up_rewiwe.SetActive(false);
            if(!m_pop_up_gameover.IsGameOverPopUpSet)
            GameOverLose();
        }

    }

    private void GameOverLose()
    {
        m_pop_up_gameover.EnableResultScreen(true, () => StartCoroutine(GetRewardAndReturnToMenu()));
        m_model_data.DataGame.m_cleansable_data_player.m_count_enemies_defeated_in_chapter += m_count_enemies_defeated_last_level;
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        parametres["type"] = "lose";
        parametres["all_killed_enemies"] = m_model_data.DataGame.m_cleansable_data_player.m_count_enemies_defeated_in_chapter;
        parametres["last_level_count_enemies"] = m_count_enemies_last_level;
        parametres["last_level_killed_enemies"] = m_count_enemies_defeated_last_level;
        parametres["chapter"] = currently_opened_chapter;
        parametres["level"] = m_current_level;
        parametres["character_level"] = GetDataLevel().m_current_level_player;
        parametres["chank"] = m_current_level_map.m_my_3D_environment.name;
        parametres["sec_in_chapter"] = (int)time_in_chapter;
        AnalyticManager.Instance.CustomEvent("game_over", parametres, AnalyticsType.All);
        GameAnalyticsSDK.GameAnalytics.NewProgressionEvent(GameAnalyticsSDK.GAProgressionStatus.Fail, $"Chapter_{currently_opened_chapter}", $"Level_{ m_current_level}");

        Dictionary<string, object> parametres_ = new Dictionary<string, object>();
        parametres_["af_success"] = "false";
        parametres_["af_level_id"] = m_current_level;
        parametres_["af_chapter_id"] = m_model_data.DataGame.current_chapter;
        AnalyticManager.Instance.CustomEvent("Progress", parametres_, AnalyticsType.All);
        m_model_data.DataGame.m_cleansable_data_player.current_level = 1;
        m_save_load_manager.SaveData();
    }

    private IEnumerator GetRewardAndReturnToMenu()
    {
        m_cleansable_data_player.m_temporary_scrolls_reward.ForEach(x => m_inventory_controller.AddScrollsItem(x));
        m_cleansable_data_player.m_temporary_items_reward.ForEach(x => m_inventory_controller.AddAmunitionItem(x, GlobalEnum.RankType.common, 1));
        m_model_data.GetItem<BitCoinCurrency>().Value += m_cleansable_data_player.m_temporary_bit_coin_reward;
        m_model_data.DataGame.summary_xp_current += m_cleansable_data_player.m_temporary_xp_reputation;
        m_model_data.DataGame.m_chest_of_luck_data.current_count_games_past += 1;
        m_model_data.DataGame.m_boost_pack_data.current_count_games_past +=1;
        m_calculator_parametres.CalculateReputationLevel();
        m_main_menu_controller.ClearTemporaryData();
        m_main_menu_controller.SetFadeLevelLoading(true);
        yield return new WaitForSeconds(1f);
        m_main_menu_controller.OnBtnLootClose();
        yield return null;
    }

    public void ADRewiwe()
    {
        if(is_ads_on)
        {
            m_ads_manager.ShowAdWithRewardCallback(RewardRewiwe, "reward_video");
        }
        else
        {
            Rewiwe();
        }
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        parametres["type"] = "ads";
        parametres["chapter"] = currently_opened_chapter;
        parametres["level"] = m_current_level;
        parametres["character_level"] = GetDataLevel().m_current_level_player;
        AnalyticManager.Instance.CustomEvent("revive", parametres, AnalyticsType.All);
    }

    public void CloseRewiwePopUp()
    {
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        parametres["type"] = "no";
        parametres["chapter"] = currently_opened_chapter;
        parametres["level"] = m_current_level;
        parametres["character_level"] = GetDataLevel().m_current_level_player;
        AnalyticManager.Instance.CustomEvent("revive", parametres, AnalyticsType.All);
        m_pop_up_rewiwe.SetActive(false);
        GameOverLose();
    }

    public void HardCurrencyRevive()
    {
        var hard_currency = m_model_data.GetItem<HardCurrency>();
        if (hard_currency.Value >= 30)
        {
            hard_currency.Value -= 30;
            if (hard_currency.Value < 0)
                hard_currency.Value = 0;
            m_save_load_manager.SaveData();
            Rewiwe();
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["type"] = "hard_currency";
            parametres["chapter"] = currently_opened_chapter;
            parametres["level"] = m_current_level;
            parametres["character_level"] = GetDataLevel().m_current_level_player;
            AnalyticManager.Instance.CustomEvent("revive", parametres, AnalyticsType.All);
            
            Dictionary<string, object> parametres2 = new Dictionary<string, object>();
            parametres2["purchase_type"] = "chest_common";
            AnalyticManager.Instance.CustomEvent("spend_gems", parametres2, AnalyticsType.All);
        }
    }

    public void Rewiwe()
    {
        is_revive_accept = true;
        if (UpdateRoutine != null)
            StopCoroutine(UpdateCoroutine());
        m_player_object.m_main_character.Revive(() =>
        {
            Is_Player_dies = false;
            UpdateRoutine = StartCoroutine(UpdateCoroutine());
        });

        ExitGameUI();
    }


    public void ExitGameUI()
    {
        if(m_pop_up_rewiwe!=null)
        m_pop_up_rewiwe.SetActive(false);
    }

    private int count_max_hud = 0;
    internal void PlaceHUDComponent(Vector3 world_position, string value_text_1, GlobalEnum.TypeFlyingHud type_flying)
    {
        count_max_hud += 1;
        if (timer_place_hud > 0.5f)
        {
            Vector3 random_offset = new Vector3(UnityEngine.Random.Range(-1f, 1f), UnityEngine.Random.Range(-0.5f, 0.5f), 0);
            FlyingHUD hud_object = GetFlyingHudFromPull();
            if (hud_object)
            {
                hud_object.SetViewFlyingHud(value_text_1, type_flying);
                Vector3 position = m_canvas_hud_view.m_canvas_hud.worldCamera.ScreenToWorldPoint(Camera.main.WorldToScreenPoint(world_position));
                position += random_offset;
                position.z = 0;
                hud_object.transform.position = position;
            }
            if(count_max_hud > 5)
            {
                count_max_hud = 0;
                timer_place_hud = 0;
            }
            
        }
   
    }


    List<FlyingHUD> m_pull_flying_huds = new List<FlyingHUD>();
    internal void InstancePullFlyingHud()
    {
        for (int i = 0; i < 20; i++)
        {
            FlyingHUD hud_object = Instantiate(m_flying_hud_taking_damage, m_canvas_hud_view.m_parent_elements_hud);
            hud_object.gameObject.SetActive(false);
            m_pull_flying_huds.Add(hud_object);
        }
    }

    private FlyingHUD GetFlyingHudFromPull()
    {
        FlyingHUD hud_object = m_pull_flying_huds.FirstOrDefault(x => !x.is_this_pull_object_busy);
        if (hud_object != null)
        {
            hud_object.gameObject.SetActive(true);
            hud_object.is_this_pull_object_busy = true;
            return hud_object;
        }
        else
        {
            hud_object = m_pull_flying_huds.FirstOrDefault(x=> x.m_time_my_life >= m_pull_flying_huds.Max(y => y.m_time_my_life));
            if(hud_object)
            hud_object.is_this_pull_object_busy = true;
            return hud_object;
        }
    }

    internal Enemy EnemyFindNearestEnemyForSomething(Transform something, Func<Enemy, bool> predicate = null)
    {
        Enemy enemy;
        var enemies = predicate == null ? m_list_enemies.Where(predicate).ToList() : m_list_enemies;
        
        if (enemies.Count > 0)
        {
            enemy = enemies.Find(y => y.GetDistanceToSomething(something) <= enemies.Min(x => x.GetDistanceToSomething(something)));
            if (enemy)
            {
                if (enemy.transform == something)
                    return null;
                else return enemy;
            }
        }
        return null;
    }

    internal Enemy EnemyFindNearestEnemyForSomethingExeptEffect(Transform something, LastingEffect effect, float distance = 5000f)
    {
        Enemy enemy_ = m_list_enemies.Find(x =>
        x.m_list_labels_effects_on_me.FirstOrDefault(y => y.m_label_effect == effect.m_label_effect) == null
        && Vector3.Distance(something.position, x.transform.position) < distance
        && x.transform != something);
        
        if (enemy_)
        {
            return enemy_;
        }
        else
        {
            for(int i =0; i< m_list_enemies.Count; i++)
            {
                LastingEffect current_effect = m_list_enemies[i].m_list_labels_effects_on_me.FirstOrDefault(x => x.m_label_effect == effect.m_label_effect);
                if (current_effect != null)
                {
                    m_list_enemies[i].m_list_labels_effects_on_me.Remove(current_effect);
                }
            }
        }
        return null;
    }

    internal void SaveHpPlayer(int hp)
    {
        if(timer_saving_hp_player>1)
        {
            m_model_data.DataGame.m_cleansable_data_player.last_hp_player = hp;
            m_save_load_manager.SaveData();
            timer_saving_hp_player = 0;
        }
       
    }

    internal LastingEffect GetLastingEffect(GlobalEnum.ActiveAbilities effect)
    {
        ActiveAbylityConf my_conf = m_roulet_controller.m_active_abilitites_resource_configs.m_list_active_abilities.Find(x => x.m_abylity == effect);
        GameObject m_fx_this_ability = null;
        LineRenderer m_line_render_1 = null;
        LastingEffect lasting_effect = null;
        if (my_conf != null)
        {
            m_fx_this_ability = my_conf.m_fx_this_ability;
            m_line_render_1 = my_conf.m_line_render_1;
        }
        switch(effect)
        {
            case GlobalEnum.ActiveAbilities.skill_poison:
                 lasting_effect = new LastingEffect
                {
                    m_label_effect = GlobalEnum.ProjecttileEffects._poison,
                    m_value_1 = 0.3f,
                    m_value_2 = m_player.GetWeaponDamage() * (1f + m_player.GetElementalDamageBonus()),
                    m_value_3 = 1f,
                    m_fx_effect_1 = m_fx_this_ability
                };
                break;
            case GlobalEnum.ActiveAbilities.skill_blaze:
                lasting_effect = new LastingEffect
                {
                    m_label_effect = GlobalEnum.ProjecttileEffects._blaze,
                    m_value_1 = 0.15f,
                    m_value_2 = m_player.GetWeaponDamage() * (1f + m_player.GetElementalDamageBonus()),
                    m_value_3 = 0.25f,
                    m_value_4 = 2,
                    m_fx_effect_1 = m_fx_this_ability
                };
                break;
            case GlobalEnum.ActiveAbilities.skill_bolt:
                lasting_effect = new LastingEffect
                {
                    m_label_effect = GlobalEnum.ProjecttileEffects._bolt,
                    m_fx_effect_1 = m_fx_this_ability,
                    m_value_1 = 0.25f,
                    m_value_2 = m_player.GetWeaponDamage() * (1f + m_player.GetElementalDamageBonus()),
                    m_line_render_1 = m_line_render_1,
                    m_value_3 = 10
                };
                break;
            case GlobalEnum.ActiveAbilities.skill_death_bomb:
                lasting_effect = new LastingEffect
                {
                    m_label_effect = GlobalEnum.ProjecttileEffects._death_bomb,
                    m_fx_effect_1 = m_fx_this_ability,
                    m_value_1 = 5f
                };
                break;
        }
        return lasting_effect;
    }

    private Plane[] planes_max;
    private Plane[] planes_min;
    private float MinOrtographicSizeCamera = 13;
    private float MaxOrtographicSizeCamera = 22;
    private Coroutine m_camera_size_rotine = null;
    private float m_cd_camera_size_change = 0.5f;
    [SerializeField] Camera m_min_size_camera;
    [SerializeField] Camera m_max_size_camera;

    private void CameraControl()
    {
        switch (m_camera_type)
        {
            case CameraType.default_:
                Vector3 end_pos = new Vector3(m_camera.transform.position.x, m_camera.transform.position.y, m_player.transform.position.z - m_offset_vertical);
                if (end_pos.z >= m_border_limitation_up)
                    end_pos.z = m_border_limitation_up;
                if(end_pos.z < m_border_limitation_down)
                    end_pos.z = m_border_limitation_down;
                m_camera.transform.position = Vector3.Lerp(m_camera.transform.position,end_pos,Time.fixedDeltaTime *50);
                break;
            case CameraType.Cam_1:
                m_camera.transform.position = new Vector3(m_camera.transform.position.x, m_camera.transform.position.y, m_player.transform.position.z + 3);
                break;
            case CameraType.Cam_2:
                m_camera.transform.position = new Vector3(m_camera.transform.position.x, m_camera.transform.position.y, m_player.transform.position.z + 3);
                break;
            case CameraType.Cam_3:
                m_camera.transform.position = new Vector3(m_camera.transform.position.x, m_camera.transform.position.y, m_player.transform.position.z + 3);
                break;
        }

        // if (m_list_enemies.Min(x => x.m_distance_to_player))
        switch (m_camera_type_sizer)
        {
            case CameraTypeSizer.default_:
                break;
        
            case CameraTypeSizer.Cam_1:
                if(m_player.IsMyMovementStop)
                {
                    if (m_camera_size_rotine == null && !is_camera_size_max)
                    {
                        m_camera_size_rotine = StartCoroutine(CameraSize(MaxOrtographicSizeCamera));
                        is_camera_size_max = true;
                    }
                }
                else
                {
                    if (m_camera_size_rotine == null && is_camera_size_max)
                    {
                        is_camera_size_max = false;
                        m_camera_size_rotine = StartCoroutine(CameraSize(MinOrtographicSizeCamera, 0.5f));
                    }
                }
                if (m_list_enemies.Count == 0)
                {
                    m_camera_size_rotine = StartCoroutine(CameraSize(MinOrtographicSizeCamera));
                    is_camera_size_max = false;
                }
                break;

            case CameraTypeSizer.Cam_2:
                Enemy FarEnemy = m_list_enemies.Find(y => y.m_distance_to_player >= m_list_enemies.Max(x => x.m_distance_to_player));
                if (FarEnemy != null)
                {
                    planes_max = GeometryUtility.CalculateFrustumPlanes(m_max_size_camera);
                    planes_min = GeometryUtility.CalculateFrustumPlanes(m_min_size_camera);
                    if (!GeometryUtility.TestPlanesAABB(planes_min, FarEnemy.GetComponent<CapsuleCollider>().bounds))//Проверяем вошел обьект в зону обзора камеры или нет
                    {
                        if (m_camera_size_rotine == null && !is_camera_size_max)
                        {
                            m_camera_size_rotine = StartCoroutine(CameraSize(MaxOrtographicSizeCamera));
                            is_camera_size_max = true;
                        }

                    }
                    else
                    {
                        if (m_camera_size_rotine == null && is_camera_size_max)
                        {
                            m_camera_size_rotine = StartCoroutine(CameraSize(MinOrtographicSizeCamera));
                            is_camera_size_max = false;
                        }
                    }
                }
                if (m_list_enemies.Count == 0)
                {
                    m_camera_size_rotine = StartCoroutine(CameraSize(MinOrtographicSizeCamera));
                    is_camera_size_max = false;
                }
                break;
            case CameraTypeSizer.Cam_3:
            
                planes_max = GeometryUtility.CalculateFrustumPlanes(m_max_size_camera);
                planes_min = GeometryUtility.CalculateFrustumPlanes(m_min_size_camera);
                for (int i=0; i< m_list_enemies.Count;i++)
                {
                    if (m_camera_size_rotine == null && is_camera_size_max)
                    {
                        if (m_camera_size_rotine == null)
                        {
                            m_camera_size_rotine = StartCoroutine(CameraSize(MinOrtographicSizeCamera,1,0.5f));
                            is_camera_size_max = false;
                        }
                    }
                    if (!GeometryUtility.TestPlanesAABB(planes_min, m_list_enemies[i].GetComponent<CapsuleCollider>().bounds))//Проверяем вошел обьект в зону обзора камеры или нет
                    {
                        if (!is_camera_size_max)
                        {
                            if (m_camera_size_rotine != null)
                                StopCoroutine(m_camera_size_rotine);
                            m_camera_size_rotine = StartCoroutine(CameraSize(MaxOrtographicSizeCamera));
                            is_camera_size_max = true;
                        }

                    }
                }
                if(m_list_enemies.Count == 0)
                {
                    m_camera_size_rotine = StartCoroutine(CameraSize(MinOrtographicSizeCamera));
                    is_camera_size_max = false;
                }
                break;
        }
       
    }
    private bool is_camera_size_max;
    private IEnumerator CameraSize(float value, float speed = 1, float delay = 0)
    {
        yield return new WaitForSeconds(delay);
        float fraction = 0;
        float timer = 0;
        float start_size = m_camera.GetComponent<Camera>().orthographicSize;
        while (fraction<1)
        {
            timer += Time.deltaTime;
            fraction = Mathf.Clamp01(timer / speed);
            m_camera.GetComponent<Camera>().orthographicSize = Mathf.Lerp(start_size, value, fraction);
            yield return null;
        }
        
        m_camera_size_rotine = null;
    }

    private List<int> m_list_stencil_ids = new List<int>();
    private void SetStencilIds()
    {
        for(int i=1; i < 100; i++)
        {
            m_list_stencil_ids.Add(i);
        }
    }

    internal int RegisterIdStencilBuffer()
    {
        if(m_list_stencil_ids.Count==0)
        {
            SetStencilIds();
        }
        int id = m_list_stencil_ids[0];
        m_list_stencil_ids.RemoveAt(0);
        return id;
    }

    #region ADS
    private void RewardRewiwe(AdsManager.AdShowResult showResult)
    {
        switch (showResult)
        {
            case AdsManager.AdShowResult.Failed:
                Dictionary<string, object> parametres = new Dictionary<string, object>();
                parametres["placement"] = "revive";
                parametres["status"] = "failed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "revive");
                break;
            case AdsManager.AdShowResult.Skipped:
                Dictionary<string, object> parametres_1 = new Dictionary<string, object>();
                parametres_1["placement"] = "revive";
                parametres_1["status"] = "canceled";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_1, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "revive");
                break;
            case AdsManager.AdShowResult.Finished:
                Dictionary<string, object> parametres_2 = new Dictionary<string, object>();
                parametres_2["placement"] = "revive";
                parametres_2["status"] = "viewed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_2, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.RewardReceived, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "revive");
                Rewiwe();
                break;
        }
    }
    #endregion
    #region DEBUG_WINDOW
    [Header("DEBUG_WINDOW")]
    [SerializeField] TMP_InputField m_input_switch_level;
    [SerializeField] ResourceActiveAbilities m_active_abilitites_resource_configs;
    [SerializeField] Dropdown m_skills_dropdown;
    private bool debug_is_no_damage = false;
    public void DEBUG_Unlock_all_Chapter()
    {
        m_model_data.DataGame.last_open_chapter = m_all_chapters_config.m_chapters.Count;
    }

    public void DEBUG_Switch_to_Level()
    {
        int value = 0;
        if(int.TryParse(m_input_switch_level.text, out value))
        {
            if(value <= m_all_chapters_config.m_chapters[m_model_data.DataGame.current_chapter].m_chapter_config.m_chapter_levels.Count)
            {
              
                m_model_data.DataGame.m_cleansable_data_player.current_level = value;
                m_current_level = value;
                m_save_load_manager.SaveData();
                if(IsLevelInitAndReady)
                {
                  
                    for (int i = 0; i < m_list_enemies.Count; i++)
                    {
                            StartCoroutine(m_list_enemies[i].OnDeath(true));
                    }
                    EnemyObject[] enemies = FindObjectsOfType<EnemyObject>();
                    for(int i=0; i< enemies.Length; i++)
                    {
                        Destroy(enemies[i].gameObject);
                    }
                    StartCoroutine(GoToNextLevel());
                }
             
            }
        }
    }
    public void DEBUG_ADD_equipments()
    {
        m_inventory_controller.DebugItem();
    }
    public void DEBUG_ADD_scrolls()
    {
        m_inventory_controller.DebugScroll();
    }

    public void DEBUG_AddSkill()
    {
        GlobalEnum.ActiveAbilities label = (GlobalEnum.ActiveAbilities)Enum.GetValues(typeof(GlobalEnum.ActiveAbilities)).GetValue(m_skills_dropdown.value);
        ActiveAbylityConf conf = m_active_abilitites_resource_configs.m_list_active_abilities.FirstOrDefault(x => x.m_abylity == label);
        m_calculator_parametres.SetListActiveAbilities(conf);
    }

    public void DEBUG_AddAllSkills()
    {
        foreach (GlobalEnum.ActiveAbilities skill in Enum.GetValues(typeof(GlobalEnum.ActiveAbilities)))
        {
            ActiveAbylityConf conf = m_active_abilitites_resource_configs.m_list_active_abilities.FirstOrDefault(x => x.m_abylity == skill);
            if (conf != null)
                m_calculator_parametres.SetListActiveAbilities(conf);
        }
    }

    public void DEBUG_GOD_MOD()
    {
        if(m_player!=null)
        {
            if (m_player.IsPersonInvincibil)
                m_player.IsPersonInvincibil = false;
            else m_player.IsPersonInvincibil = true;
        }
    }
   
    public void DEBUG_Enemies_God_Mode()
    {
        if (debug_is_no_damage)
        {
            for (int i = 0; i < m_list_enemies.Count; i++)
            {
                m_list_enemies[i].IsPersonInvincibil = true;
            }
            debug_is_no_damage = false;
        }
        else
        {
            for (int i = 0; i < m_list_enemies.Count; i++)
            {
                m_list_enemies[i].IsPersonInvincibil = false;
            }
            debug_is_no_damage = true;
        }
    }

    public void DEBUG_TUTOR_ON_OF()
    {
        if(!m_model_data.DataGame.is_tutor_start_finished)
        {
            m_model_data.DataGame.is_tutor_shop_inventory_finished = true;
            m_model_data.DataGame.is_tutor_start_finished = true;
            m_model_data.DataGame.m_current_step_tutor_UI = 10;
            m_save_load_manager.SaveData();
        }
        else
        {
            m_model_data.DataGame.is_tutor_shop_inventory_finished = false;
            m_model_data.DataGame.is_tutor_start_finished = false;
            m_model_data.DataGame.m_current_step_tutor_UI = 0;
            m_save_load_manager.SaveData();
        }
    }

    public void DEBUG_ADD_KEYS()
    {
        m_model_data.AddChestKey(GlobalEnum.RankType.common, 1);
        m_model_data.AddChestKey(GlobalEnum.RankType.great, 1);
        m_model_data.AddChestKey(GlobalEnum.RankType.rare, 1);
        m_model_data.AddChestKey(GlobalEnum.RankType.epic, 1);
        m_model_data.AddChestKey(GlobalEnum.RankType.legend, 1);
        m_save_load_manager.SaveData();
    }

    public void DEBUG_ADD_SOFT_CURRENCY()
    {
        m_model_data.GetItem<BitCoinCurrency>().Value += 5000;
        m_save_load_manager.SaveData();
    }

    public void DEBUG_ADD_HARD_CURRENCY()
    {
        m_model_data.GetItem<HardCurrency>().Value += 500;
        m_save_load_manager.SaveData();
    }

    public void DEBUG_ADD_ENERGY()
    {
        m_model_data.GetItem<EnergyCurrency>().Value += 30;
        m_save_load_manager.SaveData();
    }

    public void DEBUG_RESULT_WIN()
    {
        StartCoroutine(FinishChapter());
    }
    #endregion
    #region DEBUG_OLD

    [Header("DEBUG_OLD")]
    [SerializeField] Color m_color_camera_def;
    [SerializeField] List<Color> m_list_gradient_def;
    [SerializeField] Color m_color_camera_1;
    [SerializeField] Color m_color_camera_2;
    [SerializeField] Color m_color_camera_3;
    [SerializeField] List<Color> m_list_gradient_1;
    [SerializeField] List<Color> m_list_gradient_2;
    [SerializeField] List<Color> m_list_gradient_3;
    [SerializeField] Material m_mat_1;
    [SerializeField] Material m_mat_2;
    [SerializeField] Material m_mat_3;
    [SerializeField] GameObject m_debug_window;
    [SerializeField] TextMeshProUGUI m_text_speed;
    [SerializeField] Slider m_speed_debug;
    [SerializeField] FPSDisplay m_fps_counter;

    private GameObject current_presset_settings;
    public void InstancePressetGD(GameObject presset_settings)
    {
       
        if(current_presset_settings == null)
        {
            MainCharacterSettings instance = FindObjectOfType<MainCharacterSettings>();
            if (instance != null)
            {
                Destroy(instance.gameObject);
                current_presset_settings = Instantiate(presset_settings);
            }
        }
        else
        {
            Destroy(current_presset_settings.gameObject);
            current_presset_settings = Instantiate(presset_settings);
        }
    }

    public enum CameraType
    {
        Cam_1,
        Cam_2,
        Cam_3,
        default_
    }
    public enum CameraTypeSizer
    {
        Cam_1,
        Cam_2,
        Cam_3,
        default_
    }
    public enum SettingRoad
    {
        default_,
        Road_1,
        Road_2
        
    }
    public TextMeshProUGUI m_posX;
    public TextMeshProUGUI m_posY;
    public TextMeshProUGUI m_posZ;

    public TextMeshProUGUI m_rotX;
    public TextMeshProUGUI m_rotY;
    public TextMeshProUGUI m_rotZ;
    private CameraType m_camera_type = CameraType.default_;
    private CameraTypeSizer m_camera_type_sizer = CameraTypeSizer.default_;
    public bool m_camera_1;
    public Mesh m_char_1;
    public Mesh m_char_2;
    public Mesh m_char_3;
    public MeshFilter m_player_meshrender;
    public float multiplier = 0.05f;
    private bool state_controller;
    private Vector3 offset_direction;
    private bool camera_on_off = true;
    public void ControllerOne()
    {
        state_controller = false;
        m_debug_window.SetActive(false);
    }

    public void ControllerTwo()
    {
        state_controller = true;
        m_debug_window.SetActive(false);
    }

    public void SetControllCamera()
    {
        if (camera_on_off)
            camera_on_off = false;
        else camera_on_off = true;
        m_debug_window.SetActive(false);
    }

    public void CLOSE_DEBUG()
    {
        m_debug_window.SetActive(false);
    }

    public void FPSON_OFF()
    {
        if (m_fps_counter.enabled) m_fps_counter.enabled = false;
        else m_fps_counter.enabled = true;

    }

    public void DebugCameraSizer1()
    {
        m_camera_type_sizer = CameraTypeSizer.Cam_1;
    }
    public void DebugCameraSizer2()
    {
        m_camera_type_sizer = CameraTypeSizer.Cam_2;
    }
    public void DebugCameraSizer3()
    {
        m_camera_type_sizer = CameraTypeSizer.Cam_3;
    }
    public void DebugCameraSizerDefault()
    {
        m_camera_type_sizer = CameraTypeSizer.default_;
        m_camera.GetComponent<Camera>().orthographicSize = 13;
    }

    public void DebugSettingRoadDefault()
    {
        Camera.main.backgroundColor = m_color_camera_def;
        RenderSettings.ambientSkyColor = m_list_gradient_def[0];
        RenderSettings.ambientEquatorColor = m_list_gradient_def[1];
        RenderSettings.ambientGroundColor = m_list_gradient_def[2];
        m_current_level_map.m_ground.material = m_mat_1;
        m_current_level_map.m_mirror_cam_script.SingleStart();
        m_current_level_map.m_mirror_cam_script.RenderMirror();
       // m_current_level_map.m_my_2D_level_environment.gameObject.SetActive(true);
    }

    public void DebugSettingRoad_1()
    {
        Camera.main.backgroundColor = m_color_camera_1;
        RenderSettings.ambientSkyColor = m_list_gradient_1[0];
        RenderSettings.ambientEquatorColor = m_list_gradient_1[1];
        RenderSettings.ambientGroundColor = m_list_gradient_1[2];
        m_current_level_map.m_ground.material = m_mat_1;
        m_current_level_map.m_mirror_cam_script.SingleStart();
        m_current_level_map.m_mirror_cam_script.RenderMirror();
        //m_current_level_map.m_my_2D_level_environment.gameObject.SetActive(true);
    }

    public void DebugSettingRoad_2()
    {
        Camera.main.backgroundColor = m_color_camera_2;
        RenderSettings.ambientSkyColor = m_list_gradient_2[0];
        RenderSettings.ambientEquatorColor = m_list_gradient_2[1];
        RenderSettings.ambientGroundColor = m_list_gradient_2[2];
        m_current_level_map.m_ground.material = m_mat_2;
        m_current_level_map.m_mirror_cam_script.SingleStart();
        m_current_level_map.m_mirror_cam_script.RenderMirror();
       // m_current_level_map.m_my_2D_level_environment.gameObject.SetActive(true);
    }
    public void DebugSettingRoad_3()
    {
        Camera.main.backgroundColor = m_color_camera_3;
        RenderSettings.ambientSkyColor = m_list_gradient_3[0];
        RenderSettings.ambientEquatorColor = m_list_gradient_3[1];
        RenderSettings.ambientGroundColor = m_list_gradient_3[2];
        m_current_level_map.m_ground.material = m_mat_3;
        m_current_level_map.m_mirror_cam_script.SingleStart();
        m_current_level_map.m_mirror_cam_script.RenderMirror();
       // m_current_level_map.m_my_2D_level_environment.gameObject.SetActive(false);
    }

    public void DEBUG_Camera_default()
    {
        m_camera_type = CameraType.default_;
        m_camera.transform.rotation = Quaternion.Euler(40f, -20f, 0);
        m_camera.transform.position = new Vector3(19.73f, 54.35f, -75.88f);
    }
    public void DEBUG_Camera_1()
    {
        m_camera_type = CameraType.Cam_1;
        m_camera.transform.rotation = Quaternion.Euler(23.3f, 354.59f, 358.31f);
        m_camera.transform.position = new Vector3(0f, 0f, -9.9f);
    }
    public void DEBUG_Camera_2()
    {
        m_camera_type = CameraType.Cam_2;
        m_camera.transform.rotation = Quaternion.Euler(33.57f, 349.56f, 2.16f);
        m_camera.transform.position = new Vector3(0f, 0f, -7.53f);
    }
    public void DEBUG_Camera_3()
    {
        m_camera_type = CameraType.Cam_3;
        m_camera.transform.rotation = Quaternion.Euler(34.4f, 359.52f, 359.32f);
        m_camera.transform.position = new Vector3(0f, 0f, -2.94f);
    }

    public void Char_1()
    {
        m_player_meshrender.mesh = m_char_1;
    }
    public void Char_2()
    {
        m_player_meshrender.mesh = m_char_2;
    }
    public void Char_3()
    {
        m_player_meshrender.mesh = m_char_3;
    }
    public void DEBUGCameraRotationIncrease(string value)
    {
        if (value == "x")
            m_camera.transform.rotation *= Quaternion.Euler(1, 0, 0);
        if (value == "y")
            m_camera.transform.rotation *= Quaternion.Euler(0, 1, 0);
        if (value == "z")
            m_camera.transform.rotation *= Quaternion.Euler(0, 0, 1);
    }

    public void DEBUGCameraRotationDecrease(string value)
    {
        if (value == "x")
            m_camera.transform.rotation *= Quaternion.Euler(-1, 0, 0);
        if (value == "y")
            m_camera.transform.rotation *= Quaternion.Euler(0, -1, 0);
        if (value == "z")
            m_camera.transform.rotation *= Quaternion.Euler(0, 0, -1);
    }
    public void DEBUGCameraPositionIncrease(string value)
    {
        if (value == "x")
            m_camera.transform.position += new Vector3(2, 0, 0);
        if (value == "y")
            m_camera.transform.position += new Vector3(0, 2, 0);
        if (value == "z")
            m_camera.transform.position += new Vector3(0, 0, 2);
    }

    public void DEBUGCameraPositionDecr(string value)
    {
        if (value == "x")
            m_camera.transform.position += new Vector3(-2, 0, 0);
        if (value == "y")
            m_camera.transform.position += new Vector3(0, -2, 0);
        if (value == "z")
            m_camera.transform.position += new Vector3(0, 0, -2);
    }

    private void DebugUpdate()
    {

        if (Input.touchCount > 3 || Input.GetKeyDown(KeyCode.Space))
        {
            m_debug_window.SetActive(true);
        }
        //m_speed_debug.value = 12;
        //m_player.m_summary_speed = m_speed_debug.value;
        m_text_speed.text = $"Speed = { m_player.m_summary_speed:0.0}";

        m_posX.text = $"{ m_camera.transform.position.x:0.00}";
        m_posY.text = $"{ m_camera.transform.position.y:0.00}";
        m_posZ.text = $"{ m_camera.transform.position.z:0.00}";
        m_rotX.text = $"{ m_camera.transform.rotation.eulerAngles.x:0.00}";
        m_rotY.text = $"{ m_camera.transform.rotation.eulerAngles.y:0.00}";
        m_rotZ.text = $"{ m_camera.transform.rotation.eulerAngles.z:0.00}";
    }

    public void DebugAddLevel()
    {
        m_model_data.GetItem<TemporaryLevelCharacter>().Value += 1;
        m_save_load_manager.SaveData();
    }
    bool is_shadow_without_npc = false;
    public void DebugShadowsReflections(bool value)
    {
        is_shadow_on = value;
    }

    public void DebugShadowsCircles(bool value)
    {
        is_shadow_without_npc = value;
        is_shadow_on = value;
    }
    #endregion
}
