using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class BossSpiderMeleeRunnerEnemy : MeleeEnemy
{
    [Header("BOSS SPIDER PARAMETRES")]
    [SerializeField] PersonObjectBase m_small_spider_prefab;
    [SerializeField] int m_count_small_spiders_per_stack =3;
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
    GameObject fx_instance_1 = null;
    private IEnumerator SimpleLogic()
    {
        m_my_nav_mesh_agent.SetDestination(GetRandomPointOnMap());
        m_my_animations_handler.AnimationRun();
        float timer_idle_walk = 0f;
        while(timer_idle_walk < m_reload)
        {
            timer_idle_walk += Time.deltaTime;
            if (m_my_nav_mesh_agent.remainingDistance < 4f)
                m_my_nav_mesh_agent.SetDestination(GetRandomPointOnMap());
            yield return null;
        }

        while (Vector3.Distance(transform.position, m_player.transform.position) > 4.5f)
        {
            m_my_nav_mesh_agent.SetDestination(m_player.transform.position);
            yield return null;
        }
        m_my_nav_mesh_agent.isStopped = true;
       
        float timer = 0;
        bool is_targeting_finish = false;
        m_my_cone_targeting.gameObject.SetActive(true);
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
            if (direction_to_player.magnitude > 0)
                transform.rotation = Quaternion.LookRotation(direction_to_player);
            yield return null;
        }
        AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_boss_spider, false, m_my_audioSource);
        m_my_animations_handler.AnimationShoot(1/m_aiming_time);
        if (fx_instance_1 == null)
            fx_instance_1 = Instantiate(m_fx_attack, m_shooting_output_positions[0].position, Quaternion.identity);
        else
        {
            fx_instance_1.transform.position = m_shooting_output_positions[0].position;
            fx_instance_1.GetComponentInChildren<ParticleSystem>().Clear();
            fx_instance_1.GetComponentInChildren<ParticleSystem>().Play();
        }
        if (Vector3.Distance(transform.position, m_player.transform.position) <= 4.5f)
        {
            m_player.GetDamage(m_summary_damage,transform,this);
        }
        yield return new WaitForSeconds(0.5f);
        m_my_cone_targeting.gameObject.SetActive(false);
        m_my_nav_mesh_agent.isStopped = false;
        m_start_logic_coroutine = null;
        m_start_logic_coroutine = StartCoroutine(SimpleLogic());
        yield return null;
    }

    private int count_angry_trigger = 0;
    public override void DamageReactionShake()
    {
        int percent_1 = (90 * m_current_max_hp) / 100;
        int percent_2 = (60 * m_current_max_hp) / 100;
        int percent_3 = (40 * m_current_max_hp) / 100;
        int percent_4 = (20 * m_current_max_hp) / 100;
        int percent_5 = (5 * m_current_max_hp) / 100;
        if ((m_HP <= percent_1 && m_HP > percent_2 && count_angry_trigger == 0) ||
            (m_HP <= percent_2 && m_HP > percent_3 && count_angry_trigger == 1) ||
            (m_HP <= percent_3 && m_HP > percent_4 && count_angry_trigger == 2) ||
            (m_HP <= percent_4 && m_HP > percent_5 && count_angry_trigger == 3) ||
            (m_HP <= percent_5 && m_HP > 0 && count_angry_trigger == 4))
        {
            count_angry_trigger += 1;
            StartCoroutine(RespSmallSpiders());
            //Debug.Log(count_angry_trigger);
        }
        base.DamageReactionShake();
    }

    public override void OnDeathReaction()
    {
        if (m_start_logic_coroutine != null)
        {
            StopCoroutine(m_start_logic_coroutine);
            m_start_logic_coroutine = null;
        }
        m_my_nav_mesh_agent.isStopped = true;
    }

    private IEnumerator RespSmallSpiders()
    {
       // Debug.Log($"Small spiders GO");
        for(int i =0; i< m_count_small_spiders_per_stack; i++)
        {
            m_mechanic_controller.InstantiateAndConfigureEnemy(m_small_spider_prefab, transform);
            yield return new WaitForSeconds(0.3f);
        }
       
        yield return null;
    }

    public override IEnumerator ShootingLogic()
    {
        m_my_animations_handler.AnimationShoot(1.5f);
       
        if (fx_instance_1 == null)
            fx_instance_1 = Instantiate(m_fx_attack, m_shooting_output_positions[0].position, Quaternion.identity, m_shooting_output_positions[0]);
        else
        {
            fx_instance_1.GetComponentInChildren<ParticleSystem>().Clear();
            fx_instance_1.GetComponentInChildren<ParticleSystem>().Play();
        }

        m_my_animations_handler.AnimationIdle();
        yield return null;
    }

}
