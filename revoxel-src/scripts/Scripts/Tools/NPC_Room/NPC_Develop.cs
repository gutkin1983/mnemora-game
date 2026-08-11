using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class NPC_Develop : MonoBehaviour
{
    [Header("SETTINGS COMPONENTS")]
    [SerializeField] GameObject m_prefab_bullet;
    internal GlobalEnum.IDs_NPC m_id_npc;
    internal Enemy m_enemy_this;

    public void Configure(GameMechanicController mech_cntr, CharactersBalanceCalculations calculator_balance,LevelMap map, MainCharacter player_,
        VoxelExplosion vox, VoxelExplosion vox_take_damage)
    {
        EnemyObject obj_enemy = GetComponent<EnemyObject>();
        if(obj_enemy!=null)
        {
            m_id_npc = obj_enemy.m_name_enemy;
            ModelDataEnemy model_data = calculator_balance.GetModelEnemy(m_id_npc.ToString(), null);
            m_enemy_this = GetComponentInChildren<Enemy>();
            if(model_data!=null)
                m_enemy_this.ConfigureEnemy(mech_cntr, player_, null, model_data, map,null,false, vox,vox_take_damage);
        }
        
    }

    private Coroutine m_shooting_routine;
    public void Shoot()
    {
        if (m_enemy_this.isActiveAndEnabled)
            m_shooting_routine = StartCoroutine(m_enemy_this.ShootingLogic());
    }

    IEnumerator SingleShoot()
    {
        yield return null; 
    }

    public void Run()
    {
        if (m_enemy_this.isActiveAndEnabled)
        m_enemy_this.m_my_animations_handler.AnimationRun();
        if (m_shooting_routine != null)
            StopCoroutine(m_shooting_routine);

    }
    public void Idle()
    {
        if (m_enemy_this.isActiveAndEnabled)
            m_enemy_this.m_my_animations_handler.AnimationIdle();
        if (m_shooting_routine != null)
            StopCoroutine(m_shooting_routine);
    }
    GameObject fx_collision_instance;
    ParticleSystem part_sys_fx_collision;
    WeaponMultipliersConfig conf_current;
    public void GeDamage(WeaponMultipliersConfig conf)
    {
     
        if (m_enemy_this.isActiveAndEnabled)
            m_enemy_this.GetDamage(0, -m_enemy_this.transform.forward, GlobalEnum.TypeFlyingHud.critical);
        if (m_shooting_routine != null)
            StopCoroutine(m_shooting_routine);
        if (conf != null)
        {
            if (conf != conf_current && fx_collision_instance!=null)
            {
                Destroy(fx_collision_instance.gameObject);
                fx_collision_instance = null;
                part_sys_fx_collision = null;
            }
            m_enemy_this.FxHandler(conf.m_prefab_fx_collision, m_enemy_this.m_skeleton_center_transform.position,
                fx_collision_instance, part_sys_fx_collision, out fx_collision_instance, out part_sys_fx_collision, m_enemy_this.transform);
        }
        conf_current = conf;
    }
    public void Death()
    {
        if(m_shooting_routine!=null)
        StopCoroutine(m_shooting_routine);
        if (m_enemy_this.isActiveAndEnabled)
        {
            m_enemy_this.m_my_animations_handler.AnimationDeath(() =>
            {
                m_enemy_this.is_im_actually_death = true;
                StartCoroutine(m_enemy_this.OnDeath());
                m_enemy_this.gameObject.SetActive(false);
            });
        }
        else
        {
            Resp();
            m_enemy_this.m_my_animations_handler.AnimationDeath(() =>
            {
                m_enemy_this.is_im_actually_death = true;
                StartCoroutine(m_enemy_this.OnDeath());
                m_enemy_this.gameObject.SetActive(false);
            });
        }

    }
    public void Resp()
    {
        m_enemy_this.is_im_actually_death = false;
        m_enemy_this.gameObject.SetActive(true);
    }

    LastingEffect my_effect_current;
    public void GiveEffect(LastingEffect effect)
    {
        if (my_effect_current?.m_fx_gameobject_instance != null)
            Destroy(my_effect_current.m_fx_gameobject_instance);
        my_effect_current = effect;
        m_enemy_this.FxEffectHandler(effect);
    }
}
