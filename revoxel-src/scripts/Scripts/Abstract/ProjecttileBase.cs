using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;
using System.Linq;
using GameCore.Scripts.Map;

public abstract class ProjecttileBase : MonoBehaviour
{
    [SerializeField] protected GameObject m_fx_walls;
    [SerializeField] protected GameObject m_fx_enemy;
    [SerializeField] GlobalEnum.IDsItemsEquipment m_id_my_weapon;
    public bool is_this_stuck_in_enemy = false;
    [SerializeField] StuckingPrjTile m_stucking_prefab;
    [SerializeField] protected GameObject m_fx_trail;
    [SerializeField] protected GameObject m_fx_trail_critical_death;
    protected GlobalEnum.TypeCollision m_type_collision;
    protected Vector3 direction_fly;
    internal float m_my_speed_fly;
    internal GlobalEnum.TypeFlyingHud type_damage = GlobalEnum.TypeFlyingHud.simple;
    internal float m_radius_explosion;
    internal Coroutine StartFlyingCoroutine = null;
    internal Coroutine StartDropingCoroutine = null;
    protected GlobalEnum.TypeTarget m_type_target;
    protected Transform m_my_current_target;
    protected bool m_Is_time_to_destroy;
    protected Action m_on_destroy_from_master;
    internal List<LastingEffect> m_list_effects_on_this_prtile = new List<LastingEffect>();
    internal List<SpecificationItem> m_list_effects_from_specifications = new List<SpecificationItem>();
    protected Vector3 point_restart_movement;
    private int m_damage;
    internal int m_damage_summary_non_bosses;
    internal int m_damage_summary_melee;
    internal int m_damage_summary_range;
    internal int m_damage_summary_flying;
    internal int m_damage_summary_turret;
    internal int m_damage_summary_grenader;
    internal int m_my_damage_from_start;
    internal PersonBase m_my_master;
    internal PersonBase m_my_target;
    internal bool m_can_multihit;
    internal float m_no_move_time;
    internal bool m_critical_death;
    protected GameMechanicController m_mechanic_controller;
    // Start is called before the first frame update

    public void Configure(GameMechanicController mechanicController)
    {
        m_mechanic_controller = mechanicController;
    }
    
    public int m_my_damage
    {
        get => m_damage;
        set
        {
            if (value <= 0)
            {
                m_damage = (int)(m_my_damage_from_start * 0.5f);
            }
            else
            {
                if(value >= (int)(m_my_damage_from_start * 0.5f))
                {
                    m_damage = value;
                }
                else
                {
                    m_damage = (int)(m_my_damage_from_start * 0.5f);
                }     
            }
        }
    }

    public void ChangeMyDamage(float percent_change, bool is_increase)
    {
        if(is_increase)
        {
            m_damage += (int)(m_damage * percent_change);
            m_damage_summary_non_bosses += (int)(m_damage_summary_non_bosses * percent_change);
            m_damage_summary_melee += (int)(m_damage_summary_melee * percent_change);
            m_damage_summary_range += (int)(m_damage_summary_range * percent_change);
            m_damage_summary_flying += (int)(m_damage_summary_flying * percent_change);
            m_damage_summary_turret += (int)(m_damage_summary_turret * percent_change);
            m_damage_summary_grenader += (int)(m_damage_summary_grenader * percent_change);
        }
        else
        {
            m_damage -= (int)(m_damage * percent_change);
            m_damage_summary_non_bosses -= (int)(m_damage_summary_non_bosses * percent_change);
            m_damage_summary_melee -= (int)(m_damage_summary_melee * percent_change);
            m_damage_summary_range -= (int)(m_damage_summary_range * percent_change);
            m_damage_summary_flying -= (int)(m_damage_summary_flying * percent_change);
            m_damage_summary_turret -= (int)(m_damage_summary_turret * percent_change);
            m_damage_summary_grenader -= (int)(m_damage_summary_grenader * percent_change);
        }

        if (m_damage < 0.5f * m_my_damage_from_start) m_damage = (int)(m_my_damage_from_start * 0.5f);
        if (m_damage_summary_non_bosses< 0.5f * m_my_damage_from_start) m_damage_summary_non_bosses = (int)(m_my_damage_from_start * 0.5f);
        if (m_damage_summary_melee < 0.5f * m_my_damage_from_start) m_damage_summary_melee = (int)(m_my_damage_from_start * 0.5f);
        if (m_damage_summary_range < 0.5f * m_my_damage_from_start) m_damage_summary_range = (int)(m_my_damage_from_start * 0.5f);
        if (m_damage_summary_flying < 0.5f * m_my_damage_from_start) m_damage_summary_flying = (int)(m_my_damage_from_start * 0.5f);
        if (m_damage_summary_turret < 0.5f * m_my_damage_from_start) m_damage_summary_turret = (int)(m_my_damage_from_start * 0.5f);
        if (m_damage_summary_grenader < 0.5f * m_my_damage_from_start) m_damage_summary_grenader = (int)(m_my_damage_from_start * 0.5f);

    }

    public bool IsTimeToDestroy
    {
        get => m_Is_time_to_destroy;
        set
        {
            m_Is_time_to_destroy = value;
            if (value)
            {
                //GameObject fx_walls = Instantiate(m_fx_walls, transform.position, Quaternion.identity);
                //Destroy(fx_walls, 5);
                StartCoroutine(DestroyMe());
            }   
        }
    }

    private IEnumerator DestroyMe()
    {
        m_on_destroy_from_master?.Invoke();
        yield return new WaitForEndOfFrame();
        Destroy(gameObject);
    }

    public abstract IEnumerator StartFlySimple(Vector3 direction_shoot, Transform player, GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple
        , GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy, Transform target=null, Action on_finish_flying = null);

    public abstract IEnumerator DropingProjectile(Vector3 direction_shoot, Vector3 point, GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple
    , GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy, Transform target = null, Action on_dropped = null);

    public abstract void Fly(Vector3 direction_shoot, Transform player, GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple
        , GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy, Transform target = null);

    public abstract void Droping(Vector3 direction_shoot, Vector3 point, GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple
    , GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy, Transform target = null, Action on_dropped = null);

    private bool is_damage_was_taken = false;
    private Enemy enemy;
    public void SimpleCollisionWithEnemy(Collider other)
    {

        if (other.gameObject.layer == (int)GlobalEnum.LayersCollsion.Enemies)
        {
            Enemy current_enemy_hit = other.gameObject.GetComponent<Enemy>();
            if (enemy != current_enemy_hit)
            {
                enemy = other.gameObject.GetComponent<Enemy>();

                if ((last_hit_enemy_ricochet != null && enemy != last_hit_enemy_ricochet)
                    || (last_hit_enemy_PiercingShot!=null && enemy != last_hit_enemy_PiercingShot))
                    is_damage_was_taken = false;

                if (enemy.gameObject.activeSelf && !is_damage_was_taken)
                {
                    EnableEffects(() => IsTimeToDestroy = true, other);
                    AudioManager.Instance.PlayWeaponCollision(m_id_my_weapon, GlobalEnum.IDsItemsEquipment.empty);
                    GetDamageOfType(enemy);
                    if (m_fx_enemy != null)
                    {
                        GameObject fx_collision = Instantiate(m_fx_enemy, enemy.transform.position, Quaternion.identity);
                        Destroy(fx_collision, 5);
                    }
                    else if (is_this_stuck_in_enemy && m_fx_enemy == null && enemy.m_skeleton_center_transform != null && m_stucking_prefab != null)
                    {
                        /*
                        GameObject instance_clone = Instantiate(m_stucking_prefab.gameObject, enemy.m_skeleton_center_transform.position - transform.forward * 0.1f,
                            transform.rotation * Quaternion.Euler(UnityEngine.Random.Range(-45, 45), UnityEngine.Random.Range(-45, 45), 0), enemy.transform);
                        */
                    }
                    is_damage_was_taken = true;
                }
            }
       

            // GameObject fx_enemy = Instantiate(m_fx_enemy, transform.position, Quaternion.identity);
            // Destroy(fx_enemy, fx_enemy.GetComponent<ParticleSystem>().main.duration);
        }
        else if (other.gameObject.layer == (int)GlobalEnum.LayersCollsion.Walls && other.GetComponent<ShieldsAbylity>() == null)
        {
            if (m_fx_walls != null)
            {
                GameObject fx_walls = Instantiate(m_fx_walls, transform.position, Quaternion.identity);
                Destroy(fx_walls, 5);
            }
            //AudioManager.Instance.PlayWeaponCollision(m_id_my_weapon, GlobalEnum.IDsItemsEquipment.empty);
            EnableEffects(() => IsTimeToDestroy = true, other);
            
            other.GetComponent<ObstacleDestroyable>()?.GetDamage(m_damage, direction_fly);
        }
    }

    private void GetDamageOfType(Enemy enemy, float damage_increase = 1f)
    {
        switch(enemy.m_my_type)
        {
            case GlobalEnum.Type_NPC.melee:
                enemy.GetDamage((int)(m_damage_summary_melee * damage_increase), direction_fly, type_damage);
                break;
            case GlobalEnum.Type_NPC.range:
                enemy.GetDamage((int)(m_damage_summary_range * damage_increase), direction_fly, type_damage);
                break;
            case GlobalEnum.Type_NPC.flying:
                enemy.GetDamage((int)(m_damage_summary_flying * damage_increase), direction_fly, type_damage);
                break;
            case GlobalEnum.Type_NPC.turret:
                enemy.GetDamage((int)(m_damage_summary_turret * damage_increase), direction_fly, type_damage);
                break;
            case GlobalEnum.Type_NPC.grenade:
                enemy.GetDamage((int)(m_damage_summary_grenader * damage_increase), direction_fly, type_damage);
                break;
            case GlobalEnum.Type_NPC.boss:
                enemy.GetDamage((int)(m_damage * damage_increase), direction_fly, type_damage);
                break;
        }
    }

    public void SimpleCollisionWithPlayer(Collider other)
    {

        if (other.gameObject.layer == (int)GlobalEnum.LayersCollsion.Player)
        {
            MainCharacter player = other.gameObject.GetComponent<MainCharacter>();
            player.GetDamage(m_my_damage,transform,m_my_master);
            AudioManager.Instance.PlayWeaponCollision(m_id_my_weapon, GlobalEnum.IDsItemsEquipment.empty);
            EnableEffects(() => IsTimeToDestroy = true, other);
            //Instantiate(m_fx_enemy, transform.position, Quaternion.identity);
        }
        else if (other.gameObject.layer == (int)GlobalEnum.LayersCollsion.Walls)
        {
            if(m_fx_walls!=null)
            {
                GameObject fx_walls = Instantiate(m_fx_walls, transform.position, Quaternion.identity);
                Destroy(fx_walls, 5);
            }
            AudioManager.Instance.PlayWeaponCollision(m_id_my_weapon, GlobalEnum.IDsItemsEquipment.empty);
            EnableEffects(() => IsTimeToDestroy = true, other);
            
            other.GetComponent<ObstacleDestroyable>()?.GetDamage(m_damage, direction_fly);
        }
    }

    internal void EnableEffects(Action on_finish_effect, Collider collider_object)
    {
        bool is_control_death_catch = false;
        bool is_ricochet_over = false;
        for(int i=0; i< m_list_effects_on_this_prtile.Count; i++)
        {
            switch (m_list_effects_on_this_prtile[i].m_label_effect)
            {
                case GlobalEnum.ProjecttileEffects._bouncy_wall:
                  
                    if(m_can_multihit && collider_object.gameObject.layer == (int)GlobalEnum.LayersCollsion.Walls && count_bounce_walls < m_list_effects_on_this_prtile[i].m_value_1)
                    {
                        BounceWalls(on_finish_effect, collider_object, m_list_effects_on_this_prtile[i]);
                        is_control_death_catch = true;
                    }
                    break;
                case GlobalEnum.ProjecttileEffects._ricochet:
                    if(m_can_multihit && collider_object.gameObject.layer == (int)GlobalEnum.LayersCollsion.Enemies)
                    {
                        Ricochet(on_finish_effect, collider_object, m_list_effects_on_this_prtile[i], ref is_control_death_catch, ref is_ricochet_over);
                    }
                    break;
                case GlobalEnum.ProjecttileEffects._bloodthirst:
                    if (collider_object.gameObject.layer == (int)GlobalEnum.LayersCollsion.Enemies)
                    {
                        Bloodthirst(on_finish_effect, collider_object, m_list_effects_on_this_prtile[i]);
                    }
                    break;
                case GlobalEnum.ProjecttileEffects._poison:
                    if (collider_object.gameObject.layer == (int)GlobalEnum.LayersCollsion.Enemies)
                    {
                        Poison(on_finish_effect, collider_object, m_list_effects_on_this_prtile[i]);
                    }
                    break;
                case GlobalEnum.ProjecttileEffects._blaze:
                    if (collider_object.gameObject.layer == (int)GlobalEnum.LayersCollsion.Enemies)
                    {
                        Blaze(on_finish_effect, collider_object, m_list_effects_on_this_prtile[i]);
                    }
                    break;
                case GlobalEnum.ProjecttileEffects._freeze:
                    if (collider_object.gameObject.layer == (int)GlobalEnum.LayersCollsion.Enemies)
                    {
                        Freeze(on_finish_effect, collider_object, m_list_effects_on_this_prtile[i]);
                    }
                    break;
                case GlobalEnum.ProjecttileEffects._bolt:
                    if (collider_object.gameObject.layer == (int)GlobalEnum.LayersCollsion.Enemies)
                    {
                        Bolt(on_finish_effect, collider_object, m_list_effects_on_this_prtile[i]);
                    }
                    break;
                case GlobalEnum.ProjecttileEffects._piercing_shot:
                    if (m_can_multihit && (collider_object.gameObject.layer == (int)GlobalEnum.LayersCollsion.Enemies || 
                        collider_object.gameObject.layer == (int)GlobalEnum.LayersCollsion.Player))
                    {
                        PiercingShot(on_finish_effect, collider_object, m_list_effects_on_this_prtile[i], ref is_control_death_catch, is_ricochet_over);
                    }
                    break;
                case GlobalEnum.ProjecttileEffects._death_bolt:
                    if (collider_object.gameObject.layer == (int)GlobalEnum.LayersCollsion.Enemies)
                    {
                        DeathBolt(on_finish_effect, collider_object, m_list_effects_on_this_prtile[i]);
                    }
                    break;
                case GlobalEnum.ProjecttileEffects._death_bomb:
                    if (collider_object.gameObject.layer == (int)GlobalEnum.LayersCollsion.Enemies)
                    {
                        DeathBomb(on_finish_effect, collider_object, m_list_effects_on_this_prtile[i]);
                    }
                    break;
                case GlobalEnum.ProjecttileEffects._critical_death:
                    if (collider_object.gameObject.layer == (int)GlobalEnum.LayersCollsion.Enemies)
                    {
                        CriticalDeath(on_finish_effect, collider_object, m_list_effects_on_this_prtile[i]);
                    }
                    break;
                case GlobalEnum.ProjecttileEffects._aoe_damage:
                    if (collider_object.gameObject.layer == (int)GlobalEnum.LayersCollsion.Enemies || collider_object.gameObject.layer == (int)GlobalEnum.LayersCollsion.Walls)
                    {
                        AOE_Damage(on_finish_effect, collider_object, m_list_effects_on_this_prtile[i]);
                    }
                    break;
                case GlobalEnum.ProjecttileEffects._stack_damage:
                    if (collider_object.gameObject.layer == (int)GlobalEnum.LayersCollsion.Enemies)
                    {
                        StackDamage(m_list_effects_on_this_prtile[i]);
                    }
                    break;
            }
        }
        if(!is_control_death_catch)
            on_finish_effect?.Invoke();
    }

    int count_bounce_walls = 0;
    int count_ricochet = 0;
    int layerMask_walls = 1 << 9;
    Collider last_bounce_object = null;
    private void BounceWalls(Action on_finish_effect, Collider collider_object, LastingEffect my_effect)
    {
        RaycastHit hit;
        if (Physics.Raycast(point_restart_movement, transform.TransformDirection(Vector3.forward), out hit, Mathf.Infinity,
            layerMask_walls) && last_bounce_object != collider_object)
        {
            last_bounce_object = collider_object;
            Vector3 normal_vector = new Vector3(hit.normal.x, 0, hit.normal.z);
            Vector3 reflectVec = Vector3.Reflect(hit.point - point_restart_movement, normal_vector);
            if (Vector3.Angle(reflectVec, normal_vector) < 45)
            {
                float angle_ = 45 - Vector3.Angle(reflectVec, normal_vector);
                reflectVec = Quaternion.Euler(0, angle_, 0) * reflectVec;
            }
            transform.rotation = Quaternion.LookRotation(reflectVec);
            point_restart_movement = transform.position;
            ChangeMyDamage(1f-my_effect.m_value_2,false);
            count_bounce_walls += 1;
        }
    }

    Enemy last_hit_enemy_ricochet = null;
    private List<Enemy> all_hit_enemy_ricochet = new List<Enemy>();
    private void Ricochet(Action on_finish_effect, Collider collider_object, LastingEffect my_effect,
        ref bool isControlDeathCatch,
        ref bool isRicochetOver)
    {
        Enemy hited_enemy = collider_object.gameObject.GetComponent<Enemy>();
        if (hited_enemy != null)
        {
            last_hit_enemy_ricochet = hited_enemy;
            Enemy nearest_enemy = hited_enemy.FindNearestEnemyToMe(e => 
                e != hited_enemy && 
                count_ricochet < Mathf.RoundToInt(my_effect.m_value_1) &&
                !all_hit_enemy_ricochet.Contains(e) &&                                          //check non-hit enemies first
                Vector3.SqrMagnitude(transform.position - e.transform.position) <=
                my_effect.m_value_4 * my_effect.m_value_4 * my_effect.m_value_3 *
                my_effect.m_value_3);

            if (nearest_enemy == null)
            {
                all_hit_enemy_ricochet.Clear();            //if none non-hit enemies found, reset list, so enemies are hit one by one again
                nearest_enemy = hited_enemy.FindNearestEnemyToMe(e => 
                    e != hited_enemy && 
                    count_ricochet < Mathf.RoundToInt(my_effect.m_value_1) &&
                    Vector3.SqrMagnitude(transform.position - e.transform.position) <=
                    my_effect.m_value_4 * my_effect.m_value_4 * my_effect.m_value_3 *
                    my_effect.m_value_3);
            }
  
            if (count_ricochet > 0 && count_ricochet <= Mathf.RoundToInt(my_effect.m_value_1))
                ChangeMyDamage(my_effect.m_value_2,false);
            
            count_ricochet += 1;

            if (nearest_enemy != null)
            {
                all_hit_enemy_ricochet.Add(nearest_enemy);
                Vector3 new_direction = nearest_enemy.transform.position - transform.position;
                new_direction.y = 0;
                transform.rotation = Quaternion.LookRotation(new_direction);
                
                isControlDeathCatch = true;
            }

            if (count_ricochet > Mathf.RoundToInt(my_effect.m_value_1))
            {
                isControlDeathCatch = false;
                isRicochetOver = true;
            }
        }
    }

    private void Bloodthirst(Action on_finish_effect, Collider collider_object, LastingEffect my_effect)
    {
        Enemy hited_enemy = collider_object.gameObject.GetComponent<Enemy>();
        if (hited_enemy != null)
        {
            hited_enemy.RegisterEffectLabel(my_effect);
        }
    }

    private void Poison(Action on_finish_effect, Collider collider_object, LastingEffect my_effect)
    {
        Enemy hited_enemy = collider_object.gameObject.GetComponent<Enemy>();
        if (hited_enemy != null)
        {
            hited_enemy.RegisterEffectLabel(my_effect);
        }
    }
    private void Blaze(Action on_finish_effect, Collider collider_object, LastingEffect my_effect)
    {
        Enemy hited_enemy = collider_object.gameObject.GetComponent<Enemy>();
        if (hited_enemy != null)
        {
            hited_enemy.RegisterEffectLabel(my_effect);
        }
    }
    private void Freeze(Action on_finish_effect, Collider collider_object, LastingEffect my_effect)
    {
        Enemy hited_enemy = collider_object.gameObject.GetComponent<Enemy>();
        if (hited_enemy != null)
        {
            hited_enemy.RegisterEffectLabel(my_effect);
        }
    }
    private void Bolt(Action on_finish_effect, Collider collider_object, LastingEffect my_effect)
    {
        Enemy hited_enemy = collider_object.gameObject.GetComponent<Enemy>();
        if (hited_enemy != null)
        {
            hited_enemy.RegisterEffectLabel(my_effect);
        }
    }
    Enemy last_hit_enemy_PiercingShot = null;
    int count_Piercing_shot_trigger = 0;

    private void PiercingShot(Action on_finish_effect, Collider collider_object, LastingEffect my_effect,
        ref bool isControlDeathCatch, bool isRicochetOver)
    {
        if(collider_object.gameObject.layer == (int)GlobalEnum.LayersCollsion.Enemies)
        {
            if (m_list_effects_on_this_prtile.FirstOrDefault(x =>
                    x.m_label_effect == GlobalEnum.ProjecttileEffects._ricochet) != null
                && !isRicochetOver)
            {
                return;
            }

            Enemy hited_enemy = collider_object.gameObject.GetComponent<Enemy>();
            if (count_Piercing_shot_trigger >= Mathf.RoundToInt(my_effect.m_value_2))
            {
                hited_enemy = null;
            }
            
            if (count_Piercing_shot_trigger > 0)
                ChangeMyDamage(my_effect.m_value_1, false);
            
            if (hited_enemy != null)
            {
                last_hit_enemy_PiercingShot = hited_enemy;
                is_damage_was_taken = false;
                isControlDeathCatch = true;
                count_Piercing_shot_trigger += 1;
            }
        }
        else if(collider_object.gameObject.layer == (int)GlobalEnum.LayersCollsion.Player)
        {
            StartCoroutine(DamageWasTakenCD());
        }
    }

    IEnumerator DamageWasTakenCD()
    {
        yield return new WaitForSeconds(2f);
        is_damage_was_taken = false;
    }

    private void DeathBolt(Action on_finish_effect, Collider collider_object, LastingEffect my_effect)
    {
        Enemy hited_enemy = collider_object.gameObject.GetComponent<Enemy>();
        if (hited_enemy != null)
        {
            
            hited_enemy.RegisterEffectLabel(my_effect);
        }
    }

    private void DeathBomb(Action on_finish_effect, Collider collider_object, LastingEffect my_effect)
    {
        Enemy hited_enemy = collider_object.gameObject.GetComponent<Enemy>();
        if (hited_enemy != null)
        {
            hited_enemy.RegisterEffectLabel(my_effect);
        }
    }

    private void CriticalDeath(Action on_finish_effect, Collider collider_object, LastingEffect my_effect)
    {
        if(m_critical_death)
        {
            Enemy hited_enemy = collider_object.gameObject.GetComponent<Enemy>();
            if (hited_enemy != null && hited_enemy.m_my_type!= GlobalEnum.Type_NPC.boss)
            {
                hited_enemy.GetDamage(hited_enemy.m_current_max_hp, Vector3.zero, GlobalEnum.TypeFlyingHud.critical);
                if (hited_enemy.is_im_actually_death)
                {
                    StartCoroutine(m_mechanic_controller.CreateCriticalDeathEffect(hited_enemy));
                }
            }
            m_critical_death = false;
        }
    }

    private void AOE_Damage(Action on_finish_effect, Collider collider_object, LastingEffect my_effect)
    {
        for (int i = 0; i < m_mechanic_controller.m_list_enemies.Count; i++)
        {
            if (Vector3.Distance(m_mechanic_controller.m_list_enemies[i].transform.position, transform.position) < my_effect.m_value_1 && m_mechanic_controller.m_list_enemies[i].gameObject != collider_object.gameObject)
            {
                m_mechanic_controller.m_list_enemies[i].GetDamage((int)my_effect.m_value_2, Vector3.zero, GlobalEnum.TypeFlyingHud.damage);
            }
        }
    }

    private void StackDamage(LastingEffect my_effect)
    {
        float incresed_damage = my_effect.m_value_1 * Mathf.Min(m_no_move_time / my_effect.m_value_2, 1f);
        ChangeMyDamage(incresed_damage, true);
    }

    protected void ExplosionOnDrop()
    {
        if (Vector3.Distance(transform.position, m_my_current_target.position) < 4f)
        {
            PersonBase my_target = m_my_current_target.GetComponent<PersonBase>();
            if (my_target!= null)
            {
                my_target.GetDamage(m_my_damage, transform,m_my_master, GlobalEnum.TypeFlyingHud.damage, GlobalEnum.TypeAttack.simple);
            }
        }
       
        GameObject fx_walls = Instantiate(m_fx_walls, transform.position, Quaternion.identity);
        Destroy(fx_walls, 5);
    }

    protected void TrailHandler()
    {
        var fx_trail = m_fx_trail;
        if (m_critical_death)
        {
            fx_trail = m_fx_trail_critical_death;
        }
        
        if (m_fx_trail != null)
        {
            GameObject trail = Instantiate(fx_trail, transform.position, Quaternion.identity, transform);
            TrailProjecttile trail_prjct = trail.GetComponent<TrailProjecttile>();
            if (trail_prjct && trail_prjct.m_trail_renderer)
            {
                trail_prjct.m_trail_renderer.time *= 1/m_my_speed_fly;
            }
        }
    }
}


