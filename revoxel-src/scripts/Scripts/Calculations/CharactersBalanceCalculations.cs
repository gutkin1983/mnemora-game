using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using Zenject;
using System.Linq;
using Model;
using System;
using GameCore.Scripts.Configs.Balance;
using GameCore.Scripts.Configs.Chapters;

public class CharactersBalanceCalculations : MonoBehaviour
{
    [SerializeField] private CharacterBalanceConfig m_character_balance_config;
    [SerializeField] private EnemiesBalanceConfig m_enemies_balance_config;
    [SerializeField] private WeaponBaseConfig m_weapon_base_config;
    [SerializeField] private List<ArmorBaseConfig> m_list_armor_base_configs;
    [SerializeField] private ResourceWeapon m_resource_weapons;
    [SerializeField] private ResourceArmors m_resource_armors;
    [SerializeField] internal PassiveAbylitiesCharacterConfig m_specifications_characters_config;
    [SerializeField] internal Level_UP_Config m_level_up_config;
    [SerializeField] internal SoftCurrencyInflution_Config m_soft_currency_inflation_config;
    [SerializeField] private SpecificationEquipmentConfig m_specification_items_config;

    [Inject] private SkillsBalanceValuesConfig m_skills_balance_values_config;
    
    internal List<ViewSpecificationCharacter> m_list_current_views_scpecifications = new List<ViewSpecificationCharacter>();
    public ModelDataCharacter m_model_player_data = new ModelDataCharacter();
    private GameMechanicController m_game_mechanic_controller;
    private ModelData m_model_saving_data;
    private SaveManager m_save_manager;
    public event Action on_active_skills_change;
    private InventoryController m_inventory_controller;
    private TempLevelCharPanel m_temp_level_char_panel;
    public event Action on_calculations_finished;
    private float m_multiplier_damage_all;
    private float m_multiplier_damage_non_bosses;
    private float m_multiplier_damage_melee;
    private float m_multiplier_damage_range;
    private float m_multiplier_damage_flying;
    private float m_multiplier_damage_turret;
    private float m_multiplier_damage_grenade;

    [Inject]
    private void Initializate(ModelData model_saving, SaveManager save_manager, GameMechanicController mech_cntr, TempLevelCharPanel temp_level_char_panel)
    {
        m_game_mechanic_controller = mech_cntr;
        m_model_saving_data = model_saving;
        m_save_manager = save_manager;
        m_temp_level_char_panel = temp_level_char_panel;
    }
    public void Initialize()
    {
        m_inventory_controller = FindObjectOfType<InventoryController>();
    }

    internal void GetModules()
    {

    }
    private void Awake()
    {
        if(m_model_saving_data!=null)
        {
            Character character = m_model_saving_data.GetCharacter(GlobalEnum.TypeCharacter.character_main);
            SetCurrentCharacterForCalculations(character);
        }
    }

    public void SetCurrentCharacterForCalculations(Character character)
    {
        m_model_player_data.m_current_character = character;
    }

    public void CalculatePlayerModel()
    {
        GlobalEnum.TypeCharacter type_character = m_model_player_data.m_character_id;
        int level_character = m_model_player_data.m_current_character.m_level_character;
        m_model_player_data.m_level_player = level_character;
        CharacteConfig char_conf = m_character_balance_config.m_characters.Find(x => x.m_character == type_character);
        if (char_conf != null)
        {
            ModelWeapon my_weapon = GetCurrentModelWeapon();
            ResetSpecificationsMultipliers();
            m_model_player_data.m_list_specifications_from_items.Clear();
            GenerateEquipmentSpecifications();
            GenerateGlobalSpecifications();
            m_model_player_data.m_my_weapon_model = my_weapon;
            m_model_player_data.damage_person = char_conf.damage + char_conf.damage_d * (level_character - 1);
            m_model_player_data.damage_weapon = CalculateWeaponDamage();
            m_model_player_data.health_summary = (int)((char_conf.health + char_conf.health_d * (level_character - 1))*(1 + m_model_player_data.hp_multiplier)) + CalculateArmorHP() + m_model_player_data.modificator_hp_flat;
            m_model_player_data.damage_summary = (int)((m_model_player_data.damage_person+m_model_player_data.modificator_damage_flat) * (1 + m_multiplier_damage_all) * (1 + m_model_player_data.modificator_damage_percent)) + CalculateWeaponDamage();
            m_model_player_data.damage_summary_non_bosses = (int)((m_model_player_data.damage_person+m_model_player_data.modificator_damage_flat) * (1 + m_multiplier_damage_non_bosses + m_multiplier_damage_all) * (1 + m_model_player_data.modificator_damage_percent)) + CalculateWeaponDamage();
            m_model_player_data.damage_summary_melee = (int)((m_model_player_data.damage_person+m_model_player_data.modificator_damage_flat) * (1 + m_multiplier_damage_melee + m_multiplier_damage_all + m_multiplier_damage_non_bosses) * (1 + m_model_player_data.modificator_damage_percent)) + CalculateWeaponDamage();
            m_model_player_data.damage_summary_range = (int)((m_model_player_data.damage_person+m_model_player_data.modificator_damage_flat) * (1 + m_multiplier_damage_range + m_multiplier_damage_all + m_multiplier_damage_non_bosses) * (1 + m_model_player_data.modificator_damage_percent)) + CalculateWeaponDamage();
            m_model_player_data.damage_summary_flying = (int)((m_model_player_data.damage_person+m_model_player_data.modificator_damage_flat) * (1 + m_multiplier_damage_flying + m_multiplier_damage_all + m_multiplier_damage_non_bosses) * (1 + m_model_player_data.modificator_damage_percent)) + CalculateWeaponDamage();
            m_model_player_data.damage_summary_turret = (int)((m_model_player_data.damage_person+m_model_player_data.modificator_damage_flat) * (1 + m_multiplier_damage_turret + m_multiplier_damage_all + m_multiplier_damage_non_bosses) * (1 + m_model_player_data.modificator_damage_percent)) + CalculateWeaponDamage();
            m_model_player_data.damage_summary_grenader = (int)((m_model_player_data.damage_person+m_model_player_data.modificator_damage_flat) * (1 + m_multiplier_damage_grenade + m_multiplier_damage_all + m_multiplier_damage_non_bosses) * (1 + m_model_player_data.modificator_damage_percent)) + CalculateWeaponDamage();
            m_model_player_data.multiplier_elemental_damage = m_model_player_data.multiplier_elemental_damage;
            m_model_player_data.hp_from_heart_healing = (int)((170 + 0.05f * m_model_player_data.health_summary) * (1+ m_model_player_data.hp_heart_multiplier));
            m_model_player_data.m_character_id = type_character;
            m_model_player_data.atack_speed = my_weapon.atack_speed*(1+ m_model_player_data.atack_speed_multiplier);
            m_model_player_data.bullet_speed = my_weapon.bullet_speed * (1 + m_model_player_data.bullet_speed_multiplier);
            m_model_player_data.upgrade_coin_cost_summary = char_conf.upgrade_coin_cost + char_conf.upgrade_coin_cost_d * (level_character - 1);
            m_model_player_data.upgrade_book_cost_summary = (int)(m_weapon_base_config.blueprint_weapon_cost * Mathf.Pow(level_character, m_weapon_base_config.blueprint_weapon_cost_q));
            CharactersAbilities char_abilities = m_specifications_characters_config.m_list_characters.FirstOrDefault(
       x => x.m_character == m_model_player_data.m_character_id);
            if (char_abilities != null)
            GenerateCharacterSpecification(char_abilities, m_model_player_data.m_level_player);
//            m_model_player_data.m_list_specifications_from_items.ForEach(x => Debug.Log(x.GetStringID()));
            m_model_player_data.m_list_active_abylities = m_model_saving_data.DataGame.m_cleansable_data_player.m_list_active_abilities;
            m_model_player_data.max_ingame_level = char_conf.max_ingame_level;
            on_active_skills_change?.Invoke();
            CalculateReputationLevel();
            //m_model_player_data.m_list_specifications_from_items.ForEach(x => Debug.Log(x.GetStringID()));
        }
        else
            Debug.LogError($"DEBUG ERROR:  CharacteConfig CONFIG for {type_character} NOT EXIST");
        on_calculations_finished?.Invoke();
        //Debug.Log($"HP_PLAYER: {char_conf.health + char_conf.health_d * (level_character - 1)} HP_ARMOR: {CalculateArmorHP()}");
        //Debug.Log($"DPS_PLAYER: {char_conf.damage + char_conf.damage_d * (level_character - 1)} DPS_WEAPON: {CalculateWeaponDamage()}");
        //Debug.Log($"UPGRADE_COIN_COST: {m_model_player_data.upgrade_coin_cost_summary} UPGRADE_BOOK_COST: {m_model_player_data.upgrade_book_cost_summary}");
    }

    public ModelDataEnemy GetModelEnemy(string id_npc, ChapterLevelNpcPowerConfig npcPower)
    {
        ModelDataEnemy data_enemy = new ModelDataEnemy();
        int level_chapter = m_model_saving_data.DataGame.current_chapter;  //PLUG
        EnemyParametres enemy_conf = m_enemies_balance_config.m_enemies_balance.Find(x => x.name.ToString() == id_npc);

        float dmg_multiplier = 1f;
        float hp_multiplier = 1f;

        if (npcPower != null)
        {
            switch (enemy_conf.attack_type)
            {
                case GlobalEnum.Attack_Type_NPC.melee:
                    dmg_multiplier = 1f + npcPower.melee_dmg_bonus / 100f;
                    hp_multiplier = 1f + npcPower.melee_hp_bonus / 100f;
                    break;
                case GlobalEnum.Attack_Type_NPC.range:
                    dmg_multiplier = 1f + npcPower.range_dmg_bonus / 100f;
                    hp_multiplier = 1f + npcPower.range_hp_bonus / 100f;
                    break;
                case GlobalEnum.Attack_Type_NPC.boss:
                    hp_multiplier = 1f + npcPower.boss_hp_bonus / 100f;
                    break;
            }
        }

        if (enemy_conf != null)
        {
            data_enemy.health_summary = (int)((enemy_conf.health + enemy_conf.health_d * (level_chapter - 1))*hp_multiplier);
            data_enemy.damage_summary = (int)((enemy_conf.damage + enemy_conf.damage_d * (level_chapter - 1))*dmg_multiplier);
            data_enemy.bullet_speed = enemy_conf.bullet_speed;
            data_enemy.count_bullet = enemy_conf.count_bullet;
            data_enemy.reload = enemy_conf.reload;
            data_enemy.reload_min = enemy_conf.reload_min;
            data_enemy.reload_max = enemy_conf.reload_max;
            data_enemy.reward_bitcoin_summary = enemy_conf.reward_bitcoin + enemy_conf.reward_bitcoin_d * (level_chapter - 1);
            data_enemy.xp_summary = enemy_conf.xp + enemy_conf.xp_d * (level_chapter - 1);
            data_enemy.reward_equipment_chance = enemy_conf.reward_equipment_chance;
            data_enemy.visual_aiming = enemy_conf.visual_aiming;
            data_enemy.aiming_time = enemy_conf.aiming_time;
            data_enemy.reward_heart_chance = enemy_conf.reward_heart_chance;
            data_enemy.amount_hearts = enemy_conf.amount_hearts;
            data_enemy.no_collision_timer = enemy_conf.no_collision_timer;
            data_enemy.collision_damage = enemy_conf.collision_damage;
            data_enemy.speed_run = enemy_conf.speed_run;
            data_enemy.disable_shake = enemy_conf.shake == "no";
            data_enemy.m_type_enemy = enemy_conf.type;
            data_enemy.m_attack_type_enemy = enemy_conf.attack_type;
            data_enemy.m_value_1 = enemy_conf.value_1;
            data_enemy.m_value_2 = enemy_conf.value_2;
            data_enemy.m_value_3 = enemy_conf.value_3;
            data_enemy.m_value_4 = enemy_conf.value_4;
        }
        else
            Debug.LogError($"DEBUG ERROR : CHARACTER CONFIG {id_npc} NOT EXIST");

        return data_enemy;
    }

    private int CalculateWeaponDamage()
    {
        int damage_weapon = 0;
        // List<ItemSlotAmmunition> list_equipment = m_inventory_controller.GetCurrentEquipment();
        ModelWeapon my_weapon = new ModelWeapon();
        List<ItemSlotAmmunition> list_equipment = GetListCurrentEqipment();
        for (int i = 0; i < list_equipment.Count; i++)
        {
            if (list_equipment[i].m_item_type_ammunition == GlobalEnum.ItemType.weapon)
            {
                my_weapon = GetModelWeapon(list_equipment[i]);
                damage_weapon = my_weapon.damage_weapon;
            }
        }
        return damage_weapon;
    }

    private ModelWeapon GetCurrentModelWeapon()
    {
        // List<ItemSlotAmmunition> list_equipment = m_inventory_controller.GetCurrentEquipment();
        ModelWeapon my_weapon = new ModelWeapon();
        List<ItemSlotAmmunition> list_equipment = GetListCurrentEqipment();
        ItemSlotAmmunition weapon = list_equipment.FirstOrDefault(x => x.m_item_type_ammunition == GlobalEnum.ItemType.weapon);
        if (weapon != null)
        {
            my_weapon = GetModelWeapon(weapon);
        }
        else
            my_weapon = GetEmptyWeapon();
        return my_weapon;
    }

    private int CalculateArmorHP()
    {
        int hp_armor = 0;
        // List<ItemSlotAmmunition> list_equipment = m_inventory_controller.GetCurrentEquipment();
        List<ItemSlotAmmunition> list_equipment = GetListCurrentEqipment();
        for (int i = 0; i < list_equipment.Count; i++)
        {
            if (list_equipment[i].m_item_type_ammunition == GlobalEnum.ItemType.body
                || list_equipment[i].m_item_type_ammunition == GlobalEnum.ItemType.head
                || list_equipment[i].m_item_type_ammunition == GlobalEnum.ItemType.legs)
            {
                hp_armor += GetModelArmor(list_equipment[i]).hp_armor;
            }
        }
        return hp_armor;
    }

    internal ModelWeapon GetModelWeapon(ItemSlotAmmunition weapon_item)
    {
        if (weapon_item.m_id_ammunition_item != GlobalEnum.IDsItemsEquipment.empty)
        {
            ModelWeapon weapon = new ModelWeapon();
            WeaponMultipliersConfig weapon_multipliers_config = m_resource_weapons.m_list_weapon_multipliers_config.FirstOrDefault(x => x.m_weapon_id == weapon_item.m_id_ammunition_item);
            if (m_weapon_base_config != null && weapon_multipliers_config != null)
            {
                weapon.m_id_weapon = weapon_item.m_id_ammunition_item;
                switch (weapon_item.m_rank)
                {
                    case GlobalEnum.RankType.common:
                        weapon.damage_weapon = m_weapon_base_config.common_damage +
                                               m_weapon_base_config.common_damage_d * (weapon_item.m_level_item - 1) +
                                               weapon_item.m_base_deviation + weapon_item.m_level_deviation;
                        weapon.max_level = m_weapon_base_config.common_max_level;
                        weapon.damage_d = m_weapon_base_config.common_damage_d;
                        weapon.term_rank = GetTermLocalizeRank(weapon_item.m_rank);
                        break;
                    case GlobalEnum.RankType.great:
                        weapon.damage_weapon = m_weapon_base_config.great_damage + m_weapon_base_config.great_damage_d * (weapon_item.m_level_item - 1) +
                                               weapon_item.m_base_deviation + weapon_item.m_level_deviation;
                        weapon.max_level = m_weapon_base_config.great_max_level;
                        weapon.damage_d = m_weapon_base_config.great_damage_d;
                        weapon.term_rank = GetTermLocalizeRank(weapon_item.m_rank);
                        break;
                    case GlobalEnum.RankType.rare:
                        weapon.damage_weapon = m_weapon_base_config.rare_damage + m_weapon_base_config.rare_damage_d * (weapon_item.m_level_item - 1) +
                                               weapon_item.m_base_deviation + weapon_item.m_level_deviation;
                        weapon.max_level = m_weapon_base_config.rare_max_level;
                        weapon.damage_d = m_weapon_base_config.rare_damage_d;
                        weapon.term_rank = GetTermLocalizeRank(weapon_item.m_rank);
                        break;
                    case GlobalEnum.RankType.epic:
                        weapon.damage_weapon = m_weapon_base_config.epic_damage + m_weapon_base_config.epic_damage_d * (weapon_item.m_level_item - 1) +
                                               weapon_item.m_base_deviation + weapon_item.m_level_deviation;
                        weapon.max_level = m_weapon_base_config.epic_max_level;
                        weapon.damage_d = m_weapon_base_config.epic_damage_d;
                        weapon.term_rank = GetTermLocalizeRank(weapon_item.m_rank);
                        break;
                    case GlobalEnum.RankType.legend:
                        weapon.damage_weapon = m_weapon_base_config.legend_damage + m_weapon_base_config.legend_damage_d * (weapon_item.m_level_item - 1) +
                                               weapon_item.m_base_deviation + weapon_item.m_level_deviation;
                        weapon.max_level = m_weapon_base_config.legend_max_level;
                        weapon.damage_d = m_weapon_base_config.legend_damage_d;
                        weapon.term_rank = GetTermLocalizeRank(weapon_item.m_rank);
                        break;
                }
                weapon.damage_weapon = (int)(weapon.damage_weapon * weapon_multipliers_config.damage_multiplier);
                weapon.atack_speed = m_weapon_base_config.atack_speed * weapon_multipliers_config.atack_speed_multiplier;
                weapon.blueprint_weapon_cost = (int)(m_weapon_base_config.blueprint_weapon_cost * Mathf.Pow((weapon_item.m_level_item), m_weapon_base_config.blueprint_weapon_cost_q));
                weapon.upgrade_coin_cost = m_weapon_base_config.upgrade_coin_cost + m_weapon_base_config.upgrade_coin_cost_d * (weapon_item.m_level_item - 1);
                weapon.bullet_speed = m_weapon_base_config.bullet_speed * weapon_multipliers_config.bullet_speed_multiplier;
                weapon.chance_critical_damage = weapon_multipliers_config.chance_critical_damage + m_model_player_data.multiplier_critical_chance;
                weapon.damage_boss = weapon_multipliers_config.damage_boss;
                weapon.damage_flying = weapon_multipliers_config.damage_flying;
                weapon.damage_grenader = weapon_multipliers_config.damage_grenader;
                weapon.damage_melee = weapon_multipliers_config.damage_melee;
                weapon.damage_range = weapon_multipliers_config.damage_range;
                weapon.damage_turret = weapon_multipliers_config.damage_turret;
                weapon.multiplier_critical_damage = weapon_multipliers_config.critical_damage_multiplier + m_model_player_data.multiplier_critical_damage;
                weapon.push_type = weapon_multipliers_config.push;
                weapon.term_name_weapon = weapon_multipliers_config.term_name_weapon;
                weapon.term_description_weapon = weapon_multipliers_config.term_description_weapon;
                m_model_player_data.m_list_passive_multipliers_from_weapon.Clear();
                if (weapon.damage_boss != 1)
                    m_model_player_data.m_list_passive_multipliers_from_weapon.Add(CreatePassiveAbylityMultiplierDamage(weapon.damage_boss, GlobalEnum.Type_NPC.boss));
                if (weapon.damage_flying != 1)
                    m_model_player_data.m_list_passive_multipliers_from_weapon.Add(CreatePassiveAbylityMultiplierDamage(weapon.damage_flying, GlobalEnum.Type_NPC.flying));
                if (weapon.damage_grenader != 1)
                    m_model_player_data.m_list_passive_multipliers_from_weapon.Add(CreatePassiveAbylityMultiplierDamage(weapon.damage_grenader, GlobalEnum.Type_NPC.grenade));
                if (weapon.damage_melee != 1)
                    m_model_player_data.m_list_passive_multipliers_from_weapon.Add(CreatePassiveAbylityMultiplierDamage(weapon.damage_melee, GlobalEnum.Type_NPC.melee));
                if (weapon.damage_range != 1)
                    m_model_player_data.m_list_passive_multipliers_from_weapon.Add(CreatePassiveAbylityMultiplierDamage(weapon.damage_range, GlobalEnum.Type_NPC.range));
                if (weapon.damage_turret != 1)
                    m_model_player_data.m_list_passive_multipliers_from_weapon.Add(CreatePassiveAbylityMultiplierDamage(weapon.damage_turret, GlobalEnum.Type_NPC.turret));
                weapon.m_prefab_projectile = weapon_multipliers_config.m_prefab_projectile;
                weapon.m_prefab_fx_shoot = weapon_multipliers_config.m_prefab_fx_shoot;
                weapon.m_multiplier_animation = weapon_multipliers_config.m_multiplier_animation;
                weapon.m_multiplier_speed_animation = weapon_multipliers_config.m_multiplier_speed_animation;
                weapon.m_multiplier_first_shot_speed_animation =
                    weapon_multipliers_config.m_multiplier_first_shot_speed_animation;
                weapon.m_animation_length = weapon_multipliers_config.m_animation_length;
                weapon.specifications = GetCopySpecification(FindSpecificationsItem(weapon_item));
                ModelWeaponAbility model_weapon = new ModelWeaponAbility
                {
                    m_ability_weapon = weapon_multipliers_config.ability_type,
                    m_value_ability_1 = weapon_multipliers_config.ability_value_1,
                    m_value_ability_2 = weapon_multipliers_config.ability_value_2
                };
                weapon.m_unique_weapon_ability = model_weapon;
                weapon.m_can_crit = weapon_multipliers_config.m_can_crit;
                weapon.m_can_multihit = weapon_multipliers_config.m_can_multihit;
            }
            else
            {
                Debug.LogError($"DEBUG ERROR: CONFIGS  WeaponMultipliersConfig {weapon_item.m_id_ammunition_item} or {m_weapon_base_config} NOT EXIST");
            }
            return weapon;
        }
        else return GetEmptyWeapon();
        
    }

    private ModelWeapon GetEmptyWeapon()
    {
        WeaponMultipliersConfig weapon_multipliers_config = m_resource_weapons.m_list_weapon_multipliers_config.FirstOrDefault(x => x.m_weapon_id == GlobalEnum.IDsItemsEquipment.char_main_weapon_default);
        ModelWeapon weapon = new ModelWeapon
        {
            atack_speed = weapon_multipliers_config.atack_speed_multiplier,
            bullet_speed = weapon_multipliers_config.bullet_speed_multiplier,
            m_prefab_projectile = weapon_multipliers_config.m_prefab_projectile,
            m_multiplier_animation = weapon_multipliers_config.m_multiplier_animation,
            m_multiplier_speed_animation = weapon_multipliers_config.m_multiplier_speed_animation,
            m_multiplier_first_shot_speed_animation = weapon_multipliers_config.m_multiplier_first_shot_speed_animation,
            m_animation_length = weapon_multipliers_config.m_animation_length
        };
        return weapon;
    }

    private MultiplierDamageAbyl CreatePassiveAbylityMultiplierDamage(float multiplier, GlobalEnum.Type_NPC type_npc, GlobalEnum.Type_NPC exeption_npc= GlobalEnum.Type_NPC.none)
    {
        MultiplierDamageAbyl abyl_mul_damage = new MultiplierDamageAbyl
        {
            m_multiplier_damage = multiplier,
            specific_enemy_type = type_npc,
            exeption_enemy_type = exeption_npc
        };
        return abyl_mul_damage;
    }

    internal ModelArmor GetModelArmor(ItemSlotAmmunition armor_item)
    {
        if (armor_item.m_id_ammunition_item != GlobalEnum.IDsItemsEquipment.empty)
        {
            ModelArmor armor = new ModelArmor();
            ArmorBaseConfig armor_base_conf = m_list_armor_base_configs.FirstOrDefault(x => x.m_type_armor == armor_item.m_item_type_ammunition);
            ArmorMultipliersConfig armor_multipliers_config = m_resource_armors.m_list_armors.FirstOrDefault(x => x.m_armor_id == armor_item.m_id_ammunition_item);
            if (armor_base_conf != null && armor_multipliers_config != null)
            {
                switch (armor_item.m_rank)
                {
                    case GlobalEnum.RankType.common:
                        armor.hp_armor = armor_base_conf.common_hp + armor_base_conf.common_hp_d * (armor_item.m_level_item - 1) +
                                         armor_item.m_base_deviation + armor_item.m_level_deviation;
                        armor.max_level = armor_base_conf.common_max_level;
                        armor.HP_d = armor_base_conf.common_hp_d;
                        armor.term_rank = GetTermLocalizeRank(armor_item.m_rank);
                        break;
                    case GlobalEnum.RankType.great:
                        armor.hp_armor = armor_base_conf.great_hp + armor_base_conf.great_hp_d * (armor_item.m_level_item - 1) +
                                         armor_item.m_base_deviation + armor_item.m_level_deviation;
                        armor.max_level = armor_base_conf.great_max_level;
                        armor.HP_d = armor_base_conf.great_hp_d;
                        armor.term_rank = GetTermLocalizeRank(armor_item.m_rank);
                        break;
                    case GlobalEnum.RankType.rare:
                        armor.hp_armor = armor_base_conf.rare_hp + armor_base_conf.rare_hp_d * (armor_item.m_level_item - 1) +
                                         armor_item.m_base_deviation + armor_item.m_level_deviation;
                        armor.max_level = armor_base_conf.rare_max_level;
                        armor.HP_d = armor_base_conf.rare_hp_d;
                        armor.term_rank = GetTermLocalizeRank(armor_item.m_rank);
                        break;
                    case GlobalEnum.RankType.epic:
                        armor.hp_armor = armor_base_conf.epic_hp + armor_base_conf.epic_hp_d * (armor_item.m_level_item - 1) +
                                         armor_item.m_base_deviation + armor_item.m_level_deviation;
                        armor.max_level = armor_base_conf.epic_max_level;
                        armor.HP_d = armor_base_conf.epic_hp_d;
                        armor.term_rank = GetTermLocalizeRank(armor_item.m_rank);
                        break;
                    case GlobalEnum.RankType.legend:
                        armor.hp_armor = armor_base_conf.legend_hp + armor_base_conf.legend_hp_d * (armor_item.m_level_item - 1) +
                                         armor_item.m_base_deviation + armor_item.m_level_deviation;
                        armor.max_level = armor_base_conf.legend_max_level;
                        armor.HP_d = armor_base_conf.legend_hp_d;
                        armor.term_rank = GetTermLocalizeRank(armor_item.m_rank);
                        break;
                }
                armor.blueprint_cost = (int)(armor_base_conf.blueprint_cost * Mathf.Pow((armor_item.m_level_item), armor_base_conf.blueprint_cost_q));
                armor.upgrade_coin_cost = armor_base_conf.upgrade_coin_cost + armor_base_conf.upgrade_coin_cost_d * (armor_item.m_level_item - 1);
                armor.term_name_armor = armor_multipliers_config.term_name_armor;
                armor.term_description_armor = armor_multipliers_config.term_description_armor;
                armor.specifications = GetCopySpecification(FindSpecificationsItem(armor_item));
            }
            else
            {
                Debug.LogError($"DEBUG ERROR: ARMOR BASE CONFIG {armor_item.m_id_ammunition_item} OR Armor Multipliers Config {armor_multipliers_config} NOT EXIST");
            }

            return armor;
        }
        else return GetEmptyArmor();
    }

    private string GetTermLocalizeRank(GlobalEnum.RankType rank)
    {
        string term = "";
        switch(rank)
        {
            case GlobalEnum.RankType.common:
                term = "blacksmith_fuse_text_rarity_common";
                break;
            case GlobalEnum.RankType.great:
                term = "blacksmith_fuse_text_rarity_great";
                break;
            case GlobalEnum.RankType.rare:
                term = "blacksmith_fuse_text_rarity_rare";
                break;
            case GlobalEnum.RankType.epic:
                term = "blacksmith_fuse_text_rarity_epic";
                break;
            case GlobalEnum.RankType.legend:
                term = "blacksmith_fuse_text_rarity_legend";
                break;
        }
        return term;
    }

    private ModelArmor GetEmptyArmor()
    {
        ModelArmor armor = new ModelArmor();
        return armor;
    }

    private void GenerateCharacterSpecification(CharactersAbilities characters_abilities, int level_player)
    {
        m_model_player_data.m_list_passive_abylities.Clear();
        m_list_current_views_scpecifications.Clear();
        for (int i = 0; i < characters_abilities.m_list_abylities.Count; i++)
        {
            AbylityCharacterConfig specification = characters_abilities.m_list_abylities[i];
            bool is_lock = true;
            switch (characters_abilities.m_list_abylities[i].m_abylity_type)
            {
                case GlobalEnum.PassiveAbilities.add_damage:
                    AddStatesAbyl add_damage_abyl = new AddStatesAbyl
                    {
                        value_added_states = (int)specification.m_value,
                        m_ability_type = GlobalEnum.PassiveAbilities.add_damage
                    };
                    if (level_player >= specification.m_level_open)
                    {
                        SetListSpecificationsCharacter(add_damage_abyl);
                        is_lock = false;
                    }
                    AddNewViewDataSpecification(is_lock, specification, "character_text_ability_add_attack{VALUE}");
                    break;
                case GlobalEnum.PassiveAbilities.add_damage_multiplier_for_all_non_boss:
                    MultiplierDamageAbyl damage_mult_non_bosses_abyl = new MultiplierDamageAbyl
                    {
                        m_multiplier_damage = specification.m_value,
                        m_ability_type = GlobalEnum.PassiveAbilities.add_damage_multiplier_for_all_non_boss,
                        exeption_enemy_type = GlobalEnum.Type_NPC.boss
                    };
                    if (level_player >= specification.m_level_open)
                    {
                        SetListSpecificationsCharacter(damage_mult_non_bosses_abyl);
                        is_lock = false;
                    }
                    AddNewViewDataSpecification(is_lock, specification, "character_text_ability_multiplier_damage_enemy{VALUE}");
                    break;
                case GlobalEnum.PassiveAbilities.add_hp:
                    AddStatesAbyl add_hp_abyl = new AddStatesAbyl
                    {
                        value_added_states = (int)specification.m_value,
                        m_ability_type = GlobalEnum.PassiveAbilities.add_hp
                    };
                    if (level_player >= specification.m_level_open)
                    {
                        SetListSpecificationsCharacter(add_hp_abyl);
                        is_lock = false;
                    }
                    AddNewViewDataSpecification(is_lock, specification, "character_text_ability_add_health{VALUE}");
                    break;
                case GlobalEnum.PassiveAbilities.running_speed_multiplier:
                    MultiplierStatsAbyl running_speed_multiplier_abyl = new MultiplierStatsAbyl
                    {
                        m_multiplier_states = specification.m_value,
                        m_ability_type = GlobalEnum.PassiveAbilities.running_speed_multiplier,
                    };
                    if (level_player >= specification.m_level_open)
                    {
                        SetListSpecificationsCharacter(running_speed_multiplier_abyl);
                        is_lock = false;
                    }
                    AddNewViewDataSpecification(is_lock, specification, "character_text_ability_multiplier_running_speed{VALUE}");
                    break;
                case GlobalEnum.PassiveAbilities.speed_attack_multiplier:
                    MultiplierStatsAbyl speed_attack_multiplier_abyl = new MultiplierStatsAbyl
                    {
                        m_multiplier_states = specification.m_value,
                        m_ability_type = GlobalEnum.PassiveAbilities.speed_attack_multiplier,
                    };
                    if (level_player >= specification.m_level_open)
                    {
                        SetListSpecificationsCharacter(speed_attack_multiplier_abyl);
                        is_lock = false;
                    }
                    AddNewViewDataSpecification(is_lock, specification, "character_text_ability_multiplier_speed_attack{VALUE}");
                    break;
            }
        }
    }

    private void GenerateEquipmentSpecifications()
    {
        List<ItemSlotAmmunition> list_equipment = GetListCurrentEqipment();
        for (int i = 0; i < list_equipment.Count; i++)
        {
            if (list_equipment[i].m_item_type_ammunition == GlobalEnum.ItemType.body
                || list_equipment[i].m_item_type_ammunition == GlobalEnum.ItemType.head
                || list_equipment[i].m_item_type_ammunition == GlobalEnum.ItemType.legs)
            {
                ModelArmor armor = GetModelArmor(list_equipment[i]);
                if (armor.specifications != null)
                {
                    ModelSpecification model_spec = GetModelSpecification(armor.specifications, list_equipment[i]);
                    foreach (var item in model_spec.m_list_specifications)
                    {
                        if (item.Key != GlobalEnum.SpecificationEquipment.empty)
                        {
                            CheckSpecificationDamage(item.Key, item.Value);
                            EquipmentSpecificationAbyl spec_abyl = new EquipmentSpecificationAbyl
                            {
                                m_specification = item.Key
                            };
                            m_model_player_data.m_list_specifications_from_items.Add(spec_abyl);
                        }
                    }
                }
            }
            else if (list_equipment[i].m_item_type_ammunition == GlobalEnum.ItemType.weapon)
            {
                ModelWeapon weapon = GetModelWeapon(list_equipment[i]);
                if (weapon.specifications != null)
                {
                    ModelSpecification model_spec = GetModelSpecification(weapon.specifications, list_equipment[i]);
                    foreach (var item in model_spec.m_list_specifications)
                    {
                        if (item.Key != GlobalEnum.SpecificationEquipment.empty)
                        {
                            CheckSpecificationDamage(item.Key,item.Value);
                            EquipmentSpecificationAbyl spec_abyl = new EquipmentSpecificationAbyl
                            {
                                m_specification = item.Key
                            };
                            m_model_player_data.m_list_specifications_from_items.Add(spec_abyl);
                        }
                    }
                }
            }
        }
    }
    
    private void GenerateGlobalSpecifications()
    {
        List<ItemSlotAmmunition> list_all_items = GetListCurrentEqipment()
            .Concat(m_inventory_controller.m_inventoryBag.m_list_items_bag).ToList();

        List<ItemSlotAmmunition> list_equipment = new List<ItemSlotAmmunition>();

        foreach (var itemSlotAmmunition in list_all_items)
        {
            if (list_equipment.Any(li => li.m_id_ammunition_item == itemSlotAmmunition.m_id_ammunition_item))
            {
                continue;
            }
            
            list_equipment.Add(list_all_items
                .Where(li => li.m_id_ammunition_item == itemSlotAmmunition.m_id_ammunition_item)
                .OrderByDescending(li => li.m_level_item).First());
        }
        
        for (int i = 0; i < list_equipment.Count; i++)
        {
            if (list_equipment[i].m_item_type_ammunition == GlobalEnum.ItemType.body
                || list_equipment[i].m_item_type_ammunition == GlobalEnum.ItemType.head
                || list_equipment[i].m_item_type_ammunition == GlobalEnum.ItemType.legs)
            {
                ModelArmor armor = GetModelArmor(list_equipment[i]);
                if (armor.specifications != null)
                {
                    ModelSpecification model_spec = GetModelGlobalSpecification(armor.specifications, list_equipment[i]);
                    foreach (var item in model_spec.m_list_specifications)
                    {
                        if (item.Key != GlobalEnum.SpecificationEquipment.empty)
                        {
                            CheckSpecificationDamage(item.Key, item.Value);
                            EquipmentSpecificationAbyl spec_abyl = new EquipmentSpecificationAbyl
                            {
                                m_specification = item.Key
                            };
                            m_model_player_data.m_list_specifications_from_items.Add(spec_abyl);
                        }
                    }
                }
            }
            else if (list_equipment[i].m_item_type_ammunition == GlobalEnum.ItemType.weapon)
            {
                ModelWeapon weapon = GetModelWeapon(list_equipment[i]);
                if (weapon.specifications != null)
                {
                    ModelSpecification model_spec = GetModelGlobalSpecification(weapon.specifications, list_equipment[i]);
                    foreach (var item in model_spec.m_list_specifications)
                    {
                        if (item.Key != GlobalEnum.SpecificationEquipment.empty)
                        {
                            CheckSpecificationDamage(item.Key,item.Value);
                            EquipmentSpecificationAbyl spec_abyl = new EquipmentSpecificationAbyl
                            {
                                m_specification = item.Key
                            };
                            m_model_player_data.m_list_specifications_from_items.Add(spec_abyl);
                        }
                    }
                }
            }
        }
    }

    private void CheckSpecificationDamage(GlobalEnum.SpecificationEquipment id_spec, float value)
    {
        switch (id_spec)
        {
            case GlobalEnum.SpecificationEquipment.specification_damage_to_all:
                m_multiplier_damage_all += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_damage_to_all_except_bosses:
                m_multiplier_damage_non_bosses += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_damage_to_melee:
                m_multiplier_damage_melee += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_damage_to_range:
                m_multiplier_damage_range += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_damage_to_flying:
                m_multiplier_damage_flying += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_damage_to_turret:
                m_multiplier_damage_turret += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_damage_to_grenader:
                m_multiplier_damage_grenade += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_protection_damage:
                m_model_player_data.protection_damage += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_protection_damage_front:
                m_model_player_data.protection_damage_front += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_protection_damage_rear:
                m_model_player_data.protection_damage_rear += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_collision_protection_damage:
                m_model_player_data.protection_damage_collision += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_dodge:
                m_model_player_data.chance_dodge_attack += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_critical_damage:
                m_model_player_data.multiplier_critical_damage += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_chance_critical_damage:
                m_model_player_data.multiplier_critical_chance += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_speed_atack:
                m_model_player_data.atack_speed_multiplier += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_speed_bullet:
                m_model_player_data.bullet_speed_multiplier += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_hp:
                m_model_player_data.hp_multiplier += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_healing_hearts:
                m_model_player_data.hp_heart_multiplier += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_return_damage:
                m_model_player_data.return_damage_multiplier += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_gain_exp:
                m_model_player_data.gain_exp_multiplier += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_blaze_damage:
                m_model_player_data.blaze_specification = true;
                break;
            case GlobalEnum.SpecificationEquipment.specification_bolt_damage:
                m_model_player_data.bolt_specification = true;
                break;
            case GlobalEnum.SpecificationEquipment.specification_poison_damage:
                m_model_player_data.poison_specification = true;
                break;
            case GlobalEnum.SpecificationEquipment.specification_damage_elemental:
                m_model_player_data.multiplier_elemental_damage += value;
                break;
                
            case GlobalEnum.SpecificationEquipment.specification_protection_damage_melee:
                m_model_player_data.protection_damage_melee += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_protection_damage_range:
                m_model_player_data.protection_damage_range += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_damage_modificator_flat:
                m_model_player_data.modificator_damage_flat += (int)value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_damage_modificator_percent:
                m_model_player_data.modificator_damage_percent += value;
                break;
            case GlobalEnum.SpecificationEquipment.specification_hp_flat:
                m_model_player_data.modificator_hp_flat += (int)value;
                break;
        }
    }

    private void ResetSpecificationsMultipliers()
    {
        m_multiplier_damage_all = 0;
        m_multiplier_damage_non_bosses = 0;
        m_multiplier_damage_melee = 0;
        m_multiplier_damage_range = 0;
        m_multiplier_damage_flying = 0;
        m_multiplier_damage_turret = 0;
        m_multiplier_damage_grenade = 0;
        m_model_player_data.protection_damage = 0;
        m_model_player_data.protection_damage_front = 0;
        m_model_player_data.protection_damage_rear = 0;
        m_model_player_data.protection_damage_collision = 0;
        m_model_player_data.protection_damage_melee = 0;
        m_model_player_data.protection_damage_range = 0;
        m_model_player_data.chance_dodge_attack = 0;
        m_model_player_data.multiplier_critical_damage = 0;
        m_model_player_data.multiplier_critical_chance = 0;
        m_model_player_data.bullet_speed_multiplier = 0;
        m_model_player_data.atack_speed_multiplier = 0;
        m_model_player_data.hp_multiplier = 0;
        m_model_player_data.hp_heart_multiplier = 0;
        m_model_player_data.return_damage_multiplier = 0;
        m_model_player_data.gain_exp_multiplier = 0;
        m_model_player_data.blaze_specification = false;
        m_model_player_data.bolt_specification = false;
        m_model_player_data.poison_specification = false;
        m_model_player_data.multiplier_elemental_damage = 0f;
        m_model_player_data.modificator_damage_flat = 0;
        m_model_player_data.modificator_damage_percent = 0f;
        m_model_player_data.modificator_hp_flat = 0;
    }

    private void AddNewViewDataSpecification(bool is_lock, AbylityCharacterConfig specification, string term_specification)
    {
        ViewSpecificationCharacter spec_view = new ViewSpecificationCharacter
        {
            m_is_lock = is_lock,
            m_param_level = specification.m_level_open.ToString(),
            m_param_specification = specification.m_value.ToString(),
            m_term_specification = term_specification
        };
        m_list_current_views_scpecifications.Add(spec_view);
    }

    private void SetListSpecificationsCharacter(PassiveAbyl specification)
    {
        m_model_player_data.m_list_passive_abylities.Add(specification);
    }

    internal void SetListActiveAbilities(ActiveAbylityConf ability_conf)
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.character_skill_add);
        switch (ability_conf.m_type_ability)
        {
            case GlobalEnum.TypeActiveAbility.buffs:
                AbylityBufs buff = new AbylityBufs
                {
                    m_type_ability = ability_conf.m_abylity,
                    is_this_skill_stack = ability_conf.is_this_skill_stack,
                    m_id_string = ability_conf.m_abylity.ToString(),
                    m_class_ability = GlobalEnum.TypeActiveAbility.buffs
                };
                m_model_player_data.m_list_active_abylities.Add(buff);
                break;
            case GlobalEnum.TypeActiveAbility.on_weapon:
                AbylityProjectiles projectile = new AbylityProjectiles
                {
                    m_type_ability = ability_conf.m_abylity,
                    is_this_skill_stack = ability_conf.is_this_skill_stack,
                    m_id_string = ability_conf.m_abylity.ToString(),
                    m_class_ability = GlobalEnum.TypeActiveAbility.on_weapon
                };
                m_model_player_data.m_list_active_abylities.Add(projectile);
                break;
            case GlobalEnum.TypeActiveAbility.heal:
                AbylityBufs heal= new AbylityBufs
                {
                    m_type_ability = ability_conf.m_abylity,
                    is_this_skill_stack = ability_conf.is_this_skill_stack,
                    m_id_string = ability_conf.m_abylity.ToString(),
                    m_class_ability = GlobalEnum.TypeActiveAbility.heal
                };
                m_model_player_data.m_list_active_abylities.Add(heal);
                break;
        }
        on_active_skills_change?.Invoke();
        m_model_saving_data.DataGame.m_cleansable_data_player.m_list_active_abilities = m_model_player_data.m_list_active_abylities;
        m_save_manager.SaveData();
    }

    private List<ItemSlotAmmunition> GetListCurrentEqipment()
    {
        return m_inventory_controller.GetListCurrentEqipment();
    }

    internal void CalculateReputationLevel()
    {
        bool is_finished = false;
        while(!is_finished)
        {
            var current_level_reputation = m_model_saving_data.GetItem<ReputationLevel>();
            int current_xp = m_model_saving_data.DataGame.summary_xp_current;
            int needed_xp_next_level = CalculateRequiredXP();
            if (current_xp >= needed_xp_next_level)
            {
                m_model_saving_data.DataGame.summary_xp_current -= needed_xp_next_level;
                current_level_reputation.Value += 1;
                m_save_manager.SaveData();
            }
            else is_finished = true;
        }             
    }

    internal int CalculateRequiredXP()
    {
        var current_level_reputation = m_model_saving_data.GetItem<ReputationLevel>();
        int needed_xp_next_level = m_level_up_config.total_xp;
        needed_xp_next_level = (int)(m_level_up_config.total_xp * (Mathf.Pow(m_level_up_config.q_step, current_level_reputation.Value) +
        Mathf.Pow(current_level_reputation.Value, m_level_up_config.t_step))) - (int)(m_level_up_config.total_xp * (Mathf.Pow(m_level_up_config.q_step, current_level_reputation.Value - 1) +
        Mathf.Pow(current_level_reputation.Value - 1, m_level_up_config.t_step)));
        return needed_xp_next_level;
    }

    internal IEnumerator CalculateTempLevelChar(Action on_finish = null)
    {
        bool is_finished = false;
        while (!is_finished)
        {
            var current_temp_level_char = m_model_saving_data.GetItem<TemporaryLevelCharacter>();
            int current_xp = m_model_saving_data.DataGame.m_cleansable_data_player.m_temporary_xp_reward;
            int needed_xp_next_level = CalculateRequiredTempXP();
//            Debug.Log($"LEVEL {current_temp_level_char.Value} LEVEL NEED {needed_xp_next_level} HAVE {current_xp}");
            if (current_xp >= needed_xp_next_level && current_temp_level_char.Value < m_model_player_data.max_ingame_level)
            {
//                Debug.Log(current_temp_level_char.Value);
                current_temp_level_char.Value += 1;
                m_save_manager.SaveData();
                is_finished = true;
                yield return new WaitForEndOfFrame();
            }
            else
            {
                //Debug.Log(current_temp_level_char.Value);
                if(current_temp_level_char.Value < m_model_player_data.max_ingame_level)
                {
                    m_temp_level_char_panel.AnimatedCounter(current_temp_level_char.Value, true);
                    m_save_manager.SaveData();
                    is_finished = true;
                    yield return new WaitForEndOfFrame();
                }
                else
                {
                    is_finished = true;
                }
              
            }
            yield return null;
        }
        on_finish?.Invoke();
        yield return null;
    }

    internal int CalculateRequiredTempXP(int offset_level = 0)
    {
        var current_temp_level_char = m_model_saving_data.GetItem<TemporaryLevelCharacter>();
        int current_chapter = m_model_saving_data.DataGame.current_chapter;
        int needed_xp_next_level = m_level_up_config.on_chapter_xp;

        needed_xp_next_level = (int)((m_level_up_config.on_chapter_xp + m_level_up_config.d_on_chapter_xp * (current_chapter - 1)) *
            Mathf.Pow(m_level_up_config.q_per_level, current_temp_level_char.Value - offset_level));
        return needed_xp_next_level;
    }

    internal int GetCurrentXP()
    {
       return m_model_saving_data.DataGame.m_cleansable_data_player.m_temporary_xp_reward;
    }

    internal int GetAttackCharacterForLevel(int level_character)
    {
        GlobalEnum.TypeCharacter type_character = m_model_player_data.m_character_id;
        CharacteConfig char_conf = m_character_balance_config.m_characters.Find(x => x.m_character == type_character);
        return char_conf.damage + char_conf.damage_d * (level_character - 1) + CalculateWeaponDamage();
    }

    internal int GetHealthCharacterForLevel(int level_character)
    {
        GlobalEnum.TypeCharacter type_character = m_model_player_data.m_character_id;
        CharacteConfig char_conf = m_character_balance_config.m_characters.Find(x => x.m_character == type_character);
        return char_conf.health + char_conf.health_d * (level_character - 1) + CalculateArmorHP();
    }
    internal ModelCurrencyBalance GetModelCurrencyBalance()
    {
        int last_chapter_unlock = m_model_saving_data.DataGame.current_chapter;
        int base_count = m_soft_currency_inflation_config.base_value + m_soft_currency_inflation_config.d_inflation * (last_chapter_unlock - 1);
        ModelCurrencyBalance model_currency = new ModelCurrencyBalance
        {
            m_wheel_of_luck_small_count = (int)(m_soft_currency_inflation_config.m_wheel_of_luck_small * base_count),
            m_wheel_of_luck_medium_count = (int)(m_soft_currency_inflation_config.m_wheel_of_luck_medium * base_count),
            m_wheel_of_luck_large_count = (int)(m_soft_currency_inflation_config.m_wheel_of_luck_large * base_count),
            m_inapp_5h_count = (int)(m_soft_currency_inflation_config.m_inapp_5h * base_count),
            m_inapp_24h_count = (int)(m_soft_currency_inflation_config.m_inapp_24h * base_count),
            m_inapp_72h_count = (int)(m_soft_currency_inflation_config.m_inapp_72h * base_count),
            m_lucky_pack_count = (int)(m_soft_currency_inflation_config.m_lucky_pack * base_count)
        };
        return model_currency;
    }
    
    internal int GetItemBaseDeviation(GlobalEnum.ItemType itemType, GlobalEnum.RankType rankType)
    {
        if (itemType == GlobalEnum.ItemType.weapon)
        {
            switch (rankType)
            {
                case GlobalEnum.RankType.common:
                    return m_weapon_base_config.common_damage_deviation;
                case GlobalEnum.RankType.great:
                    return m_weapon_base_config.great_damage_deviation;
                case GlobalEnum.RankType.rare:
                    return m_weapon_base_config.rare_damage_deviation;
                case GlobalEnum.RankType.epic:
                    return m_weapon_base_config.epic_damage_deviation;
                case GlobalEnum.RankType.legend:
                    return m_weapon_base_config.legend_damage_deviation;
            }
        }
        else if (itemType == GlobalEnum.ItemType.body || 
                 itemType == GlobalEnum.ItemType.head ||
                 itemType == GlobalEnum.ItemType.legs)
        {
            var base_config =
                m_list_armor_base_configs.First(bc => bc.m_type_armor == itemType);
            
            switch (rankType)
            {
                case GlobalEnum.RankType.common:
                    return base_config.common_hp_deviation;
                case GlobalEnum.RankType.great:
                    return base_config.great_hp_deviation;
                case GlobalEnum.RankType.rare:
                    return base_config.rare_hp_deviation;
                case GlobalEnum.RankType.epic:
                    return base_config.epic_hp_deviation;
                case GlobalEnum.RankType.legend:
                    return base_config.legend_hp_deviation;
            }
        }

        return 0;
    }

    internal int GetItemBaseDeviation(ItemSlotAmmunition itemSlotAmmunition)
    {
        return GetItemBaseDeviation(itemSlotAmmunition.m_item_type_ammunition, itemSlotAmmunition.m_rank);
    }
    
    internal int GetItemLevelDeviation(ItemSlotAmmunition itemSlotAmmunition)
    {
        if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.weapon)
        {
            switch (itemSlotAmmunition.m_rank)
            {
                case GlobalEnum.RankType.common:
                    return m_weapon_base_config.common_damage_d_deviation;
                case GlobalEnum.RankType.great:
                    return m_weapon_base_config.great_damage_d_deviation;
                case GlobalEnum.RankType.rare:
                    return m_weapon_base_config.rare_damage_d_deviation;
                case GlobalEnum.RankType.epic:
                    return m_weapon_base_config.epic_damage_d_deviation;
                case GlobalEnum.RankType.legend:
                    return m_weapon_base_config.legend_damage_d_deviation;
            }
        }
        else if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.body || 
                 itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.head ||
                 itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.legs)
        {
            var base_config =
                m_list_armor_base_configs.First(bc => bc.m_type_armor == itemSlotAmmunition.m_item_type_ammunition);
            
            switch (itemSlotAmmunition.m_rank)
            {
                case GlobalEnum.RankType.common:
                    return base_config.common_hp_d_deviation;
                case GlobalEnum.RankType.great:
                    return base_config.great_hp_d_deviation;
                case GlobalEnum.RankType.rare:
                    return base_config.rare_hp_d_deviation;
                case GlobalEnum.RankType.epic:
                    return base_config.epic_hp_d_deviation;
                case GlobalEnum.RankType.legend:
                    return base_config.legend_hp_d_deviation;
            }
        }

        return 0;
    }

    private SpecificationItem FindSpecificationsItem(ItemSlotAmmunition item)
    {
        SpecificationItem spec = m_specification_items_config.m_specifications_equipment.FirstOrDefault(x => x.equipment_item == item.m_id_ammunition_item);
        return spec;
    }

    private SpecificationItem GetCopySpecification(SpecificationItem original)
    {
        SpecificationItem spec = new SpecificationItem
        {
            common_specification_type = original.common_specification_type,
            common_specification_value = original.common_specification_value,
            great_specification_type = original.great_specification_type,
            great_specification_value = original.great_specification_value,
            rare_specification_type = original.rare_specification_type,
            rare_specification_value = original.rare_specification_value,
            epic_specification_type = original.epic_specification_type,
            epic_specification_value = original.epic_specification_value,
            global_specification_1 = original.global_specification_1,
            global_specification_level_1 = original.global_specification_level_1,
            global_specification_value_1 = original.global_specification_value_1,
            global_specification_2 = original.global_specification_2,
            global_specification_level_2 = original.global_specification_level_2,
            global_specification_value_2 = original.global_specification_value_2,
            equipment_item = original.equipment_item
        };
        return spec;    
    }

    private ModelSpecification GetModelSpecification(SpecificationItem spec_item, ItemSlotAmmunition item)
    {
        ModelSpecification model_spec = new ModelSpecification();
        switch(item.m_rank)
        {
            case GlobalEnum.RankType.common:
                AddSpecificationFromConfig(spec_item.common_specification_type, spec_item.common_specification_value, model_spec);
                break;
            case GlobalEnum.RankType.great:
                AddSpecificationFromConfig(spec_item.common_specification_type, spec_item.common_specification_value, model_spec);
                AddSpecificationFromConfig(spec_item.great_specification_type, spec_item.great_specification_value, model_spec);
                break;
            case GlobalEnum.RankType.rare:
                AddSpecificationFromConfig(spec_item.common_specification_type, spec_item.common_specification_value, model_spec);
                AddSpecificationFromConfig(spec_item.great_specification_type, spec_item.great_specification_value, model_spec);
                AddSpecificationFromConfig(spec_item.rare_specification_type, spec_item.rare_specification_value, model_spec);
                break;
            case GlobalEnum.RankType.epic:
                AddSpecificationFromConfig(spec_item.common_specification_type, spec_item.common_specification_value, model_spec);
                AddSpecificationFromConfig(spec_item.great_specification_type, spec_item.great_specification_value, model_spec);
                AddSpecificationFromConfig(spec_item.rare_specification_type, spec_item.rare_specification_value, model_spec);
                AddSpecificationFromConfig(spec_item.epic_specification_type, spec_item.epic_specification_value, model_spec);
                break;
            case GlobalEnum.RankType.legend:
                AddSpecificationFromConfig(spec_item.common_specification_type, spec_item.common_specification_value, model_spec);
                AddSpecificationFromConfig(spec_item.great_specification_type, spec_item.great_specification_value, model_spec);
                AddSpecificationFromConfig(spec_item.rare_specification_type, spec_item.rare_specification_value, model_spec);
                AddSpecificationFromConfig(spec_item.epic_specification_type, spec_item.epic_specification_value, model_spec);
                break;
        }
        return model_spec;
    }
    
    private ModelSpecification GetModelGlobalSpecification(SpecificationItem spec_item, ItemSlotAmmunition item)
    {
        ModelSpecification model_spec = new ModelSpecification();
        if (item.m_level_item >= spec_item.global_specification_level_1)
        {
            AddSpecificationFromConfig(spec_item.global_specification_1, spec_item.global_specification_value_1, model_spec);
        }
        if (item.m_level_item >= spec_item.global_specification_level_2)
        {
            AddSpecificationFromConfig(spec_item.global_specification_2, spec_item.global_specification_value_2, model_spec);
        }
        return model_spec;
    }

    private void AddSpecificationFromConfig(GlobalEnum.SpecificationEquipment spec_id,float value, ModelSpecification model_spec)
    {
        if (spec_id != GlobalEnum.SpecificationEquipment.empty)
            model_spec.m_list_specifications.Add(spec_id, value);
    }
}

public class ModelDataCharacter: ModelCommon
{
    public GlobalEnum.TypeCharacter m_character_id;
    public Character m_current_character;
    public int m_level_player;
    public int damage_summary;
    public int damage_summary_non_bosses;
    public int damage_summary_melee;
    public int damage_summary_range;
    public int damage_summary_flying;
    public int damage_summary_turret;
    public int damage_summary_grenader;
    public int damage_person;
    public int damage_weapon;
    public int health_summary;
    public float bullet_speed;
    public float atack_speed;
    public int upgrade_coin_cost_summary;
    public int upgrade_book_cost_summary;
    public int hp_from_heart_healing;
    public ModelWeapon m_my_weapon_model;
    public ModelWeapon m_my_head_armor_model;
    public ModelWeapon m_my_body_armor_model;
    public ModelWeapon m_my_legs_armor_model;
    public List<PassiveAbyl> m_list_passive_multipliers_from_weapon = new List<PassiveAbyl>();
    public List<PassiveAbyl> m_list_passive_abylities = new List<PassiveAbyl>();
    public List<PassiveAbyl> m_list_specifications_from_items = new List<PassiveAbyl>();
    public List<ActiveAbylity> m_list_active_abylities = new List<ActiveAbylity>();
    public int max_ingame_level = 11;
    public float protection_damage = 0;
    public float protection_damage_front = 0;
    public float protection_damage_rear = 0;
    public float protection_damage_collision = 0;
    public float protection_damage_melee = 0;
    public float protection_damage_range = 0;
    public float chance_dodge_attack = 0;
    public float multiplier_critical_damage = 0;
    public float multiplier_critical_chance = 0;
    public float bullet_speed_multiplier = 0;
    public float atack_speed_multiplier = 0;
    public float hp_multiplier = 0;
    public float hp_heart_multiplier = 0;
    public float return_damage_multiplier = 0;
    public float gain_exp_multiplier = 0;
    public bool blaze_specification = false;
    public bool bolt_specification = false;
    public bool poison_specification = false;
    public float multiplier_elemental_damage = 0f;
    public int modificator_damage_flat = 0;
    public float modificator_damage_percent = 0f;
    public int modificator_hp_flat = 0;
}

public class ModelDataEnemy: ModelCommon
{
    public GlobalEnum.Type_NPC m_type_enemy;
    public GlobalEnum.Attack_Type_NPC m_attack_type_enemy;
    public int damage_summary;
    public int health_summary;
    public float reload;
    public float reload_min;
    public float reload_max;
    public float bullet_speed;
    public int count_bullet;
    public float aiming_time;
    public string visual_aiming;
    public int reward_bitcoin_summary;
    public float reward_equipment_chance;
    public int xp_summary;
    public float reward_heart_chance;
    public int amount_hearts;
    public int collision_damage;
    public float no_collision_timer;
    public float speed_run;
    public bool disable_shake;
    public float m_value_1;
    public float m_value_2;
    public float m_value_3;
    public float m_value_4;
}

public class ModelWeapon
{
    public GlobalEnum.IDsItemsEquipment m_id_weapon;
    public int damage_weapon = 0;
    public int max_level = 0;
    public float bullet_speed =0;
    public float atack_speed = 0;
    public int upgrade_coin_cost = 0;
    public int blueprint_weapon_cost = 0;
    public GlobalEnum.ProjectilePushType push_type;
    public float damage_range = 0;
    public float damage_melee = 0;
    public float damage_flying = 0;
    public float damage_turret = 0;
    public float damage_grenader = 0;
    public float damage_boss = 0;
    public float chance_critical_damage = 0;
    public float multiplier_critical_damage = 0;
    public string term_name_weapon;
    public string term_description_weapon;
    public string term_rank;
    public int damage_d =0;
    public GameObject m_prefab_projectile;
    public GameObject m_prefab_fx_shoot;
    public float m_animation_length;
    public float m_multiplier_animation;
    public float m_multiplier_speed_animation;
    public float m_multiplier_first_shot_speed_animation;
    public SpecificationItem specifications;
    public ModelWeaponAbility m_unique_weapon_ability;
    public bool m_can_crit = true;
    public bool m_can_multihit = true;
}

public class ModelArmor
{
    public int hp_armor = 0;
    public int max_level = 0;
    public int upgrade_coin_cost = 0;
    public int blueprint_cost = 0;
    public string term_name_armor;
    public string term_description_armor;
    public string term_rank;
    public int HP_d = 0;
    public SpecificationItem specifications;
}

public class ViewSpecificationCharacter
{
    public string m_term_specification;
    public string m_param_specification;
    public string m_param_level;
    public bool m_is_lock = true;
}

public class ModelCurrencyBalance
{
    public int m_inapp_5h_count;
    public int m_inapp_24h_count;
    public int m_inapp_72h_count;
    public float m_wheel_of_luck_small_count;
    public float m_wheel_of_luck_medium_count;
    public float m_wheel_of_luck_large_count;
    public float m_lucky_pack_count;
}

public class ModelCommon
{

}

public class ModelSpecification
{
    public GlobalEnum.IDsItemsEquipment equipment_item;
    public Dictionary<GlobalEnum.SpecificationEquipment, float> m_list_specifications = new Dictionary<GlobalEnum.SpecificationEquipment, float>();
}

public class ModelWeaponAbility
{
    public GlobalEnum.AbilityAttackWeapon m_ability_weapon;
    public float m_value_ability_1;
    public float m_value_ability_2;
}
