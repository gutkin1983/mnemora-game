using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class MeleeBarrierEnemy : MeleeEnemy
{
    [Header("LOADER ROBOT PARAMETRES")]
    public float m_mult_animation_first_attack_speed = 0.5f;
    public float m_time_before_first_attack = 0.5f;
    public float m_time_before_sec_attack = 0.5f;
    [SerializeField] ConeTargetingController m_my_cone_target;
    public float distance_targeting = 4f;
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
        m_start_value_speed_run = SetRunSpeed;
        m_start_logic_coroutine = StartCoroutine(SimpleLogic());
    }
    new IEnumerator Start()
    {
        base.Start();
        percent_decrease_damage_from_front = 0.5f;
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
        m_my_cone_target.gameObject.SetActive(false);
        m_my_animations_handler.AnimationIdle();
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
            m_my_animations_handler.AnimationRun();
            //yield return new WaitForSeconds(time_waiting_1);
            float timer_speed_slow = 0;
            while (Vector3.Distance(transform.position, m_player.transform.position) > distance_targeting)
            {
                timer_speed_slow += Time.deltaTime;
                if (timer_speed_slow > m_my_enemy_data.m_value_1)
                    SetRunSpeed = m_start_value_speed_run;
                m_my_nav_mesh_agent.SetDestination(m_player.transform.position);
                yield return null;
            }
            m_my_nav_mesh_agent.isStopped = true;
            float time_rotation = 0;
            float fraction_rotation = 0;
            while(fraction_rotation < 1)
            {
                time_rotation += Time.deltaTime;
                fraction_rotation = Mathf.Clamp01(time_rotation / 0.2f);
                Vector3 dir_player = m_player.transform.position - transform.position;
                dir_player.y = 0;
                transform.rotation = Quaternion.Lerp(transform.rotation, Quaternion.LookRotation(dir_player), fraction_rotation);
                yield return null;
            }
            m_my_animations_handler.AnimationShoot(m_mult_animation_first_attack_speed);
            bool is_aiming = true;
            m_my_cone_target.gameObject.SetActive(true);
            StartCoroutine(m_my_cone_target.FillingRectMask(m_aiming_time, () => is_aiming = false));
            while (is_aiming)
            {
                yield return null;
            }
            WaveDamagePlayer();
            yield return new WaitForSeconds(0.2f);
            /*
            GameObject fx_instance_1 = null;
            List<GameObject> m_list_fx_attack = new List<GameObject>();
            fx_instance_1 = Instantiate(m_fx_attack, m_shooting_output_positions[0]);
            m_list_fx_attack.Add(fx_instance_1);
            float timer_sfx = 0;
            while (Vector3.Distance(transform.position, m_player.transform.position) < m_my_nav_mesh_agent.stoppingDistance && !m_mechanic_controller.Is_Player_dies)
            {
                Vector3 direction_to_player = m_player.transform.position - transform.position;
                direction_to_player.y = 0;
                transform.rotation = Quaternion.LookRotation(direction_to_player);
                timer_attack += Time.deltaTime;
                timer_sfx += Time.deltaTime;
                int damage_summary = (int)(m_summary_damage * Time.deltaTime);
                if (damage_summary < 1) damage_summary = 1;
                m_player.GetDamage(damage_summary, transform, this);
                if (timer_sfx > 1)
                {
                    AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_melee_bucket);
                    timer_sfx = 0;
                }
                yield return null;
            }
            m_list_fx_attack.ForEach(x => Destroy(x));
            if (timer_attack > 0)
            {
                yield return new WaitForSeconds(m_reload);
                m_my_animations_handler.AnimationIdle();
            }
            m_my_nav_mesh_agent.isStopped = false;
            m_start_logic_coroutine = null;
            m_start_logic_coroutine = StartCoroutine(SimpleLogic());
            */
            m_start_logic_coroutine = null;
            m_start_logic_coroutine = StartCoroutine(SimpleLogic());
            yield return null;
        }

    }

    private void DamagePlayer()
    {
        FxHandler(m_fx_attack, m_shooting_output_positions[0].position,
     fx_instance_1, partical_system_attack_1, out fx_instance_1, out partical_system_attack_1, m_shooting_output_positions[0], false, true);
        AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_boss_loader_robot, false, m_my_audioSource);
        if (Vector3.Distance(transform.position, m_player.transform.position) < m_my_nav_mesh_agent.stoppingDistance && !m_mechanic_controller.Is_Player_dies)
            m_player.GetDamage(m_summary_damage, transform, this);
    }
    private GameObject fx_instance_1;
    private ParticleSystem partical_system_attack_1;
    private void WaveDamagePlayer()
    {
        FxHandler(m_fx_attack, m_shooting_output_positions[0].position,
    fx_instance_1, partical_system_attack_1, out fx_instance_1, out partical_system_attack_1, m_shooting_output_positions[0], false, true);
        AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_range_barrier, false, m_my_audioSource);
        m_my_attack_handler.Shoot(m_player.transform, m_shooting_output_positions[0].transform.forward, m_shooting_output_positions[0],
            GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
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
