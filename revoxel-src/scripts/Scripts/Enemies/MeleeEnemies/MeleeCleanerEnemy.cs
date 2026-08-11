using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class MeleeCleanerEnemy : MeleeEnemy
{
    [Header("CLEANER PARAMETRES")]
    public float m_mult_dash_distance = 0.5f;
    public float m_mult_dash_speed = 0.5f;
    public bool is_this_pyrocleaner = false;
    public GameObject trail_object;
    [Header("PYROCLEANER PARAMETRES")]
    [SerializeField] float distance_step_fire = 1f;
    [SerializeField] GameObject m_prefab_oil_fire_fx_trail;
    [SerializeField] Transform m_point_resp_oil;
    [SerializeField] OnTriggerEnterAction m_prefab_fire_spreads;
    [SerializeField] float cd_firespread_damage = 0.5f;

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
        //m_main_object_oil_fire_fx.SetActive(false);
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
    GameObject fx_instance_1;
    ParticleSystem partical_system_attack_1;
    List<OnTriggerEnterAction> list_firespreads_objects = new List<OnTriggerEnterAction>();
    private IEnumerator SimpleLogic()
    {
        m_my_nav_mesh_agent.isStopped = false;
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
            float timer_before_dash = 0;
            while (timer_before_dash < GetRandomReload())
            {
                timer_before_dash += Time.deltaTime;
                m_my_nav_mesh_agent.SetDestination(m_player.transform.position);
                yield return null;
            }
            m_my_nav_mesh_agent.isStopped = true;
            m_my_animations_handler.AnimationShoot(1.5f);
            float timer_attack = 0;
            Vector3 direction_dash = Vector3.zero;
            if (Mathf.Abs(transform.position.x - m_player.transform.position.x) > Mathf.Abs(transform.position.z - m_player.transform.position.z))
            {
                if (m_player.transform.position.x < transform.position.x)
                    direction_dash = Vector3.left;
                else direction_dash = Vector3.right;
            }
            else
            {
                if (m_player.transform.position.z < transform.position.z)
                    direction_dash = Vector3.back;
                else direction_dash = Vector3.forward;
            }
            bool is_damage_get = false;
            GameObject current_trail_oil = null;
           
            Vector3 current_pos = transform.position;
            bool is_oil_instantiated = false;
            AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_melee_cleaner, false, m_my_audioSource);
            transform.rotation = Quaternion.LookRotation(direction_dash);
            yield return new WaitForSeconds(m_my_enemy_data.m_value_1);
            if (trail_object != null) trail_object.SetActive(true);
            while (timer_attack < m_mult_dash_speed)
            {
                FxHandler(m_fx_attack, m_shooting_output_positions[0].position,
     fx_instance_1, partical_system_attack_1, out fx_instance_1, out partical_system_attack_1, m_shooting_output_positions[0], false, true);
                timer_attack += Time.deltaTime;
                m_my_nav_mesh_agent.Move(direction_dash.normalized * m_mult_dash_distance);
                if (is_this_pyrocleaner)
                {
                    if (Vector3.Distance(current_pos, transform.position) > distance_step_fire)
                    {
                        if (!is_oil_instantiated)
                        {
                            current_trail_oil = Instantiate(m_prefab_oil_fire_fx_trail, m_point_resp_oil);
                            current_trail_oil.transform.localPosition = Vector3.zero;
                            Destroy(current_trail_oil, m_my_enemy_data.m_value_2);
                            is_oil_instantiated = true;
                        }
                        if(current_trail_oil)
                        {
                            OnTriggerEnterAction fire_spread = Instantiate(m_prefab_fire_spreads, transform.position,Quaternion.identity);
                            fire_spread.m_my_collider.enabled = false;
                            fire_spread.on_trigger_player += () => DamageMyEnemy(fire_spread);
                            list_firespreads_objects.Add(fire_spread);
                            current_pos = transform.position;
                        }
                    }
                }
              
                if (Vector3.Distance(transform.position , m_player.transform.position) <2f && !is_damage_get)
                {
                    if (is_this_pyrocleaner)
                    {
                        int damage = (int)(m_summary_damage * m_my_enemy_data.m_value_3);
                        m_player.GetDamage(damage, transform, this);
                    }
                    else 
                        m_player.GetDamage(m_summary_damage, transform, this);
                    is_damage_get = true;
                }
                  
                yield return null;
            }

            if (is_this_pyrocleaner)
            {
                m_my_animations_handler.AnimationSpecial_1();
                yield return new WaitForSeconds(0.5f);
                FxHandler(m_fx_attack, m_shooting_output_positions[0].position,
      fx_instance_1, partical_system_attack_1, out fx_instance_1, out partical_system_attack_1, m_shooting_output_positions[0], false, true);
                AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_melee_pyrocleaner, false,m_my_audioSource);
                if (current_trail_oil) current_trail_oil.transform.SetParent(null);
                list_firespreads_objects.Reverse();
                list_firespreads_objects.ForEach(x =>
                {
                    if (current_trail_oil)
                        x.transform.SetParent(current_trail_oil.transform);
                    x.m_my_fx.SetActive(true);
                    x.m_my_collider.enabled = true;
                });
                list_firespreads_objects.Clear();
            }
            yield return new WaitForSeconds(0.5f);
            m_start_logic_coroutine = null;
            if (trail_object != null) trail_object.SetActive(false);
            
            m_start_logic_coroutine = StartCoroutine(SimpleLogic());
            yield return null;
        }

    }

    private void DamageMyEnemy(OnTriggerEnterAction trigger)
    {
        if (trigger.is_trigger_open)
        {
            trigger.is_trigger_open = false;
            trigger.SwitchTrigger(m_my_enemy_data.m_value_4);
            if(m_player) m_player.GetDamage(m_summary_damage , transform, this);
        }
    }

    public override void OnDeathReaction()
    {
        base.OnDeathReaction();
        list_firespreads_objects.ForEach(x => Destroy(x));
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
