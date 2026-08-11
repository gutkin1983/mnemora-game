using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System.Linq;
using UnityEngine.UI;
using TMPro;
using System;

public enum DebugSkillsOnEnemy
{
    ____1,
    ____2,
    ____3,
    ____4,
    ____5,
    ____6,
    ____7,
    ____8,
    ____9,
    ____10,
    ____11,
    ____12,
    ____13,
    ____14,
    skill_bolt,
    ____15,
    skill_poison,
    skill_blaze,
    ____16,
    ____17,
    ____18,
    ____19,
    skill_death_bomb,
    skill_death_bolt,
    ____20,
    empty
}
public enum Weapons
{
    none,
    char_main_weapon_bow,
    char_main_weapon_crossbow,
    char_main_weapon_pistol,
    char_main_weapon_sniper_rifle,
    char_main_weapon_plasmagun,
    char_main_weapon_rocket_launcher
    
}
public class ControllerRoomNPC : MonoBehaviour
{
    [SerializeField] GameObject m_debug_canvas;
    [SerializeField] GameMechanicController mech_cntr;
    List<NPC_Develop> m_list_npc = new List<NPC_Develop>();
    [SerializeField] CharactersBalanceCalculations m_calculator_parametres;
    [SerializeField] LevelMap map;
    [SerializeField] Dropdown m_skills_dropdown;
    [SerializeField] Dropdown m_weapons_dropdown;
    [SerializeField] ResourceActiveAbilities m_config_skills;
    [SerializeField] List<WeaponMultipliersConfig> m_list_weapons;
    [SerializeField] MainCharacter m_player;
    [SerializeField] Slider m_rotate_slider;
    [SerializeField] VoxelExplosion m_vox_explos_prefab;
    [SerializeField] VoxelExplosion m_vox_explos_take_damage_prefab;
    private bool is_init;
    private void Awake()
    {
        EnemyObject[] massive = FindObjectsOfType<EnemyObject>();
        mech_cntr.RegisterNewPropBlock();
        for (int i=0; i< massive.Length;i++)
        {
            NPC_Develop npc = massive[i].gameObject.AddComponent<NPC_Develop>();
            m_list_npc.Add(npc);
            npc.Configure(mech_cntr, m_calculator_parametres,map, m_player, m_vox_explos_prefab, m_vox_explos_take_damage_prefab);
        }
        InitDropDownsDEBUG();
        InitDropDownsWeaponsDEBUG();
        is_init = true;
        MainCharacterSettings settings = FindObjectOfType<MainCharacterSettings>();
        settings.on_finish_init += Init;
        settings.is_pass = true;
    }

    public void Init()
    {
        EnemyObject[] massive = FindObjectsOfType<EnemyObject>();
        for (int i = 0; i < massive.Length; i++)
        {
            NPC_Develop npc = massive[i].gameObject.AddComponent<NPC_Develop>();
            m_list_npc.Add(npc);
            npc.Configure(mech_cntr, m_calculator_parametres, map, m_player,m_vox_explos_prefab,m_vox_explos_take_damage_prefab);
        }
    }

    private void InitDropDownsDEBUG()
    {
        string[] names = Enum.GetNames(typeof(DebugSkillsOnEnemy));
        List<string> names_list = new List<string>(names);
        m_skills_dropdown.ClearOptions();
        m_skills_dropdown.AddOptions(names_list);
    }

    private void InitDropDownsWeaponsDEBUG()
    {
        string[] names = Enum.GetNames(typeof(Weapons));
        List<string> names_list = new List<string>(names);
        m_weapons_dropdown.ClearOptions();
        m_weapons_dropdown.AddOptions(names_list);
    }

    private void Update()
    {
        if(Input.GetKeyDown(KeyCode.Space))
        {
            if(!m_debug_canvas.activeSelf)
            m_debug_canvas.SetActive(true);
            else
                m_debug_canvas.SetActive(false);
        }
        if(is_init)
        {
            m_list_npc.ForEach(x => x.m_enemy_this.transform.rotation = Quaternion.Euler(0, m_rotate_slider.value, 0));
        }

    }

    public void Shoot()
    {
        m_list_npc.ForEach(x => x.Shoot());
    }

    public void Run()
    {
        m_list_npc.ForEach(x => x.Run());
    }
    public void Idle()
    {
        m_list_npc.ForEach(x => x.Idle());
    }
   

    public void GeDamage()
    {
        int current_drop = m_weapons_dropdown.value;
        m_list_npc.ForEach(x =>
        {
            WeaponMultipliersConfig conf = m_list_weapons.FirstOrDefault(y => y.m_weapon_id.ToString() == m_weapons_dropdown.options[current_drop].text);
            x.GeDamage(conf);
        });
    }
    public void Death()
    {
        m_list_npc.ForEach(x => x.Death());
    }

    public void Resp()
    {
        m_list_npc.ForEach(x => x.Resp());
    }

    LastingEffect my_effect_current;
    public void SkillEffect()
    {
        m_list_npc.ForEach(x =>
        {
            GlobalEnum.ActiveAbilities label = (GlobalEnum.ActiveAbilities)Enum.GetValues(typeof(DebugSkillsOnEnemy)).GetValue(m_skills_dropdown.value);
            ActiveAbylityConf conf = m_config_skills.m_list_active_abilities.FirstOrDefault(y => y.m_abylity == label);
            my_effect_current = new LastingEffect
            {
                m_fx_effect_1 = conf.m_fx_this_ability,
            };
            x.GiveEffect(my_effect_current);
        });
    }
}
