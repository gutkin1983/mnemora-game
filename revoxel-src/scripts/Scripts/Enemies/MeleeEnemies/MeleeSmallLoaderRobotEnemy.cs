using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class MeleeSmallLoaderRobotEnemy : MeleeEnemy
{
    [Header("LOADER ROBOT PARAMETRES")]
    public float m_mult_animation_first_attack_speed = 0.5f;

    float m_start_value_speed_run;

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
        m_start_value_speed_run = m_summary_speed;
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


    private IEnumerator SimpleLogic()
    {
        m_my_nav_mesh_agent.isStopped = false;
        yield return new WaitForSeconds(GetRandomReload());
        if (m_mechanic_controller.Is_Player_dies)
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
            m_start_logic_coroutine = null;
            m_start_logic_coroutine = StartCoroutine(SimpleLogic());
        }
        else
        {
            m_my_nav_mesh_agent.SetDestination(m_player.transform.position);
            if(Vector3.Distance(transform.position, m_player.transform.position) > m_my_nav_mesh_agent.stoppingDistance)
            m_my_animations_handler.AnimationRun();
            //yield return new WaitForSeconds(time_waiting_1);
            float timer_speed_slow = 0;
            while (Vector3.Distance(transform.position, m_player.transform.position) > m_my_nav_mesh_agent.stoppingDistance)
            {
                timer_speed_slow += Time.deltaTime;
                if (timer_speed_slow > m_my_enemy_data.m_value_1)
                    SetRunSpeed = m_start_value_speed_run;
                m_my_nav_mesh_agent.SetDestination(m_player.transform.position);
                yield return null;
            }
            m_my_nav_mesh_agent.isStopped = true;
            yield return new WaitForSeconds(0.2f);
            m_my_animations_handler.AnimationShoot(m_mult_animation_first_attack_speed);
            yield return new WaitForSeconds(0.2f);
            DamagePlayer();
            float summary_speed = m_summary_speed - m_summary_speed * 0.5f;
            SetRunSpeed = summary_speed;
            m_start_logic_coroutine = null;
            m_start_logic_coroutine = StartCoroutine(SimpleLogic());
            yield return null;
        }

    }

    private GameObject fx_instance_1;
    private ParticleSystem partical_system_attack_1;
    private void DamagePlayer()
    {
        AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_boss_loader_robot, false, m_my_audioSource);
        if (Vector3.Distance(transform.position, m_player.transform.position) < m_my_nav_mesh_agent.stoppingDistance && !m_mechanic_controller.Is_Player_dies)
            m_player.GetDamage(m_summary_damage, transform, this);
    }

    public override IEnumerator ShootingLogic()
    {
        m_my_animations_handler.AnimationShoot(1.5f);
        GameObject fx_instance_1 = null;
        List<GameObject> m_list_fx_attack = new List<GameObject>();
        fx_instance_1 = Instantiate(m_fx_attack, m_shooting_output_positions[0]);
        m_list_fx_attack.Add(fx_instance_1);
        yield return new WaitForSeconds(m_reload);
        m_list_fx_attack.ForEach(x => Destroy(x));
        m_my_animations_handler.AnimationIdle();

    }
}
