using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class RangeFlamethrowerEnemy : RangeEnemy
{
    [Header("FLAMETHROWER PARAMETRES")]
    public float half_angle_area_damage = 45f;
    public float distance_damage = 5f;
    public float m_mult_animation_first_attack_speed = 0.5f;
    public float m_time_before_first_attack = 0.5f;
    public float m_time_before_sec_attack = 0.5f;
    [SerializeField] ConeTargetingController m_my_cone_target;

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


    private IEnumerator SimpleLogic()
    {
        m_my_animations_handler.AnimationIdle();
        m_my_cone_target.gameObject.SetActive(false);
        yield return new WaitForSeconds(GetRandomReload());
        m_my_nav_mesh_agent.isStopped = false;
        m_my_animations_handler.AnimationRun();
        if (m_mechanic_controller.Is_Player_dies)
        {
            m_my_nav_mesh_agent.SetDestination(GetRandomPointOnMap());
         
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
            m_my_nav_mesh_agent.SetDestination(GetRandomPointOnMap());
            float timer_idle_walk = 0f;
            while (timer_idle_walk < m_reload)
            {
                timer_idle_walk += Time.deltaTime;
                if (m_my_nav_mesh_agent.remainingDistance < 4f)
                    m_my_nav_mesh_agent.SetDestination(GetRandomPointOnMap());
                yield return null;
            }
            m_my_nav_mesh_agent.isStopped = true;
            float timer_aim = 0;
            m_my_cone_target.gameObject.SetActive(true);
            StartCoroutine(m_my_cone_target.FillingMask(m_aiming_time, null));
            m_my_animations_handler.AnimationIdle();
            while (timer_aim<m_aiming_time)
            {
                timer_aim += Time.deltaTime;
                Vector3 dir_on_player = m_player.transform.position - transform.position;
                dir_on_player.y = 0;
                transform.rotation = Quaternion.Slerp(transform.rotation, Quaternion.LookRotation(dir_on_player),Time.deltaTime * 30f);
                yield return null;
            }
            float timer_damage = 0;
            m_my_animations_handler.AnimationShoot();
            yield return new WaitForSeconds(0.5f);

            FxHandler(m_fx_attack, m_shooting_output_positions[0].position,
  fx_instance_1, partical_system_attack_1, out fx_instance_1, out partical_system_attack_1, m_shooting_output_positions[0], false, true);
            AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_melee_pyrocleaner, false, m_my_audioSource);

            while (timer_damage< m_my_enemy_data.m_value_1)
            {
                Vector3 dir_on_player = m_player.transform.position - transform.position;
                if (Vector3.Angle(transform.forward, dir_on_player) < half_angle_area_damage &&
                    Vector3.Distance(transform.position, m_player.transform.position) <distance_damage)
                    m_player.GetDamage((int)(m_summary_damage * Time.deltaTime), transform, this);

                timer_damage += Time.deltaTime;
                yield return null;
            }
            m_my_animations_handler.AnimationSpecial_1();
            partical_system_attack_1.Stop();
            yield return new WaitForSeconds(0.5f);
            m_start_logic_coroutine = null;
            m_start_logic_coroutine = StartCoroutine(SimpleLogic());
            yield return null;
        }

    }

    private GameObject fx_instance_1;
    private ParticleSystem partical_system_attack_1;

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
