using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class GlobalEnum
{
  public enum TypeRangeAttack
    {
        milly,
        low_range,
        meduim_range,
        hard_range
    }

    public enum LayersCollsion
    {
        defaul=0,
        transparentFX=1,
        ignore_raycast=2,
        water=4,
        UI=5,
        Enemies=8,
        Walls=9,
        Player=10,
        ignore_dinamyc_collision = 13,
        inventory = 15,
        inventory_pop_up = 16,
        main_panels = 17
    }

    public enum TypeCollision
    {
        simple,
        wall_reflection,
        enemy_reflection
    }

    public enum ProjecttileEffects
    {
        empty,
        _freeze,
        _bolt,
        _poison,
        _blaze,
        _piercing_shot,
        _ricochet,
        _bloodthirst,
        _bouncy_wall,
        _chilling_blast,
        _death_bomb,
        _death_bolt,
        _critical_death,
        _aoe_damage,
        _stack_damage,
        _barrel_death_bolt,
        _barrel_death_blaze,
        _barrel_death_poison
    }

    public enum TypeTarget
    {
        player,
        enemy
    }
    public enum RankType
    {
        common,
        great,
        rare,
        epic,
        legend
    }

    public enum IDs_NPC
    {
        empty,
        enemy_range_terminator,
        enemy_grenader_chappie,
        enemy_turret_gatling,
        enemy_boss_de902,
        enemy_boss_yakuza_kimono_black,
        angel_matrix_heal,
        angel_battle_master,
        enemy_melee_bucket,
        enemy_flying_drone,
        enemy_boss_tank,
        enemy_boss_spider,
        enemy_boss_small_spider,
        enemy_boss_yakuza_kimono_white,
        enemy_boss_yakuza_punk_green,
        enemy_boss_flying_tv,
        assistant_matrix_of_luck,
        enemy_rage_melee_bucket,
        enemy_rage_range_terminator,
        enemy_rage_flying_drone,
        enemy_rage_turret_gatling,
        enemy_rage_grenader_chappie,
        enemy_rage_boss_tank,
        enemy_rage_boss_flying_tv,
        enemy_rage_boss_spider,
        enemy_rage_boss_small_spider,
        enemy_rage_boss_yakuza_kimono_black,
        enemy_rage_boss_yakuza_kimono_white,
        enemy_rage_boss_yakuza_punk_green,
        enemy_rage_boss_de902,
        enemy_speed_melee_bucket,
        enemy_speed_range_terminator,
        enemy_speed_flying_drone,
        enemy_speed_turret_gatling,
        enemy_speed_grenader_chappie,
        enemy_speed_boss_tank,
        enemy_speed_boss_flying_tv,
        enemy_speed_boss_spider,
        enemy_speed_boss_small_spider,
        enemy_speed_boss_yakuza_kimono_black,
        enemy_speed_boss_yakuza_kimono_white,
        enemy_speed_boss_yakuza_punk_green,
        enemy_speed_boss_de902,
        enemy_heavy_melee_bucket,
        enemy_heavy_range_terminator,
        enemy_heavy_flying_drone,
        enemy_heavy_turret_gatling,
        enemy_heavy_grenader_chappie,
        enemy_heavy_boss_tank,
        enemy_heavy_boss_flying_tv,
        enemy_heavy_boss_spider,
        enemy_heavy_boss_small_spider,
        enemy_heavy_boss_yakuza_kimono_black,
        enemy_heavy_boss_yakuza_kimono_white,
        enemy_heavy_boss_yakuza_punk_green,
        enemy_heavy_boss_de902,
        enemy_avg_melee_bucket,
        enemy_avg_range_terminator,
        enemy_avg_flying_drone,
        enemy_avg_turret_gatling,
        enemy_avg_grenader_chappie,
        enemy_avg_boss_tank,
        enemy_avg_boss_flying_tv,
        enemy_avg_boss_spider,
        enemy_avg_boss_small_spider,
        enemy_avg_boss_yakuza_kimono_black,
        enemy_avg_boss_yakuza_kimono_white,
        enemy_avg_boss_yakuza_punk_green,
        enemy_avg_boss_de902,
        enemy_boss_tank_tutorial,
        enemy_flying_bee,
        enemy_flying_mine,
        enemy_range_jumper,
        enemy_melee_slasher,
        enemy_range_flamethrower,
        enemy_range_sniper,
        enemy_boss_loader_robot,
        enemy_boss_small_loader_robot,
        enemy_melee_smasher,
        enemy_melee_kamikaze,
        enemy_range_barrier,
        enemy_range_sound_buster,
        enemy_melee_cleaner,
        enemy_melee_pyrocleaner,
        enemy_range_reaper,
        enemy_melee_swordsman,
        enemy_boss_rocketlauncher,
        enemy_range_shotgunner,
        enemy_boss_elite_sniper,
        enemy_boss_mega_slasher,
        enemy_boss_small_slasher,
        enemy_boss_waveshotgunner,
        enemy_boss_flying_motherbee,
        enemy_boss_arare,
        enemy_boss_small_arare,
        enemy_boss_flying_hunter,
        enemy_boss_mega_slasher_p,
        enemy_melee_small_spider
    }

    public enum ItemType
    {
        empty,
        head,
        weapon,
        body,
        legs
    }

    public enum AnimationTypeWeapon
    {
        empty,
        one_hand,
        double_hand_simple,
        bow,
        throwing
    }

    public enum ScrollType
    {
        empty,
        knowledge_book,
        head,
        weapon,
        body,
        legs
    }
    public enum IDsItemsEquipment
    {
        empty,
        char_main_head_mask,
        char_main_body_jacket,
        char_main_legs_blackboots,
        char_main_weapon_bow,
        char_main_weapon_crossbow,
        char_main_weapon_pistol,
        char_main_weapon_sniper_rifle,
        char_main_weapon_plasmagun,
        char_main_weapon_rocket_launcher,
        char_main_head_whitemask,
        char_main_head_redmask,
        char_main_head_yellowmask,
        char_main_head_gasmask,
        char_main_head_greenmask,
        char_main_body_whitejacket,
        char_main_body_redjacket,
        char_main_body_yellowjacket,
        char_main_body_purplejacket,
        char_main_body_greenjacket,
        char_main_legs_sneakers,
        char_main_legs_redsneakers,
        char_main_legs_yellowsneakers,
        char_main_legs_purplesneakers,
        char_main_legs_greensneakers,
        char_main_head_default,
        char_main_body_default,
        char_main_legs_default,
        char_main_weapon_default,
        grenade_launcher_chappie,
        rocket_launcher_de902,
        rocket_tank
    }

    public enum TypeDropItem
    {
        coin,
        key_crates,
        equipment,
        scroll,
        heart,
        empty

    }

    public enum IDsScrollsEquipment
    {
        empty,
        scrollKnowledgeBook,
        scrollHead,
        scrollWeapon,
        scrollBody,
        scrollLeg
    }

    public enum TypeLevel
    {
        Simple,
        angel,
        boss
    }

    public enum Type_NPC
    {
        random,
        melee,
        range,
        boss,
        angel,
        main_char,
        flying,
        grenade,
        turret,
        none
    }
    
    public enum Attack_Type_NPC
    {
        melee,
        range,
        boss
    }

    public enum TypeProportionsChank_3D
    {
        single,
        half,
        quad
    }

    public enum TypeCharacter
    {
        character_main
    }
    public enum ProjectilePushType
    {
       easy,
       normal,
       strong
    }

    public enum PassiveAbilities
    {
        add_hp,
        add_damage,
        add_damage_multiplier_for_all_non_boss,
        speed_attack_multiplier,
        running_speed_multiplier,
        damage_range_multiplier,
        damage_melee_multiplier,
        damage_flying_multiplier,
        damage_turret_multiplier,
        damage_grenader_multiplier,
        damage_boss_multiplier
    }

    public enum ActiveAbilities
    {
        skill_multishot,
        skill_dubleshot,
        skill_ricochet,
        skill_invincibility,
        skill_atack_boost_major,
        skill_speed_atack_boost_major,
        skill_diagonalshot,
        skill_atack_boost_minor,
        skill_speed_atack_boost_minor,
        skill_shield,
        skill_max_hp,
        skill_bloodthirst,
        skill_bouncy_wall,
        skill_piercing_shot,
        skill_bolt,
        skill_freeze,
        skill_poison,
        skill_blaze,
        skill_strong_heart,
        skill_sideshot,
        skill_rear_shot,
        skill_chilling_blast,
        skill_death_bomb,
        skill_death_bolt,
        skill_heal,
        empty
    }

    public enum TypeActiveAbility
    {
        buffs,
        on_weapon,
        debuffs,
        area,
        heal
    }

    public enum TypeFlyingHud
    {
        simple,
        heal,
        damage,
        damage_poision,
        damage_fire,
        damage_bolt,
        critical,
        dodge
    }

    public enum TypeItemMatrixOfLuck
    {
        bitcoin,
        skill,
        hard_currency
    }
    public enum AudioClips
    {
        music_menu,
        music_gameplay,
        button_click,
        equip,
        unequip,
        add_equipment_forge,
        drop_equipment_forge,
        forged,
        enemy_terminator_shoot,
        enemy_death_terminator,
        enemy_bucket_shoot,
        enemy_death_bucket,
        enemy_drone_shoot,
        enemy_death_drone,
        enemy_turret_shoot,
        enemy_death_turret,
        enemy_grenader_shoot,
        enemy_grenader_splash,
        enemy_death_grenader,
        enemy_boss_tank_shoot,
        enemy_boss_death,
        enemy_boss_TV_shoot,
        enemy_boss_death_TV,
        enemy_boss_yakuza_shoot,
        enemy_boss_death_yakuza,
        enemy_boss_spider_shoot,
        enemy_boss_death_spider,
        enemy_boss_small_spider_shoot,
        enemy_death_small_spider,
        enemy_boss_de902_gattling_shoot,
        enemy_boss_de902_rocket_shoot,
        enemy_boss_de902_rocket_splash,
        enemy_boss_death_DE902,
        weapon_bow_shoot,
        weapon_crossbow_shoot,
        weapon_pistol_shoot,
        weapon_sniper_rifle_shoot,
        weapon_plasmagun_shoot,
        weapon_rocket_launcher_shoot,
        weapon_bow_take_damage,
        weapon_crossbow_take_damage,
        weapon_pistol_take_damage,
        weapon_sniper_rifle_take_damage,
        weapon_plasmagun_take_damage,
        weapon_rocket_launcher_take_damage,
        character_gameplay_level_up,
        roulette_add,
        roulette_spin,
        roulette_stop,
        select_skill,
        character_skill_add,
        skill_bolt_damage,
        skill_death_bomb_damage,
        skill_death_bolt_damage,
        skill_heal,
        character_running,
        finish_level_opened,
        enemy_boss_TV_laughing,
        add_equipment_dismantle,
        drop_equipment_dismantle,
        equipment_dismantle,
        wheel_of_luck_spin,
        slasher_carnage,
        game_win,
        game_over
    }

    public enum SpecificationEquipment
    {
        empty,
        specification_damage_to_all,
        specification_damage_to_all_except_bosses,
        specification_damage_to_melee,
        specification_damage_to_range,
        specification_damage_to_flying,
        specification_damage_to_turret,
        specification_damage_to_grenader,
        specification_protection_damage,
        specification_protection_damage_front,
        specification_protection_damage_rear,
        specification_collision_protection_damage,
        specification_dodge,
        specification_critical_damage,
        specification_chance_critical_damage,
        specification_speed_atack,
        specification_hp,
        specification_speed_bullet,
        specification_splash_damage,
        specification_healing_hearts,
        specification_return_damage,
        specification_gain_exp,
        specification_hp_by_level,
        specification_blaze_damage,
        specification_poison_damage,
        specification_bolt_damage,
        specification_damage_elemental,
        specification_protection_damage_melee,
        specification_protection_damage_range,
        specification_damage_modificator_flat,
        specification_damage_modificator_percent,
        specification_hp_flat
    }

    public enum TypeAttack
    {
        empty,
        simple,
        collision
    }
    public enum AbilityAttackWeapon
    {
        empty,
        double_shot,
        elemental_piercing_shot,
        auto_aim,
        stack_damage,
        aoe_damage,
        critical_death
    }

    public enum DinamycAnimations
    {
        empty,
        pop_up_appear,
        pop_up_disappear,
        btn_appear,
        btn_disappear,
        btn_press,
        cell_appear,
        cell_disappear,
        cell_press,
        text_appear,
        text_disappear
    }

    public enum Assets2D
    {
        Environment_paradice_2D,
        Environment_beach_2D,
        Environment_china_2D,
        Environment_desert_2D,
        Environment_forest_2D,
        Environment_japan_2D,
        Environment_london_2D,
        Environment_metro_2D,
        Environment_rich_2D,
        Environment_vegas_2D,
        Environment_winter_2D
    }

    public enum Scenes
    {
        LoadingScene,
        MainGame,
        InventoryScene,
        ShopScene,
        DailyActivitiesScene,
        InitializeScene
    }
    
    public enum RewardType
    {
        empty,
        bitcoins,
        gems,
        common_key,
        random_blueprints,
        random_common_equipment,
        knowledge_book,
        energy,
        blueprints,
        equipment,
        random_rare_equipment,
        random_great_equipment,
        random_epic_equipment,
        rare_key,
        great_key,
        epic_key
    }

    public enum DailyQuestType
    {
        enter_the_game,
        finish_chapter,
        level_up_equipment,
        level_up_hero,
        open_chest,
        open_great_chest,
        add_enery,
        spend_energy,
        enter_to_chapter,
        kill_enemies,
        kill_bosses,
        forge_equipment,
        open_epic_chest,
        spend_gems,
        bulk_dismantle,
        spend_money
    }
    
    public enum DailyQuestRedirect
    {
        empty,
        play,
        inventory,
        shop,
        shop_chests,
        buy_energy
    }
    
    public enum BattlePassRewardChestIcon
    {
        empty,
        common_chest,
        rare_chest,
        great_chest,
        epic_chest
    }
}