using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.AI;

public class MeleeRunnerEnemy : MeleeEnemy
{
    [Header("YAKUZA PARAMETRES")]
    [SerializeField] PersonObjectBase m_yakuza_green;
    [SerializeField] PersonObjectBase m_yakuza_white;
    [SerializeField] bool is_this_main_yakuza = false;
    [SerializeField] ConeTargetingController m_my_cone_targeting;

    protected override void ConfigureInstanceEnemy()
    {
        base.ConfigureInstanceEnemy();
        m_last_hp = m_HP;
    }

    private new void Update()
    {
        base.Update();
    }

    public override void StartLogic()
    {
        m_start_logic_coroutine = StartCoroutine(SimpleLogic());
    }
    new IEnumerator Start()
    {
        base.Start();
        m_my_cone_targeting.InitCone();
        m_my_cone_targeting.gameObject.SetActive(false);
        m_mechanic_controller.on_player_died -= OnPlayerDied;
        m_mechanic_controller.on_player_died += OnPlayerDied;
        if(is_this_main_yakuza && m_mechanic_controller)
        {
            m_mechanic_controller.InstantiateAndConfigureEnemy(m_yakuza_green, transform);
            m_mechanic_controller.InstantiateAndConfigureEnemy(m_yakuza_white, transform);
        }
       
        yield return null;
    }

    private void OnDestroy()
    {
        m_mechanic_controller.on_player_died -= OnPlayerDied;
    }
    private void OnPlayerDied()
    {
        /*
        if (m_mechanic_controller.Is_Player_dies)
        {
            StopCoroutine(m_start_logic_coroutine);
            m_start_logic_coroutine = null;
        }
        else
        {
            m_start_logic_coroutine = StartCoroutine(SimpleLogic());
        }
        */
    }

    private GameObject fx_instance_1;
    private IEnumerator SimpleLogic()
    {
        m_my_nav_mesh_agent.SetDestination(GetRandomPointOnMap());
        m_my_animations_handler.AnimationRun();
        float timer_idle_walk = 0f;
        while (timer_idle_walk < m_reload)
        {
            timer_idle_walk += Time.deltaTime;
            if (m_my_nav_mesh_agent.remainingDistance < 4f)
                m_my_nav_mesh_agent.SetDestination(GetRandomPointOnMap());
            yield return null;
        }
        while (Vector3.Distance(transform.position, m_player.transform.position)>4.5f)
        {
            m_my_nav_mesh_agent.SetDestination(m_player.transform.position);
            yield return null;
        }
        m_my_nav_mesh_agent.isStopped = true;
        m_my_animations_handler.AnimationIdle();

        float timer = 0;
        bool is_targeting_finish = false;
        m_my_cone_targeting.gameObject.SetActive(true);
        m_my_animations_handler.AnimationShoot(1 / m_aiming_time * m_multiplier_aim_time);
        StartCoroutine(m_my_cone_targeting.FillingMask(m_aiming_time, () =>
        {
            is_targeting_finish = true;
        }
        ));
        while (!is_targeting_finish)
        {
            timer += Time.deltaTime;
            Vector3 direction_to_player = m_player.transform.position - transform.position;
            direction_to_player.y = 0;
            if(direction_to_player.magnitude>0)
            transform.rotation = Quaternion.LookRotation(direction_to_player);
            yield return null;
        }
        AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_boss_yakuza_kimono_black, false, m_my_audioSource);
        if (Vector3.Distance(transform.position, m_player.transform.position) <= 4.5f)
        {
            m_player.GetDamage(m_summary_damage, transform, this);
        }
        yield return new WaitForSeconds(0.5f);
        m_my_cone_targeting.gameObject.SetActive(false);
        m_my_nav_mesh_agent.isStopped = false;
        StartCoroutine(SimpleLogic());
        yield return null;
    }

    public override IEnumerator ShootingLogic()
    {
        m_my_animations_handler.AnimationShoot(1.5f);
        yield return new WaitForSeconds(0.5f);
        if (fx_instance_1 == null)
        {
            if(m_fx_attack != null)
                fx_instance_1 = Instantiate(m_fx_attack, m_shooting_output_positions[0].position, Quaternion.identity, m_shooting_output_positions[0]);
        }
            
        else
        {
            fx_instance_1.GetComponentInChildren<ParticleSystem>()?.Clear();
            fx_instance_1.GetComponentInChildren<ParticleSystem>()?.Play();
        }
        yield return new WaitForSeconds(0.5f);
        m_my_animations_handler.AnimationIdle();
        yield return null;
    }
}
