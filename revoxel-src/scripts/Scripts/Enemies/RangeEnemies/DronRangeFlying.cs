using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class DronRangeFlying : RangeEnemy
{

    [Header("DRON_PARAMETERS")]
    [SerializeField] LineRenderer m_laser;
    [SerializeField] LineRenderer m_laser_aiming;

    public AnimationCurve m_curve_laser_active;
    public AnimationCurve m_curve_laser_bounce;
    public Transform m_transform_end_position_laser;
    public float widht_laser = 6f;
    public LayerMask layerMask_raycast_laser = -1;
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
        m_laser.SetPosition(0, m_laser.transform.position);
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
        m_laser.enabled = false;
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
        Vector3 direction_to_player = Vector3.zero;
        Vector3 offset = new Vector3(0,m_my_level_map.m_flying_layer.position.y,0);
        m_my_nav_mesh_agent.isStopped = false;
        m_laser_aiming.enabled = false;
        m_my_nav_mesh_agent.SetDestination(GetRandomPointOnMap() + offset);
        m_my_animations_handler.AnimationRun();
        float timer_idle_walk = 0f;
        while (timer_idle_walk < m_reload)
        {
            timer_idle_walk += Time.deltaTime;
            if (m_my_nav_mesh_agent.remainingDistance < 4f)
                m_my_nav_mesh_agent.SetDestination(GetRandomPointOnMap() + offset);
            yield return null;
        }
        m_my_nav_mesh_agent.isStopped = true;

        float timer_rotation = 0;
        m_laser_aiming.enabled = true;
        while (timer_rotation < m_aiming_time)
        {
            timer_rotation += Time.deltaTime;
            direction_to_player = m_player.transform.position - transform.position;
            direction_to_player.y = 0;
            if (direction_to_player.magnitude > 0)
                transform.rotation = Quaternion.LookRotation(direction_to_player);
            m_laser_aiming.SetPosition(0, m_laser.transform.position);
            m_laser_aiming.SetPosition(1, m_player.transform.position);
            yield return null;
        }
    
        m_my_animations_handler.AnimationShoot(1.5f);

        if (fx_instance_1 == null)
        {
            fx_instance_1 = Instantiate(m_fx_attack, m_shooting_output_positions[0].position, Quaternion.identity, m_shooting_output_positions[0]);
        }
        else
        {
            fx_instance_1.SetActive(true);
            fx_instance_1.GetComponentInChildren<ParticleSystem>().Clear();
            fx_instance_1.GetComponentInChildren<ParticleSystem>().Play();
        }
        RaycastHit hit;
        float fraction_laser = 0;
        float timer = 0;
        bool damage_was_get = false;
      
        m_laser_aiming.enabled = false;
        direction_to_player = m_player.transform.position - transform.position;
        yield return new WaitForSeconds(0.5f);
        m_laser.enabled = true;
        if (Physics.Raycast(m_shooting_output_positions[0].position, direction_to_player, out hit, Mathf.Infinity, layerMask_raycast_laser))
        {
            m_transform_end_position_laser.position = hit.point;
            m_transform_end_position_laser.Translate(direction_to_player *
                Vector3.Distance(m_transform_end_position_laser.position, m_player.transform.position), Space.World);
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
            AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_flying_drone, false, m_my_audioSource);
            if (!damage_was_get)
            {
                m_player.GetDamage(m_summary_damage, transform, this);
                damage_was_get = true;
            }
        }
        else
        {
            m_transform_end_position_laser.position = new Vector3(m_laser.transform.position.x, m_player.transform.position.y, m_laser.transform.position.z);
            m_transform_end_position_laser.Translate(m_laser.transform.forward *
                Vector3.Distance(m_transform_end_position_laser.position, m_player.transform.position), Space.World);
            while (fraction_laser < 1)
            {
                timer += Time.deltaTime;
                fraction_laser = Mathf.Clamp01(timer / 0.2f);
                Vector3 end_pos = Vector3.Lerp(m_laser.transform.position, m_transform_end_position_laser.position, fraction_laser);
                 //Debug.Log(end_pos);
                m_laser.SetPosition(1, end_pos);
                float widht_laser_ = Mathf.Lerp(0, widht_laser, fraction_laser);
                m_laser.widthMultiplier = widht_laser_;
                yield return null;
            }
            AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_flying_drone, false, m_my_audioSource);
        }

        float fraction_2 = 0;
        float timer_2 = 0;
        m_laser.widthCurve = m_curve_laser_active;
        while (fraction_2 < 1)
        {
            fraction_2 = Mathf.Clamp01(timer_2 / 0.3f);
            timer_2 += Time.deltaTime;
            m_laser.widthMultiplier = m_curve_laser_bounce.Evaluate(fraction_2);
            
            yield return null;
        }
        m_laser.enabled = false;
        StartCoroutine(SimpleMovement());
    }

    private void StableRotationPosition()
    {
        // transform.position = new Vector3(transform.position.x, m_start_point.y, transform.position.z);
        transform.rotation = Quaternion.Euler(0, transform.rotation.eulerAngles.y, 0);
    }

    private int count_angry_trigger = 0;
    public override void DamageReactionShake()
    {
        base.DamageReactionShake();
    }

    public override IEnumerator ShootingLogic()
    {
        m_my_animations_handler.AnimationShoot(1.5f);
        if (fx_instance_1 == null)
        {
            fx_instance_1 = Instantiate(m_fx_attack, m_shooting_output_positions[0].position, Quaternion.identity, m_shooting_output_positions[0]);
        }
        else
        {
            fx_instance_1.SetActive(true);
            fx_instance_1.GetComponentInChildren<ParticleSystem>().Clear();
            fx_instance_1.GetComponentInChildren<ParticleSystem>().Play();
        }
        float fraction_laser = 0;
        float timer = 0;
        m_laser.enabled = true;
        m_laser_aiming.enabled = false;
        m_transform_end_position_laser.position = new Vector3(m_laser.transform.position.x, 0, m_laser.transform.position.z);
        m_transform_end_position_laser.Translate(m_laser.transform.forward *
            10, Space.World);
        while (fraction_laser < 1)
        {
            timer += Time.deltaTime;
            fraction_laser = Mathf.Clamp01(timer / 0.2f);
            Vector3 end_pos = Vector3.Lerp(m_laser.transform.position, m_transform_end_position_laser.position, fraction_laser);
            //Debug.Log(end_pos);
            m_laser.SetPosition(1, end_pos);
            float widht_laser_ = Mathf.Lerp(0, widht_laser, fraction_laser);
            m_laser.widthMultiplier = widht_laser_;
            yield return null;
        }

        m_laser.widthCurve = m_curve_laser_active;
        float fraction_2 = 0;
        float timer_2 = 0;
        while (fraction_2 < 1)
        {
            fraction_2 = Mathf.Clamp01(timer_2 / 0.3f);
            timer_2 += Time.deltaTime;
            m_laser.widthMultiplier = m_curve_laser_bounce.Evaluate(fraction_2);

            yield return null;
        }
        m_my_animations_handler.AnimationRun();
        m_laser.enabled = false;
        yield return null;
    }

}
