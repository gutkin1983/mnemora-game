using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using Zenject;
using System.Linq;
using UnityEngine.AI;
using System;
using Model;
using VoxelImporter;

public abstract class Enemy : PersonBase
{
    [Serializable]
    public class ReskinSlot
    {
        public MeshRenderer m_mesh_render_this_slot;
        public Texture m_texture_this_slot;
    }

    [Header("RESKIN")]
    [SerializeField] List<ReskinSlot> m_my_reskin_bodys;

    [Header("FXs")]
    [SerializeField] protected GameObject m_fx_death;
    [SerializeField] protected GameObject m_fx_attack;
    [SerializeField] protected GameObject m_fx_take_damage;
    [SerializeField] protected Transform m_death_fx_point;
    [SerializeField] protected Transform m_take_damage_fx_point;
    [Header("Components")]
    [SerializeField] GameObject m_target_plane;
    [SerializeField] internal GameObject m_parent;
    [SerializeField] internal PartsExplosion m_my_parts_explosion;
    [SerializeField] internal VoxelExplosion m_my_voxel_explosion_defined;
    internal VoxelExplosion m_my_voxel_explosion;
    internal MeshRenderer[] m_mesh_renderer;
    internal Transform m_skeleton_center_transform;
    internal int m_distance_to_player;
    protected GameMechanicController m_mechanic_controller;
    protected Vector3 direction_damage_reaction;
    protected int m_last_hp;
    protected MainCharacter m_player;
    protected EnemyObject m_my_parent_object;
    internal Coroutine m_start_logic_coroutine = null;
    protected ModelDataEnemy m_my_enemy_data;
    protected LevelMap m_my_level_map;
    protected int m_count_bullet;
    protected float m_reload;
    protected float m_aiming_time;
    private float m_reward_equipment_chance;
    private float m_reward_heart_chance;
    internal GlobalEnum.Type_NPC m_my_type;
    internal GlobalEnum.Attack_Type_NPC m_my_attack_type;
    private int m_amount_hearts;
    internal bool m_disable_shake;
    protected bool is_logic_was_stop;
    protected CharacterController m_character_controller;
    Color color_rim_default = new Color(1, 1, 1, 1);
    private float time_shaking_enemy = 0.5f;
    private float intensitive_shaking = 5;
    [SerializeField] protected NavMeshAgent m_my_nav_mesh_agent;
    internal bool m_is_logic_disable = false;
    public event Action on_death;
    protected VoxelExplosion m_prefab_explosion_take_damage;
    private bool is_this_enemy_init;
    private float timer_take_damage_revoxel = 0f;
    private bool is_take_damager_revoxel = true;
    protected AudioSource m_my_audioSource;
    private ModelData m_model;
    public override ModelCommon ReturnModel()
    {
        return m_my_enemy_data;
    }
    public override void AddHealPoint(int heal, float percent_of_hp = 0)
    {

    }

    public override void ChangeDamage(float value)
    {
        m_summary_damage += (int)(m_summary_damage * value);
    }

    private float m_timer_collision_damage = 0;
    protected void OnTriggerEnter(Collider other)
    {
        if(is_this_enemy_init && other.gameObject == m_player.gameObject && m_timer_collision_damage <= 0 && gameObject != null && m_my_enemy_data.collision_damage > 0)
        {
            m_timer_collision_damage = m_my_enemy_data.no_collision_timer;
            m_player.GetDamage(m_my_enemy_data.collision_damage,null,this, GlobalEnum.TypeFlyingHud.simple, GlobalEnum.TypeAttack.collision);
            StartCoroutine(TimerCollisionPlayer());
        }
    }

    IEnumerator TimerCollisionPlayer()
    {
        while (m_timer_collision_damage>0)
        {
            m_timer_collision_damage -= Time.deltaTime;
            if (m_timer_collision_damage < 0)
                m_timer_collision_damage = 0;
            yield return null;
        }
        yield return null;
    }

    public bool Is_Person_Freeze
    {
        get => is_person_freeze;
        set
        {
            is_person_freeze = value;
            if(value)
            {
                StopLogic();
            }
            else
            {
                StartLogic();
            }
               
        }
    }

    // Start is called before the first frame update
    protected new void Start()
    {
        base.Start();
        m_target_plane.SetActive(false);
    }

    // Update is called once per frame
    protected new void Update()
    {
        if(m_player)
        CalculateDistanceToPlayer(transform, m_player.transform);

        if (m_my_reskin_bodys.Count > 0)
        {
            if(m_my_reskin_bodys[m_my_reskin_bodys.Count-1].m_mesh_render_this_slot.material.mainTexture!= m_my_reskin_bodys[m_my_reskin_bodys.Count - 1].m_texture_this_slot)
            {
                for (int i = 0; i < m_my_reskin_bodys.Count; i++)
                {
                    m_my_reskin_bodys[i].m_mesh_render_this_slot.material.mainTexture = m_my_reskin_bodys[i].m_texture_this_slot;
                }
            }
        }
        if (!is_take_damager_revoxel && is_this_enemy_init)
        {
            float time_locker = 0.5f;
            if (m_prefab_explosion_take_damage != null)
                time_locker = m_prefab_explosion_take_damage.time_locker;
            timer_take_damage_revoxel += Time.deltaTime;
            if(timer_take_damage_revoxel>= time_locker)
            {
                timer_take_damage_revoxel = 0;
                is_take_damager_revoxel = true;
            }
            
        }
        base.Update();
    }

    public void ConfigureEnemy(GameMechanicController game_mech_cntrler, MainCharacter player,
        HUD_CanvasView m_hud_view, ModelDataEnemy data_enemy, LevelMap level_map, ModelData model = null, bool is_fake_circle_shadow_on = false,
        VoxelExplosion voxel_explosion_death_instance = null, VoxelExplosion prefab_voxel_exps_take_damage = null, AudioSource prefab_audio_source = null)
    {

        m_my_audioSource = Instantiate(prefab_audio_source, transform);
        m_my_attack_handler = GetComponent<AttackHandler>();
        m_my_parent_object = GetComponentInParent<EnemyObject>();
        m_skeleton_center_transform = GetComponentInChildren<CenterOfSkeletonVoxel>()?.transform;
        m_mesh_renderer = GetComponentsInChildren<MeshRenderer>();
        color_rim_default = game_mech_cntrler.m_color_rim_effect_on_enemies;
        time_shaking_enemy = game_mech_cntrler.time_shaking_enemy;
        intensitive_shaking = game_mech_cntrler.intensitive_shaking;
        m_my_voxel_explosion = voxel_explosion_death_instance;
        if(prefab_voxel_exps_take_damage!=null)
        m_prefab_explosion_take_damage = prefab_voxel_exps_take_damage;
        m_model = model;
        if (m_my_reskin_bodys.Count>0)
        {
            for(int i=0; i< m_my_reskin_bodys.Count; i++)
            {
                m_my_reskin_bodys[i].m_mesh_render_this_slot.material.mainTexture = m_my_reskin_bodys[i].m_texture_this_slot;
            }
        }

        if (m_my_parts_explosion != null)
        {
            m_my_parts_explosion.Init();
            m_my_parts_explosion.transform.SetParent(null);
        }
        /*
        if(m_my_prefab_voxel_explosion)
        {
            m_my_voxel_explosion = Instantiate(m_my_prefab_voxel_explosion, transform.position, Quaternion.identity);
            if(m_mesh_renderer.Length>0)
            m_my_voxel_explosion.m_texture = m_mesh_renderer[0].material.mainTexture as Texture2D;
            m_my_voxel_explosion.Init();
            m_my_voxel_explosion.gameObject.SetActive(false);
        }
        */
        SetMatProporitiesDefault();
        if (!is_fake_circle_shadow_on)
        {
            FakeCircleShadow fake_circle_shadow = GetComponentInChildren<FakeCircleShadow>();
            if (fake_circle_shadow)
                fake_circle_shadow.gameObject.SetActive(false);
        }
           
        m_my_enemy_data = data_enemy;
        m_my_level_map = level_map;
        m_mechanic_controller = game_mech_cntrler;
        m_player = player;
        ConfigureInstanceEnemy();
        if (m_my_hp_bar == null)
        {
            if(m_hud_view!=null)
            {
                m_my_hp_bar = Instantiate(m_my_hp_bar_prefab, m_hud_view.m_parent_elements_hud.transform);
                m_my_hp_bar.InitBar(m_hud_view, transform, offset_hp_bar);
            }
        }
        ConfigureParametres();
    }

    private void ConfigureParametres()
    {
        SetRunSpeed = m_my_enemy_data.speed_run;
        m_aiming_time = m_my_enemy_data.aiming_time;
        m_reload = m_my_enemy_data.reload;
        m_count_bullet = m_my_enemy_data.count_bullet;
        m_summary_damage = m_my_enemy_data.damage_summary;
        bullet_speed = m_my_enemy_data.bullet_speed;
        m_current_max_hp = m_my_enemy_data.health_summary;
        m_HP = m_my_enemy_data.health_summary;
        m_reward_equipment_chance = m_my_enemy_data.reward_equipment_chance;
        m_reward_heart_chance = m_my_enemy_data.reward_heart_chance;
        m_amount_hearts = m_my_enemy_data.amount_hearts;
        m_my_type = m_my_enemy_data.m_type_enemy;
        m_my_attack_type = m_my_enemy_data.m_attack_type_enemy;
        m_disable_shake = m_my_enemy_data.disable_shake;
        ChangeHP(m_current_max_hp, m_current_max_hp);
        is_this_enemy_init = true;
    
    }

    protected float SetRunSpeed
    {
        get => m_summary_speed;
        set
        {
            if (m_character_controller != null)
            {
                m_summary_speed = value * 6f;
            }
            else if(m_my_nav_mesh_agent != null)
            {
                m_summary_speed = value;
                float speed_nav_mesh = m_summary_speed * 7f;
                m_my_nav_mesh_agent.speed = speed_nav_mesh;
            }
            
        }
    }

    protected virtual void ConfigureInstanceEnemy()
    {
        m_character_controller = GetComponent<CharacterController>();
        m_my_nav_mesh_agent = GetComponent<NavMeshAgent>();
        transform.rotation *= Quaternion.Euler(0, 180, 0);
    }
    public abstract void StartLogic();
    public abstract IEnumerator ShootingLogic();
    public virtual void StopLogic()
    {
        if (m_start_logic_coroutine != null)
        {
            StopCoroutine(m_start_logic_coroutine);
            m_start_logic_coroutine = null;
        }
          
        //m_my_animations_handler.PauseAnimations(0);
    }
    internal void OnTarget()
    {
        m_target_plane.SetActive(true);
    }

    internal void OffTarget()
    {
        m_target_plane.SetActive(false);
    }

    protected void CalculateDistanceToPlayer(Transform my_position, Transform player)
    {
        m_distance_to_player = (int)Vector3.Distance(my_position.position, player.transform.position);
    }

    internal bool is_im_actually_death = false;
    private GameObject m_fx_take_damage_instance;
    private ParticleSystem partical_system_take_damage = null;
    public override void GetDamage(int damage, Vector3 direction, GlobalEnum.TypeFlyingHud type_flying)
    {
        if(!is_im_actually_death)
        {
            damage = CheckDecreaseDamageFromDirection(direction, damage);
            var new_value = m_HP - damage;
            string value_for_flying = $"-{damage.ToString()}";
            m_mechanic_controller.PlaceHUDComponent(transform.position, value_for_flying, type_flying);
            if(!IsPersonInvincibil)
            ChangeHP(new_value, m_current_max_hp);
            direction_damage_reaction = direction;
            if (direction != Vector3.zero)
                DamageReactionShake();
            DamageReactionGlow();
            if (m_fx_take_damage != null)
            {
               FxHandler(m_fx_take_damage, m_skeleton_center_transform.position,
                    m_fx_take_damage_instance, partical_system_take_damage,out m_fx_take_damage_instance, out partical_system_take_damage, m_skeleton_center_transform);
            }
            if (m_HP <= 0 && m_parent.activeSelf)
            {
                is_im_actually_death = true;
                AudioManager.Instance.PlayEnemyDeath(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.empty);
                OnDeathReaction();
                Enemy me = GetComponent<Enemy>();
                m_mechanic_controller.RegisterCoinDrop(transform, m_my_enemy_data.reward_bitcoin_summary);
                if (IsRollCritical(m_reward_equipment_chance *
                                   (m_model?.DataGame.m_battle_pass_data.purchased == true ? 1.1f : 1f)))
                {
                    m_mechanic_controller.RegisterItemDrop(transform);
                }
                if (IsRollCritical(m_reward_heart_chance))
                {
                    for (int i = 0; i < m_my_enemy_data.amount_hearts; i++)
                    {
                        m_mechanic_controller.RegisterItemDrop(transform, GlobalEnum.TypeDropItem.heart);
                    }
                }
                m_mechanic_controller.RegisterXP(m_my_enemy_data.xp_summary);
                on_death?.Invoke();
                //m_my_animations_handler.AnimationDeath(()=> StartCoroutine(OnDeath()));
                Revoxel(direction);
            }
            else
            {
                if (is_take_damager_revoxel)
                {
                    is_take_damager_revoxel = false;
                    TakeDamageRevoxel();
                }
            }
        }
    }

    int CheckDecreaseDamageFromDirection(Vector3 direction,int out_damage)
    {
        if (Vector3.Angle(transform.forward, direction)>90)
        {
            out_damage = (int)((float)out_damage - (float)(out_damage * percent_decrease_damage_from_front));
        }
        return out_damage;
    }

    void TakeDamageRevoxel()
    {
        VoxelExplosion m_my_voxel_explosion_take_damage = Instantiate(m_prefab_explosion_take_damage, transform.position, Quaternion.identity);
        m_mechanic_controller.RegisterInPropBlock(m_my_voxel_explosion_take_damage);
        m_my_voxel_explosion_take_damage.transform.position = transform.position;
        m_my_voxel_explosion_take_damage.gameObject.SetActive(true);
        m_my_voxel_explosion_take_damage.Explosion();
    }

     void Revoxel(Vector3 direction)
    {
        if (m_my_voxel_explosion)
        {
            m_my_voxel_explosion.transform.position = transform.position;
            m_my_voxel_explosion.gameObject.SetActive(true);
            m_my_voxel_explosion.Explosion(direction);
        }
        if (m_my_parts_explosion)
        {
            m_my_parts_explosion.transform.position = transform.position;
            m_my_parts_explosion.transform.rotation = transform.rotation;
            m_my_parts_explosion.gameObject.SetActive(true);
            m_my_parts_explosion.Explosion(direction);
        }
        StartCoroutine(OnDeath());
    }

     private int _count_effects_after_death;
     protected int count_effects_after_death
     {
         get { return _count_effects_after_death; }
         set { _count_effects_after_death = value; }
     }

    internal IEnumerator OnDeath(bool ignore_effects = false)
    {
//        Debug.Log("OnDeath");
        CheckAndExecuteEffect();
        if (!ignore_effects)
        {
            while(count_effects_after_death> 0)
            {
                yield return null;
            }
        }
        if(m_my_hp_bar)
        {
            m_my_hp_bar.IsBarUpdating = false;
            Destroy(m_my_hp_bar.gameObject);
        }
        GameObject fx_instance = Instantiate(m_fx_death, m_skeleton_center_transform.position, Quaternion.identity);
        m_mechanic_controller.RequestOnDestroyEnemy(this.gameObject, fx_instance);
        yield return null;

    }

    public virtual void OnDeathReaction()
    {

    }

    private Coroutine m_shaking_routine = null;
    public virtual void DamageReactionShake()
    {
        if(m_my_parent_object.m_NPC_type != GlobalEnum.Type_NPC.boss && !m_disable_shake)
        {
            if (m_shaking_routine == null)
                m_shaking_routine = StartCoroutine(ShakingEnemy());
            else
            {
                StopCoroutine(m_shaking_routine);
                m_shaking_routine = null;
                m_shaking_routine = StartCoroutine(ShakingEnemy());
            }
        }
    }

    protected void DamageReactionGlow()
    {
               
        if (m_rim_routine == null)
            m_rim_routine = StartCoroutine(RimDamageEffect());
        else
        {
            fraction_rim_effect = 1f;
            StopCoroutine(m_rim_routine);
            m_rim_routine = null;
            m_rim_routine = StartCoroutine(RimDamageEffect());
        }
    }

    private IEnumerator ShakingEnemy()
    {
        float time_shaking = time_shaking_enemy;
        float fraction = 0;
        float timer = 0;
        float nav_mesh_multiplier = 1.5f;
        while(fraction<1)
        {
            fraction = Mathf.Clamp01(timer / time_shaking);
            timer += Time.deltaTime;
            if (fraction < 0.5f)
            {
                if (m_character_controller != null)
                {
                    m_character_controller.Move(direction_damage_reaction.normalized * intensitive_shaking * Time.fixedDeltaTime);
                }
                else if (m_my_nav_mesh_agent.isActiveAndEnabled)
                {
                    m_my_nav_mesh_agent.Move(direction_damage_reaction.normalized * intensitive_shaking * nav_mesh_multiplier * 0.5f * Time.fixedDeltaTime);
                }
            }
            else
            {
                if (m_character_controller != null)
                {
                    m_character_controller.Move(direction_damage_reaction.normalized * -intensitive_shaking * Time.fixedDeltaTime);
                }
                else if (m_my_nav_mesh_agent.isActiveAndEnabled)
                {
                    m_my_nav_mesh_agent.Move(direction_damage_reaction.normalized * -intensitive_shaking * 0.5f * Time.fixedDeltaTime);
                }
            }
            yield return null;
        }
        yield return null;
    }

    private Coroutine m_rim_routine;
    private float fraction_rim_effect = 0;
    private IEnumerator RimDamageEffect()
    {
        float time_glowing = 0.25f;
        float timer = 0;
        float current_value = 0;
        fraction_rim_effect = 0;
        for (int i = 0; i < m_mesh_renderer.Length; i++)
        {
            if (m_mesh_renderer[i].material.HasProperty("_RimPower") && m_mesh_renderer[i].material.HasProperty("_RimColor"))
            {
                m_mesh_renderer[i].material.SetColor("_RimColor", color_rim_default);
                m_mesh_renderer[i].material.SetFloat("_RimPower", 0.1f);
            }
            yield return null;
        }
        while (fraction_rim_effect < 1)
        {
            fraction_rim_effect = Mathf.Clamp01(timer / time_glowing);
            for (int i = 0; i < m_mesh_renderer.Length; i++)
            {
                if (m_mesh_renderer[i].material.HasProperty("_RimPower"))
                {
                    float new_value = Mathf.Lerp(0.1f, 8f, fraction_rim_effect);
                    m_mesh_renderer[i].material.SetFloat("_RimPower", new_value);
                }
                timer += Time.deltaTime;
              
                yield return null;
            }
            timer += Time.deltaTime;
            yield return null;
        }

        SetMatProporitiesDefault();
        m_rim_routine = null;
    }

    void SetMatProporitiesDefault()
    {
        for (int i = 0; i < m_mesh_renderer.Length; i++)
        {
            if(m_mesh_renderer[i].material.HasProperty("_RimPower"))
            {
                m_mesh_renderer[i].material.SetFloat("_RimPower", 8f);
            }
  
        }
    }

    protected Vector3 GetRandomPointOnMap()
    {
        Vector3 empty_destination = Vector3.zero;
        if (m_my_level_map.m_list_corners_map.Count>0)
        {
            Vector3 corner_1 = m_my_level_map.m_list_corners_map[0].position;
            Vector3 corner_2 = m_my_level_map.m_list_corners_map[1].position;
            Vector3 corner_3 = m_my_level_map.m_list_corners_map[2].position;
            Vector3 corner_4 = m_my_level_map.m_list_corners_map[3].position;
            Vector3 random_position = new Vector3(UnityEngine.Random.Range(corner_1.x, corner_4.x), 0, UnityEngine.Random.Range(corner_1.z, corner_2.z));
            empty_destination = random_position;
            empty_destination.y = 0;
        }
      
        return empty_destination;
    }

    protected ProjecttilePersistance GenerateProjectile(float radius_explosion = 1)
    {
        ProjecttilePersistance pr_tile = new ProjecttilePersistance();
        pr_tile.m_my_damage = m_summary_damage;
        pr_tile.m_my_speed_fly = bullet_speed;
        pr_tile.m_radius_explosion = radius_explosion;
        pr_tile.m_master_prtile = this;
        pr_tile.m_can_multihit = true;
        return pr_tile;
    }

    internal float GetDistanceToSomething(Transform something)
    {
        if (transform.gameObject != something.gameObject)
            return Vector3.Distance(transform.position, something.position);
        else return Mathf.Infinity;
    }

    internal Enemy FindNearestEnemyToMe(Func<Enemy, bool> predicate = null)
    {
        Enemy enemy_obj = m_mechanic_controller.EnemyFindNearestEnemyForSomething(transform, predicate);
        return enemy_obj;
    }

    internal Enemy FindNearestEnemyToMeExeptEffect(LastingEffect effect, float distance = 50f)
    {
        Enemy enemy_obj = m_mechanic_controller.EnemyFindNearestEnemyForSomethingExeptEffect(transform, effect,distance);
        return enemy_obj;
    }

    internal List<LastingEffect> m_list_labels_effects_on_me = new List<LastingEffect>();
    virtual internal void RegisterEffectLabel(LastingEffect effect)
    {
        LastingEffect my_effect = new LastingEffect
        {
            m_label_effect = effect.m_label_effect,
            m_value_1 = effect.m_value_1,
            m_value_2 = effect.m_value_2,
            m_value_3 = effect.m_value_3,
            m_value_4 = effect.m_value_4,
            is_this_effect_already_active = effect.is_this_effect_already_active,
            m_fx_effect_1 = effect.m_fx_effect_1,
            m_line_render_1 = effect.m_line_render_1,
            m_is_on_death = effect.m_is_on_death
        };
        if (m_list_labels_effects_on_me.FirstOrDefault(x=> x.m_label_effect == effect.m_label_effect) == null)
        {
            m_list_labels_effects_on_me.Add(my_effect);
            if (my_effect.m_is_on_death)
            {
                count_effects_after_death += 1;
            }
        }
        CheckAndExecuteEffect();
    }

    internal void CheckAndExecuteEffect()
    {
        if (!is_im_actually_death)
        {
            for (int i = 0; i < m_list_labels_effects_on_me.Count; i++)
            {
                LastingEffect effect = m_list_labels_effects_on_me[i];
                if (effect != null)
                {
                    if (effect.m_label_effect == GlobalEnum.ProjecttileEffects._poison)
                    {
                        FxEffectHandler(effect);
                        if (!effect.is_this_effect_already_active)
                        {
                            effect.is_this_effect_already_active = true;
                            int value_damage_pe_second = (int)(effect.m_value_1 * effect.m_value_2);
                            if (gameObject.activeSelf && this.isActiveAndEnabled)
                                StartCoroutine(GetPeriodicDamage(value_damage_pe_second, effect.m_value_3, Mathf.Infinity, GlobalEnum.TypeFlyingHud.damage_poision));
                        }

                    }
                    else if (effect.m_label_effect == GlobalEnum.ProjecttileEffects._blaze)
                    {
                        FxEffectHandler(effect);
                        if (!effect.is_this_effect_already_active)
                        {
                            effect.is_this_effect_already_active = true;
                            int value_damage_pe_second = (int)(effect.m_value_1 * effect.m_value_2);
                            if (gameObject.activeSelf && this.isActiveAndEnabled)
                                StartCoroutine(GetPeriodicDamage(value_damage_pe_second, effect.m_value_3, effect.m_value_4,
                                GlobalEnum.TypeFlyingHud.damage_fire, () =>
                                {
                                    m_list_labels_effects_on_me.Remove(effect);
                                }));
                        }
                    }
                    else if (effect.m_label_effect == GlobalEnum.ProjecttileEffects._freeze)
                    {
                        FxEffectHandler(effect);
                        if (Is_Person_Freeze)
                            Is_Person_Freeze = false;
                        else Is_Person_Freeze = true;
                    }
                    else if (effect.m_label_effect == GlobalEnum.ProjecttileEffects._bolt)
                    {
                        FxEffectHandler(effect);
                        int value_damage = (int)(effect.m_value_1 * effect.m_value_2);
                        GetDamage(value_damage, Vector3.zero, GlobalEnum.TypeFlyingHud.damage_bolt);
                        if (!effect.is_this_effect_already_active)
                        {
                            effect.is_this_effect_already_active = true;
                            Enemy nearest_enemy = FindNearestEnemyToMeExeptEffect(effect, effect.m_value_3);
                            if (nearest_enemy != null)
                            {
                                AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.skill_bolt_damage);
                                if (m_current_lightning_chain == null)
                                {
                                    GameObject instance = Instantiate(effect.m_line_render_1.gameObject, transform.position, Quaternion.identity, transform);
                                    instance.transform.localPosition = Vector3.zero;
                                    m_current_lightning_chain = instance.GetComponent<LineRenderer>();
                                }
                                else m_current_lightning_chain.enabled = true;
                                if (gameObject.activeSelf && this.isActiveAndEnabled)
                                    StartCoroutine(LightningChain(m_current_lightning_chain, nearest_enemy, effect));
                            }
                        }
                        m_list_labels_effects_on_me.Remove(effect);
                    }
                    else if (effect.m_label_effect == GlobalEnum.ProjecttileEffects._aoe_damage)
                    {
                        if (effect != null)
                        {
                            //FxEffectHandler(effect, false);
                            if (gameObject.activeSelf && this.isActiveAndEnabled)
                                StartCoroutine(DeathAOE(effect, effect.m_value_1, (int)effect.m_value_2));
                        }
                    }
                }
            }
        }
        else
        {
            for (int i = 0; i < m_list_labels_effects_on_me.Count; i++)
            {
                LastingEffect effect = m_list_labels_effects_on_me[i];
                if (effect != null)
                {
                    if (effect.m_label_effect == GlobalEnum.ProjecttileEffects._death_bolt)
                    {
                        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.skill_death_bolt_damage);
                        FxEffectHandler(effect, false);
                        if (gameObject.activeSelf && this.isActiveAndEnabled)
                            StartCoroutine(DeathAOE(effect, effect.m_value_1 * effect.m_value_3,
                                damageMult: effect.m_value_2, damage_type: GlobalEnum.TypeFlyingHud.damage_bolt));
                    }
                    else if (effect.m_label_effect == GlobalEnum.ProjecttileEffects._bloodthirst)
                    {
                        m_player.AddHealPoint(0, effect.m_value_1);
                        FxEffectHandler(effect);
                        count_effects_after_death -= 1;
                    }
                    else if (effect.m_label_effect == GlobalEnum.ProjecttileEffects._death_bomb)
                    {
                        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.skill_death_bomb_damage);
                        FxEffectHandler(effect, false);
                        if (gameObject.activeSelf && this.isActiveAndEnabled)
                            StartCoroutine(DeathAOE(effect, effect.m_value_1 * effect.m_value_3, damageMult: effect.m_value_2));
                    }
                    else if (effect.m_label_effect == GlobalEnum.ProjecttileEffects._barrel_death_bolt)
                    {
                        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.skill_death_bomb_damage);
                        if (gameObject.activeSelf && this.isActiveAndEnabled)
                        {
                            var effectBolt = m_mechanic_controller.GetLastingEffect(
                                GlobalEnum.ActiveAbilities.skill_bolt);

                            for (int j = 0; j < m_mechanic_controller.m_list_enemies.Count; j++)
                            {
                                if (Vector3.Distance(m_mechanic_controller.m_list_enemies[j].transform.position, transform.position)<effect.m_value_1 && m_mechanic_controller.m_list_enemies[j]!= this)
                                {
                                    m_mechanic_controller.m_list_enemies[j].RegisterEffectLabel(effectBolt);
                                }
                            }
                            
                            StartCoroutine(DeathAOEBarrel(effect, effect.m_value_1, (int)effect.m_value_2));
                        }
                    }
                    else if (effect.m_label_effect == GlobalEnum.ProjecttileEffects._barrel_death_blaze)
                    {
                        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.skill_death_bomb_damage);
                        if (gameObject.activeSelf && this.isActiveAndEnabled)
                        {
                            var effectBlaze = m_mechanic_controller.GetLastingEffect(
                                GlobalEnum.ActiveAbilities.skill_blaze);

                            for (int j = 0; j < m_mechanic_controller.m_list_enemies.Count; j++)
                            {
                                if (Vector3.Distance(m_mechanic_controller.m_list_enemies[j].transform.position, transform.position)<effect.m_value_1 && m_mechanic_controller.m_list_enemies[j]!= this)
                                {
                                    m_mechanic_controller.m_list_enemies[j].RegisterEffectLabel(effectBlaze);
                                }
                            }
                            
                            StartCoroutine(DeathAOEBarrel(effect, effect.m_value_1, (int)effect.m_value_2, damage_type:GlobalEnum.TypeFlyingHud.damage_fire));
                        }
                    }
                    else if (effect.m_label_effect == GlobalEnum.ProjecttileEffects._barrel_death_poison)
                    {
                        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.skill_death_bomb_damage);
                        if (gameObject.activeSelf && this.isActiveAndEnabled)
                        {
                            var effectBlaze = m_mechanic_controller.GetLastingEffect(
                                GlobalEnum.ActiveAbilities.skill_poison);

                            for (int j = 0; j < m_mechanic_controller.m_list_enemies.Count; j++)
                            {
                                if (Vector3.Distance(m_mechanic_controller.m_list_enemies[j].transform.position, transform.position)<effect.m_value_1 && m_mechanic_controller.m_list_enemies[j]!= this)
                                {
                                    m_mechanic_controller.m_list_enemies[j].RegisterEffectLabel(effectBlaze);
                                }
                            }
                            
                            StartCoroutine(DeathAOEBarrel(effect, effect.m_value_1, (int)effect.m_value_2, damage_type:GlobalEnum.TypeFlyingHud.damage_poision));
                        }
                    }
                }
            }
        }
    }
    IEnumerator DeathAOE(LastingEffect effect, float distance, int damage = 0, float damageMult = 1f, GlobalEnum.TypeFlyingHud damage_type = GlobalEnum.TypeFlyingHud.damage)
    {
        for (int i = 0; i < m_mechanic_controller.m_list_enemies.Count; i++)
        {
//            Debug.Log($"{m_mechanic_controller.m_list_enemies.Count} {m_mechanic_controller.m_list_enemies[i].name} dmg {damage} distance {Vector3.Distance(m_mechanic_controller.m_list_enemies[i].transform.position, transform.position)}");
            if (Vector3.Distance(m_mechanic_controller.m_list_enemies[i].transform.position, transform.position)<distance && m_mechanic_controller.m_list_enemies[i]!= this)
            {
                if(damage == 0)
                m_mechanic_controller.m_list_enemies[i].GetDamage((int)(m_summary_damage*damageMult),Vector3.zero, damage_type);
                else
                {
                    m_mechanic_controller.m_list_enemies[i].GetDamage((int)(damage*damageMult), Vector3.zero, damage_type);
                }
                
                yield return null;
            }
            yield return null;
        }
        count_effects_after_death -= 1;
    }
    
    IEnumerator DeathAOEBarrel(LastingEffect effect, float distance, int damage = 0, float damageMult = 1f, GlobalEnum.TypeFlyingHud damage_type = GlobalEnum.TypeFlyingHud.damage)
    {
        for (int i = 0; i < m_mechanic_controller.m_list_enemies.Count; i++)
        {
            if (Vector3.Distance(m_mechanic_controller.m_list_enemies[i].transform.position, transform.position)<distance && m_mechanic_controller.m_list_enemies[i]!= this)
            {
                if(damage == 0)
                    m_mechanic_controller.m_list_enemies[i].GetDamage((int)(m_summary_damage*damageMult),Vector3.zero, damage_type);
                else
                {
                    m_mechanic_controller.m_list_enemies[i].GetDamage((int)(damage*damageMult), Vector3.zero, damage_type);
                }
            }
        }
        for (int i = 0; i < m_mechanic_controller.m_list_barrels.Count; i++)
        {
            if (Vector3.Distance(m_mechanic_controller.m_list_barrels[i].transform.position, transform.position)<distance && m_mechanic_controller.m_list_barrels[i]!= this)
            {
                if(damage == 0)
                    m_mechanic_controller.m_list_barrels[i].GetDamage((int)(m_summary_damage*damageMult),Vector3.zero, GlobalEnum.TypeFlyingHud.damage_bolt);
                else
                {
                    m_mechanic_controller.m_list_barrels[i].GetDamage((int)(damage*damageMult), Vector3.zero, GlobalEnum.TypeFlyingHud.damage_bolt);
                }
            }
        }
        if (Vector3.Distance(m_mechanic_controller.m_player.transform.position, transform.position)<distance)
        {
            if (damage == 0)
                m_player.GetDamage((int) (m_summary_damage * damageMult), transform, null, damage_type,
                    GlobalEnum.TypeAttack.simple);
            else
            {
                m_player.GetDamage((int) (damage * damageMult), transform, null, damage_type,
                    GlobalEnum.TypeAttack.simple);
            }
        }
        count_effects_after_death -= 1;
        yield return null;
    }

    private LineRenderer m_current_lightning_chain;
    IEnumerator LightningChain(LineRenderer m_bolt_chain_lightning , Enemy nearest_enemy, LastingEffect effect)
    {
        if(m_bolt_chain_lightning != null)
        {
            m_bolt_chain_lightning.enabled = true;
            float timer = 0;
            float fraction = 0;
            m_bolt_chain_lightning.enabled = true;
            m_bolt_chain_lightning.SetPosition(0, m_bolt_chain_lightning.transform.position);
            while (fraction < 1)
            {
                timer += Time.deltaTime;
                fraction = Mathf.Clamp01(timer / 0.2f);
                if(nearest_enemy != null)
                {
                    Vector3 target_position = Vector3.Lerp(m_bolt_chain_lightning.transform.position, nearest_enemy.transform.position, fraction);
                    m_bolt_chain_lightning.SetPosition(1, target_position);
                }
                yield return null;
            }
            yield return new WaitForSeconds(0.5f);
            m_bolt_chain_lightning.enabled = false;
            LastingEffect effect_chain = new LastingEffect
            {
                m_label_effect = effect.m_label_effect,
                m_fx_effect_1 = effect.m_fx_effect_1,
                m_value_1 = effect.m_value_1,
                m_value_2 = effect.m_value_2,
                m_line_render_1 = effect.m_line_render_1,
                is_this_effect_already_active = false
            };
            if (nearest_enemy != null)
                nearest_enemy.RegisterEffectLabel(effect_chain);
        }
      
        yield return null;
    }

    public class FX_Instance
    {
        public GameObject m_fx_instance = null;
        public ParticleSystem m_part_system = null;
    }

    [Serializable]
    public class Minion
    {
        public EnemyObject m_minion_prefab;
        public GameObject m_fx_minion_showUp;
        public string m_name_animation_minion;
    }

    private FX_Instance m_fx_instance_blaze = new FX_Instance();
    private FX_Instance m_fx_instance_bolt = new FX_Instance();
    internal void FxEffectHandler(LastingEffect effect_, bool is_parent_enemy = true)
    {
        if (effect_.m_fx_effect_1 != null)
        {
            if(is_parent_enemy)
            {
                if (effect_.m_label_effect == GlobalEnum.ProjecttileEffects._blaze)
                {
                    if(m_fx_instance_blaze.m_fx_instance == null)
                    {
                        m_fx_instance_blaze.m_fx_instance = Instantiate(effect_.m_fx_effect_1, m_skeleton_center_transform.position, Quaternion.identity.normalized, transform);
                        m_fx_instance_blaze.m_part_system = m_fx_instance_blaze.m_fx_instance.GetComponentInChildren<ParticleSystem>();
                        Destroy(m_fx_instance_blaze.m_fx_instance.gameObject, 2f);
                    }
                    else
                    {
                        m_fx_instance_blaze.m_part_system.time = 0;
                        m_fx_instance_blaze.m_part_system.Clear();
                        m_fx_instance_blaze.m_part_system.Play();
                    }
                        
                }
                else if(effect_.m_label_effect == GlobalEnum.ProjecttileEffects._bolt)
                {
                    if (m_fx_instance_bolt.m_fx_instance == null)
                    {
                        m_fx_instance_bolt.m_fx_instance = Instantiate(effect_.m_fx_effect_1, m_skeleton_center_transform.position, Quaternion.identity.normalized, transform);
                        m_fx_instance_bolt.m_part_system = m_fx_instance_bolt.m_fx_instance.GetComponentInChildren<ParticleSystem>();
                        Destroy(m_fx_instance_bolt.m_fx_instance.gameObject, 2f);
                    }
                    else
                    {
                        m_fx_instance_bolt.m_part_system.time = 0;
                        m_fx_instance_bolt.m_part_system.Clear();
                        m_fx_instance_bolt.m_part_system.Play();
                    }
                }
                else
                {
                    if (effect_.m_fx_gameobject_instance == null)
                    {
                        effect_.m_fx_gameobject_instance = Instantiate(effect_.m_fx_effect_1, m_skeleton_center_transform.position, Quaternion.identity.normalized, transform);
                        effect_.m_partical_system_effect = effect_.m_fx_gameobject_instance.GetComponentInChildren<ParticleSystem>();
                    }
                    else
                    {
                        effect_.m_partical_system_effect.time = 0;
                        effect_.m_partical_system_effect.Clear();
                        effect_.m_partical_system_effect.Play();
                    }
                }
            }
            else
            {
                if (effect_.m_fx_gameobject_instance == null)
                {
                    effect_.m_fx_gameobject_instance = Instantiate(effect_.m_fx_effect_1, m_skeleton_center_transform.position, Quaternion.identity.normalized);
                    effect_.m_partical_system_effect = effect_.m_fx_gameobject_instance.GetComponentInChildren<ParticleSystem>();
                    Destroy(effect_.m_fx_gameobject_instance, 2f);
                }
                else
                {
                    effect_.m_partical_system_effect.time = 0;
                    effect_.m_partical_system_effect.Clear();
                    effect_.m_partical_system_effect.Play();
                }
            }
            
        }
    }

    public override void GetDamage(int damage, Transform object_attack,PersonBase master_of_attack, GlobalEnum.TypeFlyingHud type_flying, GlobalEnum.TypeAttack type_attack)
    {

    }
    protected IEnumerator ParabollaFly(float time_flying, AnimationCurve curve, Transform flying_object,
        Vector3 target_pos, Action on_finish, float time_flagg_1 = 1, Action on_flagg_1 = null,
        AnimationCurve curve_velocity = null, float time_velocity = 0.2f)
    {
        float fraction = 0;
        float timer = 0;
        float fraction_velocity = 0;
        float timer_velocity = 0;
        float offset_from_timer_velocity = 0;
        target_pos.y = flying_object.position.y;
        Vector3 target_position = target_pos;
        Vector3 start_pos = flying_object.position;
        // Debug.Log(target.gameObject.name);
        while (fraction < 1f)
        {
            if (curve_velocity != null && fraction_velocity < 1f)
            {
                timer_velocity += Time.deltaTime;
                fraction_velocity = Mathf.Clamp01(timer_velocity / time_velocity);
                offset_from_timer_velocity = curve_velocity.Evaluate(fraction_velocity);
            }
            else offset_from_timer_velocity = 0;
           
            timer += Time.deltaTime + offset_from_timer_velocity * Time.deltaTime;
            fraction = Mathf.Clamp01(timer / time_flying);

            Vector3 evaluate = Vector3.Lerp(start_pos, target_position, fraction);
            evaluate.y = curve.Evaluate(fraction);

            if (evaluate.y < target_pos.y)
            {
                evaluate.y = target_pos.y;
                if(fraction>0.5f)
                fraction = 1;
            }
            transform.position = evaluate;
            if (fraction >= time_flagg_1)
                on_flagg_1?.Invoke();
            yield return null;
        }
        on_finish?.Invoke();
        yield return null;
    }
    public float GetRandomReload()
    {
        float value = UnityEngine.Random.Range(m_my_enemy_data.reload_min,m_my_enemy_data.reload_max);
        return value;
    }
}
