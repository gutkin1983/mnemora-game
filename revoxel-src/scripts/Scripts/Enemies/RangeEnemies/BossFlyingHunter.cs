using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

public class BossFlyingHunter : RangeEnemy
{
    [Header("HUNTER_PARAMETERS")]
    [SerializeField] ConeTargetingController m_targetting_aim;
    [SerializeField] Transform m_main_gun;
    [SerializeField] Transform m_laser_guns;
    [SerializeField] List<LineRenderer> m_lasers;
    [SerializeField] List<Transform> m_list_start_point_laser;
    [SerializeField] float speed_rotation_laser_guns = 5f;
    [SerializeField] float m_recoil_multiplier = 0.5f;
    [SerializeField] float m_aiming_speed = 2f;
    [SerializeField] GameObject m_fx_preshot;
    public AnimationCurve m_curve_laser_active;
    public Transform m_transform_end_position_laser;
    public float widht_laser = 6f;
    public LayerMask layerMask_raycast_laser = -1;
    private Vector3 m_start_point;
    Vector3 direction_to_player = new Vector3();
    private bool is_detect_locked = true;
    private float m_speed_rotation_detection = 15;
    private Quaternion start_rotation_maing_gun;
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
        m_targetting_aim.InitCone();
        m_targetting_aim.gameObject.SetActive(false);
        start_rotation_maing_gun = m_main_gun.localRotation;
       // StartCoroutine(RotateLaserGuns());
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
        StableRotationPosition();
        base.Update();
        // m_character_controller.Move(Vector3.down);
        m_lasers.ForEach(x => x.SetPosition(0, x.transform.position));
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
        m_lasers.ForEach(x => x.enabled = false);
    }
    
    public override void StartLogic()
    {
        m_start_logic_coroutine = StartCoroutine(SimpleMovement());
        StartCoroutine(DetectionRotation());
    }
    private IEnumerator DetectionRotation()
    {
        while (true)
        {
            float fraction = 0;
            float timer = 0;
            m_laser_guns.transform.eulerAngles = Vector3.zero;
            while (fraction < 1)
            {
                m_laser_guns.localPosition = Vector3.zero;
                if (!is_detect_locked)
                {
                    direction_to_player = m_player.transform.position - transform.position;
                    direction_to_player.y = 0;
                    transform.rotation = Quaternion.Slerp(transform.rotation, Quaternion.LookRotation(direction_to_player), Time.deltaTime * m_speed_rotation_detection);
                }
                timer += Time.deltaTime;
                fraction = Mathf.Clamp01(timer / speed_rotation_laser_guns);
                m_laser_guns.transform.eulerAngles = Vector3.Lerp(new Vector3(0,0,0),new Vector3(0,360,0),fraction);
                yield return null;
            }
                
            yield return null;
        }
    }

    private IEnumerator ShootingMainGun(Action on_finish)
    {
        List<int> list_random_values = new List<int>();
        for (int i = 0; i < 5; i++)
        {
            list_random_values.Add(i);
        }
        System.Random RND = new System.Random();
        for (int i = 0; i < list_random_values.Count; i++)
        {
            int tmp = list_random_values[0];
            list_random_values.RemoveAt(0);
            list_random_values.Insert(RND.Next(list_random_values.Count), tmp);
        }

        int count_step_rotation = 0;
        while (count_step_rotation < 5)
        {
            float fraction_rotation = 0;
            float timer_rotation = 0;
            Quaternion current_rotation = m_main_gun.localRotation;
            float angle = 0;

            if (list_random_values[count_step_rotation] == 0) angle = 35f;
            else if (list_random_values[count_step_rotation] == 1) angle = 20f;
            else if (list_random_values[count_step_rotation] == 2) angle = 0;
            else if (list_random_values[count_step_rotation] == 3) angle = -20f;
            else if (list_random_values[count_step_rotation] == 4) angle = -35f;
            while (fraction_rotation < 1)
            {
                timer_rotation += Time.deltaTime;
                fraction_rotation = Mathf.Clamp01(timer_rotation / 0.1f);
                m_main_gun.localRotation = Quaternion.Slerp(current_rotation, Quaternion.Euler(0, angle, 0), fraction_rotation);
                yield return null;
            }
            Vector3 direction_to_player = m_player.transform.position - transform.position;
            FxHandler(m_fx_attack, m_shooting_output_positions[0].position,
            fx_instance_1, m_particle_attack_fx, out fx_instance_1, out m_particle_attack_fx, m_shooting_output_positions[0], false, true);
            AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_range_terminator, false, m_my_audioSource);
            m_my_attack_handler.Shoot(m_player.transform, m_main_gun.transform.forward, m_shooting_output_positions[0], GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
            RecoilMainGun();
            count_step_rotation += 1;
            yield return null;
        }
        m_main_gun.localRotation = start_rotation_maing_gun;
        on_finish?.Invoke();
        yield return null;
    }

    private void RecoilMainGun()
    {
        if (m_my_nav_mesh_agent.isActiveAndEnabled)
        {
                m_my_nav_mesh_agent.isStopped = false;
            m_my_nav_mesh_agent.Move(-transform.forward.normalized * m_recoil_multiplier* Time.fixedDeltaTime);
        }
    }

    private GameObject fx_instance_1 = null;
    private ParticleSystem m_particle_attack_fx = null;

    private GameObject fx_attack_instance_2 = null;
    private ParticleSystem m_particle_attack_fx_2 = null;
    private GameObject fx_instance_2 = null;
    private ParticleSystem m_particle_fx_preshot = null;
    private GameObject fx_instance_preshot = null;
    List<GameObject> m_list_fx_attack = new List<GameObject>();
    private bool is_trigger_angry = false;

    private IEnumerator SimpleMovement()
    {
            m_my_nav_mesh_agent.isStopped = false;
        float timer_idle_walk = 0f;
        if (!is_trigger_angry)
            m_my_animations_handler.AnimationRun();
        while (timer_idle_walk < m_reload)
        {
            timer_idle_walk += Time.deltaTime;
            if (m_my_nav_mesh_agent.remainingDistance < 4f)
                m_my_nav_mesh_agent.SetDestination(GetRandomPointOnMap());
            yield return null;
        }
        is_detect_locked = false;
        m_my_nav_mesh_agent.isStopped = true;
        m_my_nav_mesh_agent.ResetPath();
        m_targetting_aim.gameObject.SetActive(true);
        bool is_aiming_finish = false;
        StartCoroutine(m_targetting_aim.FillingMask(m_aiming_time,()=> is_aiming_finish = true));
        while(!is_aiming_finish)
        {
            yield return null;
        }
        is_detect_locked = true;
        bool is_maingun_finish = false;
        StartCoroutine(ShootingMainGun(()=> is_maingun_finish = true));
        while(!is_maingun_finish)
        {
            yield return null;
        }

        yield return new WaitForSeconds(1f);
        m_targetting_aim.gameObject.SetActive(false);
        m_start_logic_coroutine = StartCoroutine(SimpleMovement());
        yield return null; 
    }

    private IEnumerator SwitchOnLasers(Action on_finish)
    {
        m_my_nav_mesh_agent.isStopped = true;
        m_my_animations_handler.AnimationShoot();
        yield return new WaitForSeconds(1f);
        m_lasers.ForEach(x => x.enabled = true);
        float fraction_lasers = 0;
        float timer = 0;
        while (fraction_lasers < 1)
        {
            timer += Time.deltaTime;
            fraction_lasers = Mathf.Clamp01(timer / m_my_enemy_data.m_value_2);
            for (int i = 0; i < m_lasers.Count; i++)
            {
                m_lasers[i].SetPosition(0, m_list_start_point_laser[i].position);
                m_lasers[i].SetPosition(1, m_list_start_point_laser[i].position + m_list_start_point_laser[i].forward * 100);
                float widht_laser_ = Mathf.Lerp(0, widht_laser, fraction_lasers);
                m_lasers[i].widthMultiplier = widht_laser_;
                RaycastHit hit;
                if (Physics.Raycast(m_list_start_point_laser[i].position - new Vector3(0, 3, 0), m_list_start_point_laser[i].forward * 100,
                    out hit, Mathf.Infinity, layerMask_raycast_laser))
                {
                    m_player.GetDamage((int)(m_summary_damage * Time.deltaTime), transform, this);
                }
            }
            yield return null;
        }
        m_lasers.ForEach(x => x.enabled = false);
        m_my_animations_handler.AnimationSpecial_1();
        on_finish?.Invoke();
    }

    private void SetFXs()
    {
        if (fx_instance_1 == null)
        {
            fx_instance_1 = Instantiate(m_fx_attack, m_shooting_output_positions[0].position, Quaternion.identity, m_shooting_output_positions[0]);
            m_list_fx_attack.Add(fx_instance_1);
        }
        else
        {
            fx_instance_2.SetActive(true);
            fx_instance_2.GetComponentInChildren<ParticleSystem>().Clear();
            fx_instance_2.GetComponentInChildren<ParticleSystem>().Play();
        }
        if (fx_instance_2 == null)
        {
            fx_instance_2 = Instantiate(m_fx_attack, m_shooting_output_positions[1].position, Quaternion.identity, m_shooting_output_positions[1]);
            m_list_fx_attack.Add(fx_instance_2);
        }
        else
        {
            fx_instance_2.SetActive(true);
            fx_instance_2.GetComponentInChildren<ParticleSystem>().Clear();
            fx_instance_2.GetComponentInChildren<ParticleSystem>().Play();
        }

    }

    private void StableRotationPosition()
    {
        // transform.position = new Vector3(transform.position.x, m_start_point.y, transform.position.z);
        transform.rotation = Quaternion.Euler(0, transform.rotation.eulerAngles.y, 0);
    }

    private int count_angry_trigger = 0;
    private Coroutine m_routine_lasers = null;
    public override void DamageReactionShake()
    {
        int percent_1 = (50 * m_current_max_hp) / 100;
        int percent_2 = (25 * m_current_max_hp) / 100;
        int percent_3 = (5 * m_current_max_hp) / 100;
        if ((m_HP <= percent_1 && m_HP > percent_2 && count_angry_trigger == 0) ||
            (m_HP <= percent_2 && m_HP > percent_3 && count_angry_trigger == 1) ||
            (m_HP <= percent_3 && m_HP > 0 && count_angry_trigger == 2))
        {
            is_trigger_angry = true;
            if(m_routine_lasers == null)
            m_routine_lasers = StartCoroutine(SwitchOnLasers(() => is_trigger_angry = false));
            else
            {
                StopCoroutine(m_routine_lasers);
                m_routine_lasers = StartCoroutine(SwitchOnLasers(() => is_trigger_angry = false));
            }
            count_angry_trigger += 1;
        }
        base.DamageReactionShake();
    }

    public override IEnumerator ShootingLogic()
    {
        /*
        float fraction_laser = 0;
        float timer = 0;
        m_animation_handler_tv_boss.AttackAnimation();
        m_transform_end_position_laser.position = m_laser.transform.position;
        m_transform_end_position_laser.Translate(m_laser.transform.forward * 50, Space.World);
        m_laser.enabled = true;
        while (fraction_laser < 1)
        {
            timer += Time.deltaTime;
            fraction_laser = Mathf.Clamp01(timer / 0.2f);
            Vector3 end_pos = Vector3.Lerp(m_laser.transform.position, m_transform_end_position_laser.position, fraction_laser);
            // Debug.Log(end_pos);
            m_laser.SetPosition(1, end_pos);
            float widht_laser_ = Mathf.Lerp(0, widht_laser, fraction_laser);
            m_laser.widthMultiplier = widht_laser_;
            yield return null;
        }
        float fraction_2 = 0;
        float timer_2 = 0;
        while (fraction_2 < 1)
        {
            fraction_2 = Mathf.Clamp01(timer_2 / 1.5f);
            timer_2 += Time.deltaTime;
            m_laser.widthMultiplier = m_curve_laser_active.Evaluate(fraction_2);
            yield return null;
        }
        m_laser.enabled = false;
        m_animation_handler_tv_boss.AnimationIdle();
        */
        yield return null;
    }
}
