using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using Zenject;
using System;
using UnityEngine.UI;
using System.Linq;
using VoxelImporter;

public class ControllerArena : MonoBehaviour
{
    [SerializeField] GameMechanicController m_mechanic_controller;
    [SerializeField] LevelMap m_current_level_map;
    [SerializeField] CharactersBalanceCalculations m_calculator;
    [SerializeField] ChaptersConfig chapt_conf;
    [SerializeField] Chank_Obstucles_n_Resps m_my_3D_environment;
    [SerializeField] GameObject m_debug_canvas;
    [SerializeField] Dropdown m_skills_dropdown;
    [SerializeField] internal ResourceActiveAbilities m_active_abilitites_resource_configs;
    [SerializeField] Image m_joystick_1;
    [SerializeField] Image m_joystick_2;
    [SerializeField] Button m_add_items_inventory_btn;
    [SerializeField] Button m_add_scrolls_inventory_btn;
    [SerializeField] List<VoxelObjectExplosion> m_main_char_deathS;
    [SerializeField] List<VoxelExplosion> m_list_explisons;
    [Header("ROULET")]
    [SerializeField] GlobalEnum.ActiveAbilities m_ability_for_add;
    internal ChaptersConfig.Chapter chapter_conf;
    private InventoryController m_inventory;
    private SaveManager m_save_manager = null;
    private MainCharacter m_player;
    private CharacterLevelUp m_character_level_up;
    private bool is_no_damage = true;
    [Inject]
    public void Initialize(SaveManager save_manager, InventoryController inventory)
    {
        m_save_manager = save_manager;
        m_save_manager.LoadData(null);
        m_inventory = inventory;
        m_character_level_up = FindObjectOfType<CharacterLevelUp>();
    }
    // Start is called before the first frame update
    IEnumerator Start()
    {
        m_calculator.Initialize();
        m_inventory.InitializeInventoryModule();
        m_inventory.SetShowInventoryModule(false);
        m_character_level_up.Initialize();
        InitDropDownsDEBUG();
        m_current_level_map.m_my_3D_environment = m_my_3D_environment;
        m_current_level_map.InitLevel(true);
        m_mechanic_controller.m_current_level_map = m_current_level_map;
        chapter_conf = chapt_conf.m_chapters[0];
        m_mechanic_controller.m_all_chapters_config = chapt_conf;
        m_mechanic_controller.chapter_conf = chapter_conf;
        m_mechanic_controller.InstancePullFlyingHud();
        StartCoroutine(m_mechanic_controller.InstantiateAndConfigurePlayer());
        yield return null;
        m_player = m_mechanic_controller.m_player;
        StartCoroutine(m_mechanic_controller.UpdateCoroutine());
        m_player.IsPersonInvincibil = true;
        m_player.Is_player_Updating = true;
        BUTTON_SwitchDamagePlayerOnOff();
        Physics.IgnoreLayerCollision(13, 8); // ignore player
        Physics.IgnoreLayerCollision(13, 10); // ignore enimies
        Physics.IgnoreLayerCollision(13, 13); 
    }

    private void InitDropDownsDEBUG()
    {
        string[] names = Enum.GetNames(typeof(GlobalEnum.ActiveAbilities));
        List<string> names_list = new List<string>(names);
        m_skills_dropdown.ClearOptions();
        m_skills_dropdown.AddOptions(names_list);
    }

    public void BUTTON_InstanceEnemies()
    {
        m_mechanic_controller.m_instantiate_enemies_routine = StartCoroutine(m_mechanic_controller.InstantiateAndConigureEnemies());
    }

    public void BUTTON_RefreshEnemies()
    {
        if(m_routine_logic_enemies!=null)
        {
            StopCoroutine(m_routine_logic_enemies);
            m_routine_logic_enemies = null;
        }
        m_mechanic_controller.ReInitAllEnemies();
    }

    public void BUTTON_Invincible()
    {
        if (m_player.IsPersonInvincibil)
            m_player.IsPersonInvincibil = false;
        else m_player.IsPersonInvincibil = true;
    }

    public void BUTTON_SwitchDamagePlayerOnOff()
    {
        if(is_no_damage)
        {
            for (int i = 0; i < m_mechanic_controller.m_list_enemies.Count; i++)
            {
                m_mechanic_controller.m_list_enemies[i].IsPersonInvincibil = true;
            }
            is_no_damage = false;
        }

        else
        {
            for (int i = 0; i < m_mechanic_controller.m_list_enemies.Count; i++)
            {
                m_mechanic_controller.m_list_enemies[i].IsPersonInvincibil = false;
            }
            is_no_damage = true;
        }
     
    }
    private Coroutine m_routine_logic_enemies = null;
    public void BUTTON_StartLogicEnemies()
    {
        StartCoroutine(StartingLogicEnemies());
    }

    public void BUTTON_StopLogicEnemies()
    {
        m_mechanic_controller.m_list_enemies.ForEach(x => x.StopLogic());
    }

    public void BUTTON_DestroyAllEnemies()
    {
        for(int i = 0; i< m_mechanic_controller.m_list_enemies.Count;i++)
        {
            StartCoroutine(m_mechanic_controller.m_list_enemies[i].OnDeath(true));
        }
    }

    public void BUTTON_OpenInventory()
    {
        m_inventory.SetShowInventoryModule(true);
    }

    public void BUTTON_OpenRoulet()
    {
        if (!m_mechanic_controller.m_roulet_controller.Is_Roulet_Open)
        m_mechanic_controller.m_roulet_controller.StartRouletLogic(null);
        else
        {
            m_mechanic_controller.m_roulet_controller.Is_Roulet_Open = false;
        }
    }

    public void BUTTON_AddSkill()
    {
        GlobalEnum.ActiveAbilities label = (GlobalEnum.ActiveAbilities)Enum.GetValues(typeof(GlobalEnum.ActiveAbilities)).GetValue(m_skills_dropdown.value);
        ActiveAbylityConf conf = m_active_abilitites_resource_configs.m_list_active_abilities.FirstOrDefault(x => x.m_abylity == label);
        m_calculator.SetListActiveAbilities(conf);
    }

    public void BUTTON_AddAllSkills()
    {
       foreach(GlobalEnum.ActiveAbilities skill in Enum.GetValues(typeof(GlobalEnum.ActiveAbilities)))
        {
            ActiveAbylityConf conf = m_active_abilitites_resource_configs.m_list_active_abilities.FirstOrDefault(x => x.m_abylity == skill);
            if(conf!=null)
            m_calculator.SetListActiveAbilities(conf);
        }
    }

    public void BUTTON_CloseInventory()
    {
        m_inventory.SetShowInventoryModule(false);
        m_player.m_my_animations_handler.InitAnimationHandlers(null);
        m_calculator.CalculatePlayerModel();
        m_mechanic_controller.ReconfigurePlayer();
        Destroy(m_player.m_fx_attack_instance.gameObject);
    }

    public void BUTTON_ShowUPJoystick()
    {
        if(m_joystick_1.color == Color.white)
        {
            m_joystick_1.color = Color.clear;
            m_joystick_2.color = Color.clear;
        }
        else
        {
            m_joystick_1.color = Color.white;
            m_joystick_2.color = Color.white;
        }
    
    }

    IEnumerator StartingLogicEnemies()
    {
        while (m_mechanic_controller.m_instantiate_enemies_routine != null)
        {
            yield return null;
        }
        for(int i=0; i< m_mechanic_controller.m_list_enemies.Count; i++)
        {
            if (m_mechanic_controller.m_list_enemies[i].m_start_logic_coroutine == null)
                    m_mechanic_controller.m_list_enemies[i].StartLogic();
        }

        m_routine_logic_enemies = null;
        yield return null;
    }
    // Update is called once per frame
    private bool is_enemies_stop = true;
    void Update()
    {
        FindObjectOfType<MainCharacterSettings>().is_pass = true;
        if (!is_no_damage)
        {
            for (int i = 0; i < m_mechanic_controller.m_list_enemies.Count; i++)
            {
                m_mechanic_controller.m_list_enemies[i].IsPersonInvincibil = true;
            }
        }

        else
        {
            for (int i = 0; i < m_mechanic_controller.m_list_enemies.Count; i++)
            {
                m_mechanic_controller.m_list_enemies[i].IsPersonInvincibil = false;
            }
        }

        if(Input.GetKeyDown(KeyCode.C))
        {
            BUTTON_InstanceEnemies();
        }
        if (Input.GetKeyDown(KeyCode.S))
        {
            if(is_enemies_stop)
            {
                is_enemies_stop = false;
                BUTTON_StartLogicEnemies();
            }
            else
            {
                is_enemies_stop = true;
                BUTTON_StopLogicEnemies();
                
            }
        }
        if (Input.GetKeyDown(KeyCode.D))
        {
            BUTTON_SwitchDamagePlayerOnOff();
        }
        if (Input.GetKeyDown(KeyCode.K))
        {
            BUTTON_DestroyAllEnemies();
        }
        if (Input.GetKeyDown(KeyCode.G))
        {
            BUTTON_Invincible();
        }
        if (Input.GetKeyDown(KeyCode.R))
        {
            BUTTON_RefreshEnemies();
        }
        if (Input.GetKeyDown(KeyCode.O))
        {
            BUTTON_PausePlayer();
        }
        if (Input.GetKeyDown(KeyCode.I))
        {
            if(!m_inventory.Is_Inventory_Open)
            BUTTON_OpenInventory();
            else
            BUTTON_CloseInventory();
        }
        if (Input.GetKeyDown(KeyCode.Period))
        {
            m_add_scrolls_inventory_btn.onClick?.Invoke();
        }
        if (Input.GetKeyDown(KeyCode.Comma))
        {
            m_add_items_inventory_btn.onClick?.Invoke();
        }
        if (Input.GetKeyDown(KeyCode.B))
        {
            BUTTON_EXPLOSIONS();
        }
        if (Input.GetKeyDown(KeyCode.N))
        {
            BUTTON_EXPLOSIONS_Revert();
        }
        if (Input.GetKeyDown(KeyCode.V))
        {
            BUTTON_VOXEL_EXPLOSION();
        }
     

    }

    public void BUTTON_PausePlayer()
    {
        if(m_player.Is_player_Updating)
        {
            m_player.Is_player_Updating = false;
            m_player.m_my_current_target = null;
        }
        else
        {
            m_player.Is_player_Updating = true;
        }
    }

    public void BUTTON_AddSkill_Roulet()
    {
        GlobalEnum.ActiveAbilities label = m_ability_for_add;
        ActiveAbylityConf conf = m_active_abilitites_resource_configs.m_list_active_abilities.FirstOrDefault(x => x.m_abylity == label);
        if(conf!=null)
        m_calculator.SetListActiveAbilities(conf);
    }

    public void BUTTON_EXPLOSIONS()
    {
        m_list_explisons.ForEach(x => x.Explosion());
    }
    public void BUTTON_EXPLOSIONS_Revert()
    {
        m_list_explisons.ForEach(x => x.Revert());
    }

    private bool is_voxel_revert = true;
    public void BUTTON_VOXEL_EXPLOSION()
    {
        if(is_voxel_revert)
        {
            is_voxel_revert = false;
            m_main_char_deathS.ForEach(x =>
            {
                if (x.gameObject.activeSelf)
                    x.ExplosionPlay(2);
            });
        }
        
        else
        {
            is_voxel_revert = true;
            m_main_char_deathS.ForEach(x =>
            {
                if (x.gameObject.activeSelf)
                    x.ExplosionReversePlay(2);
            });
        }
        BUTTON_KILL_PLAYER();
    }

    public void BUTTON_KILL_PLAYER()
    {
        m_player.IsPersonInvincibil = false;
        m_player.GetDamage(99999,null,null);
    }

}
