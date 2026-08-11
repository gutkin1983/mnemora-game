using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using Zenject;
using TMPro;
using System;
using System.Linq;
using GameCore.Scripts.Configs.Balance;

public class MainCharacter : PersonBase
{
    // Start is called before the first frame update
    [Header("Settings Multipliers")]
    [SerializeField] internal float m_multiplier_attack_per_second = 1f;
    [SerializeField] internal float m_multiplier_attack_animation_speed = 1f;
    [SerializeField] internal float m_multiplier_bullet_speed = 3.5f;
    [Header("FX_S")]
    [SerializeField] protected GameObject m_fx_take_damage;
    [SerializeField] protected Transform m_death_fx_point;
    [SerializeField] protected Transform m_take_damage_fx_point;
    [SerializeField] protected GameObject m_fx_invincibility;
    [Header("Components")]
    [SerializeField] internal Camera m_main_camera;
    [SerializeField] internal Joystick m_joystick;
    [SerializeField] GameObject m_point_move;
    [SerializeField] Transform m_shoot_point;
    [Header("FOR SKILLS")]
    [SerializeField] GameObject m_shields_prefab;
    [SerializeField] float speed_idle_rotation = 150;
    [SerializeField] private GameObject m_stack_damage_effect;
    [Header("Controls")]
    [SerializeField] internal float joystick_direction_offset = 20f;

    private CharacterController m_character_controller;
    internal Enemy m_my_current_target = null;
    private bool m_Is_i_stop_movement;
    private bool m_Shooting_on_CD;
    private bool m_is_first_shot;
    private Coroutine m_coroutine_focus_at_enemy = null;
    private GameMechanicController m_game_mech_controller;
    private SkillsBalanceValuesConfig m_skills_balance;
    private Coroutine m_update_routine = null;
    private AnimationHandler_MainChar m_main_char_animationHandler;
    private bool m_is_player_updating;
    private bool m_is_init_finished;
    private ModelDataCharacter m_model_player;
    private CharactersBalanceCalculations m_calculator_balance;
    private ParticleSystem m_partical_invincibility;
    internal float m_angular_speed = 30f;
    internal float death_zone_joystick = 0.2f;
    internal float aim_max_distance = 6f;
    internal float m_speed_run_animation = 1f;
    internal float aim_sensitivity_movement = 15f;
    internal float aim_offset_y = 0f;
    internal float vertical_speed_joystick_multiplier = 1f;
    private int m_damage_summary_non_bosses;
    private int m_damage_summary_melee;
    private int m_damage_summary_range;
    private int m_damage_summary_flying;
    private int m_damage_summary_turret;
    private int m_damage_summary_grenader;
    private float m_protection_damage = 0;
    private float m_protection_damage_front = 0;
    private float m_protection_damage_rear = 0;
    private float m_protection_damage_collision = 0;
    private float m_protection_damage_melee = 0;
    private float m_protection_damage_range = 0;
    private float m_chance_dodge_attack = 0;
    private ModelWeaponAbility model_ability_weapon;
    private float m_no_move_time;
    private bool m_do_stack_damage;

    private new void Awake()
    {
        base.Awake();
    }

    public override ModelCommon ReturnModel()
    {
     return m_model_player;
    }


    public override void ChangeDamage(float value)
    {
        m_summary_damage += (int)(m_summary_damage * value);
        m_damage_summary_non_bosses += (int)(m_damage_summary_non_bosses * value);
        m_damage_summary_melee += (int)(m_damage_summary_melee * value);
        m_damage_summary_range += (int)(m_damage_summary_range * value);
        m_damage_summary_flying += (int)(m_damage_summary_flying * value);
        m_damage_summary_turret += (int)(m_damage_summary_turret * value);
        m_damage_summary_grenader += (int)(m_damage_summary_grenader * value);
    }

    public bool IsMyMovementStop
    {
        get => m_Is_i_stop_movement;
        set
        {
            m_Is_i_stop_movement = value;
            if (m_Is_i_stop_movement && m_my_current_target!=null && m_coroutine_focus_at_enemy==null)
            {
                AudioManager.Instance.SetPlayerRun(true);
                m_coroutine_focus_at_enemy = StartCoroutine(FocusAtTarget());
            }
            else if(!m_Is_i_stop_movement)
            {
                RunAnimation();
                AudioManager.Instance.SetPlayerRun(false);
                if (m_coroutine_focus_at_enemy!=null)
                {
                    StopCoroutine(m_coroutine_focus_at_enemy);
                    m_coroutine_focus_at_enemy = null;
                }
                if (m_shooting_routine != null)
                {
                    StopCoroutine(m_shooting_routine);
                    m_shooting_routine = null;
                }
                if (m_cd_shooting_routine != null)
                {
                    StopCoroutine(m_cd_shooting_routine);
                    m_cd_shooting_routine = null;
                    Is_Cd_Shooting = false;
                }

                m_is_first_shot = true;
                
                m_game_mech_controller.TargetingOnEnemy();
            }
            else if(m_Is_i_stop_movement && m_my_current_target == null)
            {
                m_game_mech_controller.TargetingOnEnemy();
                AudioManager.Instance.SetPlayerRun(true);
                IdleAnimation();
            }

            if (m_do_stack_damage)
            {
                if (m_Is_i_stop_movement)
                {
                    m_no_move_time += Time.fixedDeltaTime;
                    m_stack_damage_effect.SetActive(true);
                }
                else
                {
                    m_no_move_time = 0f;
                    m_stack_damage_effect.SetActive(false);
                }
            }
        }
    }
    public bool Is_Cd_Shooting
    {
        get => m_Shooting_on_CD;
        set { m_Shooting_on_CD = value; }
    }

    public bool IsInitFinished
    {
        get => m_is_init_finished;
        set
        {
            m_is_init_finished = value;
        }
    }

    private bool is_player_ready = false;
    public bool IsPlayerReady
    {
        get => is_player_ready;
        set
        {
            is_player_ready = value;
        }
    }

    public bool Is_player_Updating
    {
        get => m_is_player_updating;
        set
        {
            IsInitFinished = value;
            m_is_player_updating = value;
            if(value)
            {
                if (m_update_routine == null)
                    m_update_routine = StartCoroutine(UpdateCoroutine());
                else
                {
                    StopCoroutine(m_update_routine);
                    m_update_routine = StartCoroutine(UpdateCoroutine());
                }
            }
            else
            {
                if (m_update_routine != null)
                {
                    StopCoroutine(m_update_routine);
                    m_update_routine = null;
                }
            }
        }
    }

    internal void ConfigurePlayer(CharactersBalanceCalculations calculator, ModelDataCharacter model_player,
        HUD_CanvasView m_hud_view, GameMechanicController mech_controller, Action on_finish, SkillsBalanceValuesConfig skillsBalance, int m_hp_after_return = 0)
    {
        m_my_animations_handler.InitAnimationHandlers(() => IsPlayerReady = true);
        m_character_controller = GetComponent<CharacterController>();
        m_my_attack_handler = GetComponent<AttackHandler>();
        m_main_char_animationHandler = GetComponent<AnimationHandler_MainChar>();
        m_calculator_balance = calculator;
        m_game_mech_controller = mech_controller;
        m_skills_balance = skillsBalance;
        m_model_player = model_player;
        m_calculator_balance.CalculatePlayerModel();
        calculator.on_active_skills_change -= EnableActiveAbylities;
        calculator.on_active_skills_change += EnableActiveAbylities;
        m_my_attack_handler.Configure(m_game_mech_controller);
        if (m_my_hp_bar == null)
        {
            m_my_hp_bar = Instantiate(m_my_hp_bar_prefab, m_hud_view.m_parent_elements_hud.transform);
            m_my_hp_bar.InitBar(m_hud_view, transform, offset_hp_bar);
        }
        
        ConfigureParametres(m_hp_after_return);
        on_finish?.Invoke();
    }

    internal void ConfigureParametres(int m_hp_after_return = 0)
    {
        m_summary_speed = 12f;
        bullet_speed = m_model_player.bullet_speed;
        m_attack_per_second = m_model_player.atack_speed;
        m_current_max_hp = m_model_player.health_summary;
        m_summary_damage = m_model_player.damage_summary;
        m_damage_summary_non_bosses = m_model_player.damage_summary_non_bosses;
        m_damage_summary_melee = m_model_player.damage_summary_melee;
        m_damage_summary_range = m_model_player.damage_summary_range;
        m_damage_summary_flying = m_model_player.damage_summary_flying;
        m_damage_summary_turret = m_model_player.damage_summary_turret;
        m_damage_summary_grenader = m_model_player.damage_summary_grenader;
        m_protection_damage = m_model_player.protection_damage;
        m_protection_damage_front = m_model_player.protection_damage_front;
        m_protection_damage_rear = m_model_player.protection_damage_rear;
        m_protection_damage_collision = m_model_player.protection_damage_collision;
        m_protection_damage_melee = m_model_player.protection_damage_melee;
        m_protection_damage_range = m_model_player.protection_damage_range;
        m_chance_dodge_attack = m_model_player.chance_dodge_attack;
        model_ability_weapon = m_model_player.m_my_weapon_model.m_unique_weapon_ability;
        m_do_stack_damage = model_ability_weapon?.m_ability_weapon == GlobalEnum.AbilityAttackWeapon.stack_damage;
        ConfigureAttackHandler();
        if (m_hp_after_return == 0)
            m_HP = m_current_max_hp;
        else m_HP = m_hp_after_return;
        EnableActiveAbylities();
    }

    private void ConfigureAttackHandler()
    {
        m_list_add_patterns_attack.Clear();
        m_my_attack_handler.m_prefab_projecttile = m_model_player.m_my_weapon_model.m_prefab_projectile;
        ModelWeaponAbility model_ability_weapon = m_model_player.m_my_weapon_model.m_unique_weapon_ability;
        if(model_ability_weapon!=null)
        {
            if (model_ability_weapon.m_ability_weapon == GlobalEnum.AbilityAttackWeapon.double_shot)
            {
                Vector3 offset = new Vector3(-0.5f, 0, 0);
                AddNewSimpleAttackPattern<AdditionallySimpleAttack>(offset, 0, 0, GlobalEnum.ActiveAbilities.skill_dubleshot, model_ability_weapon.m_value_ability_1);
            }
            else if(model_ability_weapon.m_ability_weapon == GlobalEnum.AbilityAttackWeapon.elemental_piercing_shot)
            {
                LastingEffect effect = new LastingEffect
                {
                    m_label_effect = GlobalEnum.ProjecttileEffects._piercing_shot,
                    m_value_1 = 0.3f,
                    m_value_2 = 100
                };
                AddEffectToAllPatternAttacks(effect);
            }
            else if (model_ability_weapon.m_ability_weapon == GlobalEnum.AbilityAttackWeapon.critical_death)
            {
                LastingEffect effect = new LastingEffect
                {
                    m_label_effect = GlobalEnum.ProjecttileEffects._critical_death,
                    m_value_1 = model_ability_weapon.m_value_ability_1
                };
                AddEffectToAllPatternAttacks(effect);
            }
            else if (model_ability_weapon.m_ability_weapon == GlobalEnum.AbilityAttackWeapon.aoe_damage)
            {
                LastingEffect effect = new LastingEffect();
                effect.m_value_1 = model_ability_weapon.m_value_ability_2;
                effect.m_value_2 = (float)m_summary_damage * model_ability_weapon.m_value_ability_1;
                effect.m_label_effect = GlobalEnum.ProjecttileEffects._aoe_damage;
                AddEffectToAllPatternAttacks(effect);
            }
            else if (model_ability_weapon.m_ability_weapon == GlobalEnum.AbilityAttackWeapon.stack_damage)
            {
                LastingEffect effect = new LastingEffect
                {
                    m_label_effect = GlobalEnum.ProjecttileEffects._stack_damage,
                    m_value_1 = model_ability_weapon.m_value_ability_1,
                    m_value_2 = model_ability_weapon.m_value_ability_2
                };
                AddEffectToAllPatternAttacks(effect);
            }
        }
    }

    internal void EnableActiveAbylities()
    {
        
        m_model_player.m_list_active_abylities.ForEach(x => 
        {
            if(x.m_type_ability == GlobalEnum.ActiveAbilities.skill_dubleshot && model_ability_weapon?.m_ability_weapon == GlobalEnum.AbilityAttackWeapon.double_shot)
            {
                PatternAttackBase doubleshot_ability_weapon = m_list_add_patterns_attack.FirstOrDefault(y => y.m_my_conflict_skill == x.m_type_ability);
                if (doubleshot_ability_weapon != null)
                {
                    doubleshot_ability_weapon.enabled = false;
                }
            }
            if(!x.is_abylity_already_active)
            {
                x.m_person = this;
                x.resource_active_abilities = m_game_mech_controller.m_roulet_controller.m_active_abilitites_resource_configs;
                x.StartLogic(m_skills_balance);
            }
        });
        ChangeHP(m_HP, m_current_max_hp);
    }

    internal void EnablePassiveAbylities()
    {
        m_model_player.m_list_passive_abylities.ForEach(x =>
        {
            if (!x.is_abylity_already_active)
            {
                x.m_person = this;
                x.StartLogic();
            }
        });
        ChangeHP(m_HP, m_current_max_hp);
    }

    // Update is called once per frame
    new void Update()
    {

    }
    IEnumerator UpdateCoroutine()
    {
        ResetSpecificationsAbilities();
        yield return null;
        while (true)
        {
            if (IsInitFinished)
            {
                CheckSpecificationAbility();
                yield return null;
            }
            yield return null;
        }
    }

    private LastingEffect poison_effect = null;
    private LastingEffect blaze_effect = null;
    private LastingEffect bolt_effect = null;
    private bool poison_effect_start = false;
    private float blaze_timer = 0;
    private float bolt_timer = 0;
    private void CheckSpecificationAbility()
    {
        if (m_model_player.blaze_specification || m_model_player.bolt_specification || m_model_player.poison_specification)
        {
            blaze_timer += Time.deltaTime;
            bolt_timer += Time.deltaTime;
            if (poison_effect == null)
                poison_effect = m_game_mech_controller.GetLastingEffect(GlobalEnum.ActiveAbilities.skill_poison);
            if (blaze_effect == null)
                blaze_effect = m_game_mech_controller.GetLastingEffect(GlobalEnum.ActiveAbilities.skill_blaze);
            if (bolt_effect == null)
                bolt_effect = m_game_mech_controller.GetLastingEffect(GlobalEnum.ActiveAbilities.skill_bolt);

            for (int i=0; i< m_game_mech_controller.m_list_enemies.Count; i++)
            {
                if(m_model_player.poison_specification && !poison_effect_start)
                {
                    m_game_mech_controller.m_list_enemies[i].RegisterEffectLabel(poison_effect);
                }
           
                if (m_model_player.blaze_specification && blaze_timer>2
                    && Vector3.Distance(transform.position, m_game_mech_controller.m_list_enemies[i].transform.position)<12)
                {
                    m_game_mech_controller.m_list_enemies[i].RegisterEffectLabel(blaze_effect);
                    if(i == m_game_mech_controller.m_list_enemies.Count-1)
                        blaze_timer = 0;
                }

                if (m_model_player.bolt_specification && bolt_timer > 2
                    && Vector3.Distance(transform.position, m_game_mech_controller.m_list_enemies[i].transform.position) < 12)
                {
                    m_game_mech_controller.m_list_enemies[i].RegisterEffectLabel(bolt_effect);
                    poison_effect_start = true;
                    bolt_timer = 0;
                }
            }
            poison_effect_start = true;
           
        }
    }

    private void ResetSpecificationsAbilities()
    {
        poison_effect = null;
        blaze_effect = null;
        bolt_effect = null;
        poison_effect_start = false;
        blaze_timer = 0;
        bolt_timer = 0;
    }

    private void FixedUpdate()
    {
        if (IsInitFinished)
        {
            MovementCharacter();
        }
    }

    private void RunAnimation()
    {
        m_my_animations_handler.AnimationRun(m_speed_run_animation);
    }

    public void IdleAnimation()
    {
        m_my_animations_handler.AnimationIdle();
    }

    private bool is_player_stop;
    public bool is_movement_stop
    {
        get => is_player_stop;
        set
        {
            m_Is_i_stop_movement = value;
            is_player_stop = value;
            if(value)
            {
                IdleAnimation();
                AudioManager.Instance.SetPlayerRun(true);
            }
                
        }
    }

    private void MovementCharacter()
    {
        Vector3 direction = new Vector3(m_joystick.Direction.x, 0, m_joystick.Direction.y * vertical_speed_joystick_multiplier);
        if (direction.magnitude < death_zone_joystick)
            direction = Vector3.zero;
        
        Vector3 offset_direction = Quaternion.Euler(0, m_main_camera.transform.localEulerAngles.y, 0) * direction;
        if (offset_direction.magnitude > 0.1f && !m_game_mech_controller.Is_Player_dies && !is_movement_stop)
        {
            m_point_move.SetActive(true);
            Vector3 without_offset = m_character_controller.transform.position + offset_direction * aim_max_distance;
            without_offset.y = aim_offset_y;
            m_point_move.transform.position = Vector3.Lerp(m_point_move.transform.position, without_offset,
                0.1f * Time.fixedDeltaTime * aim_sensitivity_movement);
            m_character_controller.Move(offset_direction.normalized * Time.fixedDeltaTime * m_summary_speed);
            Quaternion rotation = Quaternion.Slerp(m_character_controller.transform.rotation,
                Quaternion.LookRotation(offset_direction), 0.5f * Time.fixedDeltaTime * m_angular_speed);
            m_character_controller.transform.rotation = rotation;
            IsMyMovementStop = false;
        }
        else
        {
            m_point_move.transform.position =
                m_character_controller.transform.position + new Vector3(0, aim_offset_y, 0);
            m_point_move.SetActive(false);
            IsMyMovementStop = true;
        }

        m_character_controller.Move(Vector3.down * Time.fixedDeltaTime * m_summary_speed);
    }

    internal void SetCurrentTarget(Enemy target)
    {
        if(target==null && m_coroutine_focus_at_enemy != null)
            StopCoroutine(m_coroutine_focus_at_enemy);
        m_my_current_target = target;
    }

    IEnumerator FocusAtTarget()
    {
        if (m_my_current_target!=null)
        {
            Vector3 target = new Vector3(m_my_current_target.transform.position.x, m_character_controller.transform.position.y, m_my_current_target.transform.position.z);
            Vector3 vector = target - m_character_controller.transform.position;
      
            if(vector!= Vector3.zero)
            {
                Quaternion rotation = Quaternion.LookRotation(vector);
                m_character_controller.transform.rotation = rotation;
            }
            
            if (!Is_Cd_Shooting)
            {
                if(m_shooting_routine == null)
                {
                    Vector3 direction = new Vector3(m_my_current_target.transform.position.x, 0, m_my_current_target.transform.position.z)
                        - new Vector3(m_character_controller.transform.position.x, 0, m_character_controller.transform.position.z);
                    m_shooting_routine = StartCoroutine(ShootProjectile(direction));
                    Is_Cd_Shooting = true;
                }
            }
        }
        yield return null;
        m_coroutine_focus_at_enemy = null;
    }

    private Coroutine m_shooting_routine = null;
    private Coroutine m_cd_shooting_routine = null;
    IEnumerator CooldownShooting()
    {
        Is_Cd_Shooting = true;
        float fraction = 0;
        float timer = 0;
        while (fraction < 1)
        {
            timer += Time.deltaTime;
            fraction = Mathf.Clamp01(timer / (1f / (m_attack_per_second * m_multiplier_attack_per_second)));
            yield return null;
        }
        Is_Cd_Shooting = false;
        m_cd_shooting_routine = null;
        yield return null;
    }

    public GameObject m_fx_attack_instance;
    private ParticleSystem partical_system_attack = null;
    private GameObject m_currency_prefab_fx_attack;
    IEnumerator ShootProjectile(Vector3 target)
    {
        PartAmmunitionPlayer part_weapon = m_main_char_animationHandler.m_animations_handler.GetCurrentPartOfType(GlobalEnum.ItemType.weapon);
        if (m_my_current_target != null)
        {
            var multiplier_speed_animation = m_is_first_shot
                ? m_model_player.m_my_weapon_model.m_multiplier_first_shot_speed_animation
                : m_model_player.m_my_weapon_model.m_multiplier_speed_animation;
            
            var attack_time = 1f / (m_attack_per_second * m_multiplier_attack_per_second);
            
            float animation_length = m_model_player.m_my_weapon_model.m_animation_length /
                                     (m_multiplier_attack_animation_speed * multiplier_speed_animation);

            if (animation_length > attack_time)
            {
                animation_length = attack_time;
            }

            if (m_cd_shooting_routine == null)
                m_cd_shooting_routine = StartCoroutine(CooldownShooting());
            else
            {
                while (m_cd_shooting_routine != null)
                {
                    yield return null;
                }
            }

            m_is_first_shot = false;
            
            m_main_char_animationHandler.AnimationShoot( m_model_player.m_my_weapon_model.m_animation_length / animation_length);
            float norm = 0;
            float timer_exit = (animation_length - animation_length * m_model_player.m_my_weapon_model.m_multiplier_animation / 100);
           // Debug.Log(timer_exit);
            while (norm < timer_exit)
            {
                norm += Time.deltaTime;
                yield return null;
            }
            
            //Debug.Log(Time.realtimeSinceStartup - timerrr);
            if(m_my_current_target!=null)
            {

                AudioManager.Instance.PlayWeaponShoot(m_model_player.m_my_weapon_model.m_id_weapon, GlobalEnum.IDsItemsEquipment.char_main_weapon_bow);
                m_my_attack_handler.Shoot(m_my_current_target.transform, target, m_shoot_point, GenerateProjectile(m_my_current_target),
                    GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.enemy,null);

                if(m_model_player.m_my_weapon_model.m_prefab_fx_shoot!=null)
                {
                    if(m_currency_prefab_fx_attack!= m_model_player.m_my_weapon_model.m_prefab_fx_shoot)
                    {
                        Destroy(m_fx_attack_instance?.gameObject);
                        m_fx_attack_instance = null;
                    }
                    FxHandler(m_model_player.m_my_weapon_model.m_prefab_fx_shoot, m_shoot_point.position,
                m_fx_attack_instance, partical_system_attack, out m_fx_attack_instance, out partical_system_attack, null, false);
                    if (m_fx_attack_instance != null)
                        m_fx_attack_instance.transform.position = m_shoot_point.position;
                }
            }
    
            while (norm < animation_length)
            {
                norm += Time.deltaTime;
                yield return null;
            }
            //Debug.Log(norm);
            m_main_char_animationHandler.AnimationIdleShoot();

            yield return new WaitForEndOfFrame();
            m_shooting_routine = null;
            yield return null;
         
        }
    }

    private ProjecttilePersistance GenerateProjectile(PersonBase my_target)
    {
        ProjecttilePersistance pr_tile = new ProjecttilePersistance();
        if(m_model_player.m_my_weapon_model.m_can_crit && IsRollCritical(m_model_player.m_my_weapon_model.chance_critical_damage))
        {
            float crit_damage = m_model_player.m_my_weapon_model.multiplier_critical_damage;
            pr_tile.m_my_damage = (int)(m_summary_damage * crit_damage);
            pr_tile.m_damage_summary_non_bosses = (int)(m_damage_summary_non_bosses * crit_damage);
            pr_tile.m_damage_summary_melee = (int)(m_damage_summary_melee * crit_damage);
            pr_tile.m_damage_summary_range = (int)(m_damage_summary_range * crit_damage);
            pr_tile.m_damage_summary_flying = (int)(m_damage_summary_flying * crit_damage);
            pr_tile.m_damage_summary_turret = (int)(m_damage_summary_turret * crit_damage);
            pr_tile.m_damage_summary_grenader = (int)(m_damage_summary_grenader * crit_damage);
            pr_tile.type_damage = GlobalEnum.TypeFlyingHud.critical;
        }
        else
        {
            pr_tile.m_my_damage = m_summary_damage;
            pr_tile.m_damage_summary_non_bosses = m_damage_summary_non_bosses;
            pr_tile.m_damage_summary_melee = m_damage_summary_melee;
            pr_tile.m_damage_summary_range = m_damage_summary_range;
            pr_tile.m_damage_summary_flying = m_damage_summary_flying;
            pr_tile.m_damage_summary_turret = m_damage_summary_turret;
            pr_tile.m_damage_summary_grenader = m_damage_summary_grenader;
            if (m_model_player.m_my_weapon_model.m_unique_weapon_ability?.m_ability_weapon ==
                GlobalEnum.AbilityAttackWeapon.elemental_piercing_shot)
            {
                pr_tile.type_damage = GlobalEnum.TypeFlyingHud.damage_fire;
            }
        }

        if (m_model_player.m_my_weapon_model.m_unique_weapon_ability?.m_ability_weapon ==
            GlobalEnum.AbilityAttackWeapon.critical_death &&
            IsRollCritical(m_model_player.m_my_weapon_model.m_unique_weapon_ability.m_value_ability_1))
        {
            pr_tile.m_critical_death = true;
        }

        pr_tile.m_my_target = my_target;
        pr_tile.m_my_speed_fly = bullet_speed * m_multiplier_bullet_speed;
        pr_tile.m_can_multihit = m_model_player.m_my_weapon_model.m_can_multihit;
        pr_tile.m_no_move_time = m_no_move_time;
       
        return pr_tile;
    }

    private GameObject fx_take_damage_instance = null;
    private ParticleSystem particle_system = null;
    public override void GetDamage(int damage, Transform object_who_attack, PersonBase master_of_attack,
        GlobalEnum.TypeFlyingHud type_flying = GlobalEnum.TypeFlyingHud.simple, GlobalEnum.TypeAttack type_attack = GlobalEnum.TypeAttack.simple)
    {
        if (!m_game_mech_controller)
            return;
        if (!m_game_mech_controller.Is_Player_dies && !IsPersonInvincibil && !(IsPersonBulletInvincibil && master_of_attack != null))
        {
            damage = CheckDamageProtection(damage, object_who_attack,master_of_attack, type_attack);
            var new_value = m_HP - damage;
            ChangeHP(new_value, m_current_max_hp);

            if(damage>0)
            m_game_mech_controller.PlaceHUDComponent(transform.position, damage.ToString(), type_flying);
            else m_game_mech_controller.PlaceHUDComponent(transform.position, "Skip", GlobalEnum.TypeFlyingHud.dodge);

            if (m_fx_take_damage != null)
            {
                if(fx_take_damage_instance == null)
                {
                    fx_take_damage_instance = Instantiate(m_fx_take_damage, m_take_damage_fx_point.position, Quaternion.identity, transform);
                    particle_system = fx_take_damage_instance.GetComponentInChildren<ParticleSystem>();
                }
                else
                {
                    if(particle_system.time>0.3f)
                    {
                        particle_system.Clear();
                        particle_system.Play();
                    }
                  
                }
            }
            if (m_HP <= 0)
            {
                m_game_mech_controller.IncreaseCountDeath();
                m_game_mech_controller.SaveHpPlayer(m_current_max_hp);
                StartCoroutine(DeathPlayer());
            }
            else m_game_mech_controller.SaveHpPlayer(m_HP);
        }
    }

    private int CheckDamageProtection(int new_value, Transform transform_attack_object,PersonBase m_master_of_attack, GlobalEnum.TypeAttack type_attack= GlobalEnum.TypeAttack.simple)
    {
        float summary_decrease_damage_multiplier = 0;
        int out_value = new_value;
        if (transform_attack_object!=null && type_attack!= GlobalEnum.TypeAttack.collision)
        {
            if (Vector3.Angle(transform.forward, transform_attack_object.forward) <= 90)
                summary_decrease_damage_multiplier += m_protection_damage_rear;
            else if (Vector3.Angle(transform.forward, transform_attack_object.forward) > 90)
                summary_decrease_damage_multiplier += m_protection_damage_front;
           
        }
        if(type_attack == GlobalEnum.TypeAttack.collision)
        {
            summary_decrease_damage_multiplier += m_protection_damage_collision;
        }
        if(m_master_of_attack!=null)
        {
            var m_master_of_attack_enemy = m_master_of_attack as Enemy;
            if (m_master_of_attack_enemy?.m_my_attack_type == GlobalEnum.Attack_Type_NPC.melee)
                summary_decrease_damage_multiplier += m_protection_damage_melee;
            if (m_master_of_attack_enemy?.m_my_attack_type == GlobalEnum.Attack_Type_NPC.range)
                summary_decrease_damage_multiplier += m_protection_damage_range;
        }
        summary_decrease_damage_multiplier += m_protection_damage;
        out_value = (int)(out_value*(1 - summary_decrease_damage_multiplier));
        if (out_value < 1)
            out_value = 1;

        if(m_master_of_attack!=null)
        {
            Enemy enemy_who_attack_me = m_master_of_attack as Enemy;
            if(enemy_who_attack_me!=null && m_model_player.return_damage_multiplier!=0)
            enemy_who_attack_me.GetDamage((int)(new_value * m_model_player.return_damage_multiplier),Vector3.zero, GlobalEnum.TypeFlyingHud.simple);
        }

        if (IsRollCritical(m_chance_dodge_attack))
            out_value = 0;
        return out_value;
    }

    internal void CollectHeartHP()
    {
        AddHealPoint(m_model_player.hp_from_heart_healing);
    }

    public override void AddHealPoint(int heal, float percent_of_hp = 0)
    {
        if(!m_game_mech_controller.Is_Player_dies)
        {
            if(percent_of_hp == 0)
            {
                var new_value = m_HP + heal;
                if (new_value > m_current_max_hp)
                    new_value = m_current_max_hp;
                ChangeHP(new_value, m_current_max_hp);
                string value_for_flying = $"+{heal}";
                m_game_mech_controller.PlaceHUDComponent(transform.position, value_for_flying, GlobalEnum.TypeFlyingHud.heal);
            }
            else
            {
                var new_value = m_HP + (int)(m_current_max_hp * percent_of_hp);
                if (new_value > m_current_max_hp)
                    new_value = m_current_max_hp;
                ChangeHP(new_value, m_current_max_hp);
                string value_for_flying = $"+{(int)(m_current_max_hp * percent_of_hp)}";
                m_game_mech_controller.PlaceHUDComponent(transform.position, value_for_flying, GlobalEnum.TypeFlyingHud.heal);
            }
            AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.skill_heal);
        }
    }

    private IEnumerator DeathPlayer()
    {
        is_movement_stop = true;
        m_my_hp_bar.EnableView(false);
        m_game_mech_controller.Is_Player_dies = true;
        Is_player_Updating = false;
        bool death_finished = false;
        if (m_shooting_routine != null)
        {
            StopCoroutine(m_shooting_routine);
            m_shooting_routine = null;
        }
        m_main_char_animationHandler.AnimationDeath(() => death_finished = true);
        while(!death_finished)
        {
            yield return null;
        }
        m_game_mech_controller.RequestForRewiwe();
    }

    internal void Revive(Action on_finish)
    {
        IsPersonInvincibil = true;
        is_movement_stop = false;
        m_main_char_animationHandler.AnimationDeath(()=>
        {
            Is_player_Updating = true;
            m_my_hp_bar.EnableView(true);
            ChangeHP((int)m_current_max_hp, (int)m_current_max_hp);
            string value_for_flying = $"+{m_current_max_hp}";
            m_game_mech_controller.PlaceHUDComponent(transform.position, value_for_flying, GlobalEnum.TypeFlyingHud.heal);
            on_finish?.Invoke();
            StartCoroutine(ReviveInvincible());
        },
        true);
    }

    IEnumerator ReviveInvincible()
    {
        yield return new WaitForEndOfFrame();
        yield return new WaitForEndOfFrame();
        float timer = 0;
        float activeTime = 2f;
        GameObject fx_invicibil = Instantiate(m_fx_invincibility, transform.position, Quaternion.identity);
        m_partical_invincibility = fx_invicibil.GetComponentInChildren<ParticleSystem>();

        while (timer < activeTime)
        {
            fx_invicibil.transform.position = transform.position;
            IsPersonInvincibil = true;
            timer += Time.deltaTime;
            yield return null;
        }
        
        IsPersonInvincibil = false;
        
        while (timer < activeTime*2)
        {
            fx_invicibil.transform.position = transform.position;
            timer += Time.deltaTime;
            yield return null;
        }
    }

    public override void Invincibility(float activeTime, float cooldownTime)
    {
        StartCoroutine(InvincibilitySkill(activeTime, cooldownTime));
    }

    IEnumerator InvincibilitySkill(float activeTime, float cooldownTime)
    {
        float timer = 0;
        GameObject fx_invicibil = Instantiate(m_fx_invincibility, transform.position, Quaternion.identity);
        m_partical_invincibility = fx_invicibil.GetComponentInChildren<ParticleSystem>();
        
        while (true)
        {
            fx_invicibil.transform.position = transform.position;

            if (timer < activeTime)
            {
                IsPersonInvincibil = true;
                fx_invicibil.transform.position = transform.position;
                timer += Time.deltaTime;
                if (m_partical_invincibility.time > activeTime)
                {
                    m_partical_invincibility.time = 0;
                    m_partical_invincibility.Clear();
                    m_partical_invincibility.Play();
                }
            }
            else if (timer < cooldownTime+activeTime)
            {
                IsPersonInvincibil = false;
                timer += Time.deltaTime;
            }
            else
            {
                timer = 0;
            }
            yield return null;
        }
    }

    public override void Shields(float speedMultiplier)
    {
        StartCoroutine(ShieldsSkill(speedMultiplier));
    }

    IEnumerator ShieldsSkill(float speedMultiplier)
    {
        GameObject shields = Instantiate(m_shields_prefab, transform.position, Quaternion.identity);
        while (true)
        {
            shields.transform.rotation *= Quaternion.Euler(0, speed_idle_rotation * Time.deltaTime * speedMultiplier, 0);
            shields.transform.position = transform.position;
            yield return null;
        }
    }

    public override void GetDamage(int damage, Vector3 direction, GlobalEnum.TypeFlyingHud type_flying)
    {
    }

}
