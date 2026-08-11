using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class SmallSpiderMeleeRunnerEnemy : MeleeEnemy
{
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
        while (timer_idle_walk < m_reload)
        {
            timer_idle_walk += Time.deltaTime;
            if (m_my_nav_mesh_agent.remainingDistance < 4f)
                m_my_nav_mesh_agent.SetDestination(GetRandomPointOnMap());
            yield return null;
        }
        while (Vector3.Distance(transform.position, m_player.transform.position) > m_my_nav_mesh_agent.stoppingDistance)
        {
            m_my_nav_mesh_agent.SetDestination(m_player.transform.position);
            yield return null;
        }
        m_my_nav_mesh_agent.isStopped = true;
        m_my_animations_handler.AnimationShoot(1.5f);

        float timer = 0;
        while (timer < 0.5f)
        {
            timer += Time.deltaTime;
            Vector3 direction_to_player = m_player.transform.position - transform.position;
            direction_to_player.y = 0;
            if (direction_to_player.magnitude > 0)
                transform.rotation = Quaternion.LookRotation(direction_to_player);
            yield return null;
        }
        if (fx_instance_1 == null)
            fx_instance_1 = Instantiate(m_fx_attack, m_shooting_output_positions[0].position, Quaternion.identity, m_shooting_output_positions[0]);
        else
        {
            fx_instance_1.GetComponentInChildren<ParticleSystem>().Clear();
            fx_instance_1.GetComponentInChildren<ParticleSystem>().Play();
        }
        if (Vector3.Distance(transform.position, m_player.transform.position) <= m_my_nav_mesh_agent.stoppingDistance)
        {
            AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_boss_small_spider, false, m_my_audioSource);
            m_player.GetDamage(m_summary_damage,transform, this);
        }
        float cd = 0;
        while (cd < 0.5f)
        {
            cd += Time.deltaTime;
            Vector3 direction_to_player = m_player.transform.position - transform.position;
            direction_to_player.y = 0;
            if (direction_to_player.magnitude > 0)
                transform.rotation = Quaternion.LookRotation(direction_to_player);
            yield return null;
        }
        m_my_nav_mesh_agent.isStopped = false;
        m_start_logic_coroutine = null;
        m_start_logic_coroutine = StartCoroutine(SimpleLogic());
        yield return null;
    }

    public override void DamageReactionShake()
    {
        base.DamageReactionShake();
    }

    public override void OnDeathReaction()
    {
    }

    public override IEnumerator ShootingLogic()
    {
        m_my_animations_handler.AnimationShoot(1.5f);
        yield return new WaitForSeconds(0.5f);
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
