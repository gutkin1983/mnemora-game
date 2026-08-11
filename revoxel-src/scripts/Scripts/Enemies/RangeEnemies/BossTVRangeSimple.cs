using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

public class BossTVRangeSimple : RangeEnemy
{

    [Header("TV_Boss_PARAMETERS")]
    [SerializeField] AH_TVboss m_animation_handler_tv_boss;
    [SerializeField] LineRenderer m_laser;
    [SerializeField] LineRenderer m_aim;
    [SerializeField] float m_aiming_speed = 2f;
    [SerializeField] GameObject m_fx_preshot;
    [SerializeField] List<Minion> m_list_minions;
    [SerializeField] Transform m_point_resp_minion;
    [SerializeField] List<Transform> m_obstucles;
    public AnimationCurve m_curve_laser_active;
    public Transform m_transform_end_position_laser;
    public float widht_laser = 6f;
    public LayerMask layerMask_raycast_laser = -1;
    private Vector3 m_start_point;
    Vector3 direction_to_player = new Vector3();
    private bool is_detect_locked = false;
    private float m_speed_rotation_detection = 30;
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
        StableRotationPosition();
        base.Update();
       // m_character_controller.Move(Vector3.down);
        m_laser.SetPosition(0, m_laser.transform.position);
        m_aim.SetPosition(0, m_aim.transform.position);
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
        m_aim.enabled = false;

        on_death -= ExplosiveObstucles;
        on_death += ExplosiveObstucles;
        m_parent.transform.position = new Vector3(m_parent.transform.position.x, m_parent.transform.position.y, m_my_level_map.m_list_corners_map[2].position.z - 3);
        RegisterExplosiveObstucles();
    }

    private List<VoxelExplosion> m_list_explosive_obstucles = new List<VoxelExplosion>();
    private void RegisterExplosiveObstucles()
    {
        for (int i = 0; i < m_obstucles.Count; i++)
        {
            VoxelExplosion vox_exp = Instantiate(m_my_voxel_explosion, m_obstucles[i].position, Quaternion.identity);
            m_mechanic_controller.RegisterInPropBlock(vox_exp);
            m_list_explosive_obstucles.Add(vox_exp);
        }
    }

    private void ExplosiveObstucles()
    {
        m_list_explosive_obstucles.ForEach(x =>
        {
            x.gameObject.SetActive(true);
            x.Explosion();
        }
        );
    }

    public override void StartLogic()
    {
        m_start_logic_coroutine = StartCoroutine(SimpleMovement());
        //StartCoroutine(DetectionRotation());
    }
    private Coroutine m_routine_detection = null;
    private IEnumerator DetectionRotation()
    {
        while (true)
        {
            if (!is_detect_locked)
            {
                direction_to_player = m_player.transform.position - transform.position;
                direction_to_player.y = 0;
                transform.rotation = Quaternion.Slerp(transform.rotation, Quaternion.LookRotation(direction_to_player), Time.deltaTime * m_speed_rotation_detection);
                yield return null;
            }
            yield return null;
        }
    }
    private GameObject fx_instance_1 = null;
    private GameObject fx_attack_instance = null;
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
        if (m_routine_detection != null)
        {
            StopCoroutine(m_routine_detection);
            m_routine_detection = null;
        }
        m_routine_detection = StartCoroutine(DetectionRotation());
        m_laser.SetPosition(1, m_laser.transform.position);
        m_aim.enabled = true;
        m_aim.SetPosition(1, m_aim.transform.position);
        if (!m_mechanic_controller.Is_Player_dies)
        {
            float timer_1 = 0;
            while (timer_1 < m_reload && !is_trigger_angry)
            {
                //m_my_nav_mesh_agent.isStopped = false;
                //m_my_nav_mesh_agent.SetDestination(GetRandomPointOnMap());
                m_animation_handler_tv_boss.InterferenceAnimation();
                yield return new WaitForSeconds(0.5f);
                m_animation_handler_tv_boss.RandomFaceAnimtaion();
                yield return new WaitForSeconds(0.5f);
                timer_1 += 1;
                yield return null;
            }
            if (is_trigger_angry)
            {
                AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.enemy_boss_TV_laughing, false);
                m_animation_handler_tv_boss.AngryAnimation();
                yield return new WaitForSeconds(0.5f);
            }
            m_my_nav_mesh_agent.isStopped = true;
           
            m_animation_handler_tv_boss.AttackAnimation();
            bool damage_was_get = false;
            float fraction_laser = 0;
            float timer = 0;
            FxHandler(m_fx_preshot, transform.position, fx_instance_preshot, m_particle_fx_preshot,
                out fx_instance_preshot, out m_particle_fx_preshot, m_skeleton_center_transform);
            AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_boss_flying_tv, false, m_my_audioSource);
            while (timer<m_aiming_time && !is_trigger_angry)
            {
                timer += Time.deltaTime;
                m_aim.SetPosition(1, m_player.transform.position);
                yield return null;
            }
           
            //is_detect_locked = true;
            RaycastHit hit;
            fraction_laser = 0;
            timer = 0;
            m_aim.enabled = false;
            m_laser.enabled = true;
            FxHandler(m_fx_attack,transform.position,fx_attack_instance, m_particle_attack_fx, out fx_attack_instance,out m_particle_attack_fx,m_skeleton_center_transform);
            m_speed_rotation_detection = m_aiming_speed;
            AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.enemy_boss_TV_laughing);
            yield return new WaitForSeconds(0.5f);
            while (fraction_laser < 1)
            {
                Vector3 direction = transform.forward;
                m_transform_end_position_laser.Translate(direction*100, Space.World);
                timer += Time.deltaTime;
                fraction_laser = Mathf.Clamp01(timer / 2.5f);
                Vector3 end_pos = Vector3.Lerp(m_laser.transform.position, m_transform_end_position_laser.position, fraction_laser * 5);
                //FxHandler(m_fx_attack, hit.point, fx_attack_instance_2, m_particle_attack_fx_2, out fx_attack_instance_2, out m_particle_attack_fx_2);
                m_laser.SetPosition(1, end_pos);
                //float widht_laser_ = Mathf.Lerp(0, widht_laser, fraction_laser * 7);
               // m_laser.widthMultiplier = widht_laser_;
                m_laser.widthMultiplier = m_curve_laser_active.Evaluate(fraction_laser);
                if (Physics.Raycast(m_shooting_output_positions[0].position, direction, out hit, Mathf.Infinity, layerMask_raycast_laser))
                {
                    m_player.GetDamage((int)(m_summary_damage * Time.deltaTime),transform, this);
                    yield return null;
                }
                yield return null;
            }
            m_particle_attack_fx.Stop();
            m_particle_attack_fx_2?.Stop();
            is_detect_locked = false;
            m_laser.SetPosition(1, m_laser.transform.position);
            m_speed_rotation_detection = 30f;
        }
        else
        {
            yield return new WaitForSeconds(1.2f);
        }
        m_laser.enabled = false;
        if (!is_trigger_angry)
        {
            m_start_logic_coroutine = StartCoroutine(SimpleMovement());
        }
        else
        {
            StartCoroutine(RandomSpawnMinion());
        }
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
    public override void DamageReactionShake()
    {
        int percent_1 = (85 * m_current_max_hp) / 100;
        int percent_2 = (55 * m_current_max_hp) / 100;
        int percent_3 = (35 * m_current_max_hp) / 100;
        int percent_4 = (15 * m_current_max_hp) / 100;
        int percent_5 = (5 * m_current_max_hp) / 100;
        if ((m_HP <= percent_1 && m_HP > percent_2 && count_angry_trigger == 0) ||
            (m_HP <= percent_2 && m_HP > percent_3 && count_angry_trigger == 1) ||
            (m_HP <= percent_3 && m_HP > percent_4 && count_angry_trigger == 2) ||
            (m_HP <= percent_4 && m_HP > percent_5 && count_angry_trigger == 3) ||
            (m_HP <= percent_5 && m_HP > 0 && count_angry_trigger == 4))
        {
            is_trigger_angry = true;
            count_angry_trigger += 1;
            //Debug.Log(count_angry_trigger);
        }
        base.DamageReactionShake();
    }

    private IEnumerator RandomSpawnMinion()
    {
        float timer_1 = 0;
        while (timer_1 < 2f)
        {
            //m_my_nav_mesh_agent.isStopped = false;
            //m_my_nav_mesh_agent.SetDestination(GetRandomPointOnMap());
            m_animation_handler_tv_boss.InterferenceAnimation();
            yield return new WaitForSeconds(0.5f);
            m_animation_handler_tv_boss.RandomMinionScreenAnimtaion();
            yield return new WaitForSeconds(0.5f);
            timer_1 += 1;
            yield return null;
        }
        m_animation_handler_tv_boss.InterferenceAnimation();
        yield return new WaitForSeconds(0.5f);
        int random_value = UnityEngine.Random.Range(0, m_list_minions.Count);
        Minion minion_winner_roll = m_list_minions[random_value];
        m_animation_handler_tv_boss.PlayMinionScreenAnimation(minion_winner_roll.m_name_animation_minion);
        yield return new WaitForSeconds(1f);
        Vector3 pos_resp = m_parent.transform.position - m_parent.transform.TransformDirection(m_parent.transform.forward)*10;
        m_point_resp_minion.position = pos_resp;
        GameObject resp_fx = Instantiate(minion_winner_roll.m_fx_minion_showUp, pos_resp, Quaternion.identity);
        yield return new WaitForSeconds(0.3f);
        m_mechanic_controller.InstantiateAndConfigureEnemy(minion_winner_roll.m_minion_prefab, m_point_resp_minion, 180);
        Destroy(resp_fx,2);
        if (m_start_logic_coroutine != null)
        {
            StopCoroutine(m_start_logic_coroutine);
            m_start_logic_coroutine = null;
            m_start_logic_coroutine = StartCoroutine(SimpleMovement());
        }
        else
            m_start_logic_coroutine = StartCoroutine(SimpleMovement());
        is_trigger_angry = false;
    }

    public override IEnumerator ShootingLogic()
    {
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

    }
}
