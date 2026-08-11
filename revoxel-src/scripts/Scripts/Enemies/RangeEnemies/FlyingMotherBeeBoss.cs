using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class FlyingMotherBeeBoss : MeleeEnemy
{
    [Header("MotherBee Parametres")]
    [SerializeField] Minion m_my_minion;
    [SerializeField] float radius_damage = 4;
    [SerializeField] float radius_spawn = 5;
    [SerializeField] Transform m_resp_point_minion;
    private Vector3 m_start_point;
    Vector3 direction_to_player = new Vector3();
    private bool is_detect_locked = false;
    // Start is called before the first frame update
    private new void Awake()
    {
        base.Awake();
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
    // Update is called once per frame
    float timer_curve = 0;
    new void Update()
    {
        //m_fiil_hp.transform.position = transform.position + new Vector3(0, 1.5f, 0);
        base.Update();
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
            m_start_logic_coroutine = StartCoroutine(SimpleMovement());
        }
        */
    }

    protected override void ConfigureInstanceEnemy()
    {
        base.ConfigureInstanceEnemy();
        m_last_hp = m_HP;
        m_start_point = transform.position;
    }
    public override void StartLogic()
    {
        m_start_logic_coroutine = StartCoroutine(SimpleMovement());
    }

    private IEnumerator DetectionRotation()
    {
        while (true)
        {
            if (!is_detect_locked)
            {
                direction_to_player = m_player.transform.position - transform.position;
                direction_to_player.y = 0;
                transform.rotation = Quaternion.Slerp(transform.rotation, Quaternion.LookRotation(direction_to_player), Time.deltaTime * 30f);
                yield return null;
            }
            yield return null;
        }
    }
    private GameObject fx_instance_1 = null;
    private IEnumerator SimpleMovement()
    {
        float timer_sfx = 1;
        float timer_spawn = 0;
        bool is_bee_attack = false;
        int count_steps_respawn = 0;
        m_my_nav_mesh_agent.isStopped = true;
        m_my_animations_handler.AnimationRun();
        yield return new WaitForSeconds(GetRandomReload());
        //StartCoroutine(DetectionRotation());
        m_my_nav_mesh_agent.isStopped = false;
        Vector3 end_pos = m_my_level_map.GetRandomPointOnMap();
        while (true)
        {
            if(!is_bee_attack)
            timer_spawn += Time.deltaTime;

            if (Vector3.Distance(transform.position,m_player.transform.position) <= radius_damage)
            {
                m_my_nav_mesh_agent.isStopped = true;
                timer_sfx += Time.deltaTime;
                int damage_summary = (int)(m_summary_damage * Time.deltaTime);
                if (damage_summary < 1) damage_summary = 1;
                m_player.GetDamage(damage_summary, transform, this);
                m_my_animations_handler.AnimationShoot(1f / m_multiplier_aim_time);
                direction_to_player = m_player.transform.position - transform.position;
                direction_to_player.y = 0;
                if(direction_to_player!= Vector3.zero)
                transform.rotation = Quaternion.LookRotation(direction_to_player);
                if (timer_sfx >= 1)
                {
                    AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_flying_bee, false, m_my_audioSource);
                    timer_sfx = 0;
                }
                is_bee_attack = true;
               yield return null;
            }
            else
            {
                m_my_nav_mesh_agent.SetDestination(end_pos);
                m_my_nav_mesh_agent.isStopped = false;
                is_bee_attack = false;
                m_my_animations_handler.AnimationRun();
                yield return null;
            }
            if (!is_bee_attack)
            {
                m_resp_point_minion.position = m_my_level_map.GetRandomPointOnMapInRadius(m_player.transform, radius_spawn);
                if (timer_spawn >= m_my_enemy_data.m_value_1 && timer_spawn < m_my_enemy_data.m_value_2 && count_steps_respawn<1)
                {
                    GameObject resp_fx = Instantiate(m_my_minion.m_fx_minion_showUp, m_resp_point_minion.position, Quaternion.identity);
                    m_my_animations_handler.AnimationSpecial_1();
                    m_mechanic_controller.InstantiateAndConfigureEnemy(m_my_minion.m_minion_prefab, m_resp_point_minion);
                    end_pos = m_my_level_map.GetRandomPointOnMap();
                    count_steps_respawn += 1;
                    yield return new WaitForSeconds(1f);
                }
                if (timer_spawn >= m_my_enemy_data.m_value_2 && timer_spawn < m_my_enemy_data.m_value_3 && count_steps_respawn < 2)
                {
                    for(int i = 0; i<2;i++)
                    {
                        GameObject resp_fx = Instantiate(m_my_minion.m_fx_minion_showUp, m_resp_point_minion.position, Quaternion.identity);
                        m_my_animations_handler.AnimationSpecial_1();
                        m_mechanic_controller.InstantiateAndConfigureEnemy(m_my_minion.m_minion_prefab, m_resp_point_minion);
                        end_pos = m_my_level_map.GetRandomPointOnMap();
                        yield return new WaitForSeconds(1f);
                    }
                    count_steps_respawn += 1;
                    yield return null;
                }
                if (timer_spawn >= m_my_enemy_data.m_value_3 && count_steps_respawn < 3)
                {
                    for (int i = 0; i < 4; i++)
                    {
                        GameObject resp_fx = Instantiate(m_my_minion.m_fx_minion_showUp, m_resp_point_minion.position, Quaternion.identity);
                        m_my_animations_handler.AnimationSpecial_1();
                        m_mechanic_controller.InstantiateAndConfigureEnemy(m_my_minion.m_minion_prefab, m_resp_point_minion);
                        end_pos = m_my_level_map.GetRandomPointOnMap();
                        yield return new WaitForSeconds(1f);
                    }
                    timer_spawn = 0;
                    count_steps_respawn = 0;
                    yield return null;
                }
            }
         
            yield return null;
        }
    }

    private void StableRotationPosition()
    {
        // transform.position = new Vector3(transform.position.x, m_start_point.y, transform.position.z);
        transform.rotation = Quaternion.Euler(0, transform.rotation.eulerAngles.y, 0);
    }

    public override void DamageReactionShake()
    {
        base.DamageReactionShake();
    }

    public override IEnumerator ShootingLogic()
    {
        yield return null;
    }
}
