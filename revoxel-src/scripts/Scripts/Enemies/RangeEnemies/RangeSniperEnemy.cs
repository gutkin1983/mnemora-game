using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class RangeSniperEnemy : RangeEnemy
{
    public bool is_elite_sniper = false;
    [SerializeField] int m_count_point_pattern_movement = 2;
    [SerializeField] LineRenderer m_laser;
    [SerializeField] LineRenderer m_laser_2;
    [SerializeField] LineRenderer m_laser_3;
    private float time_cd_beetween_guns = 0.5f;
    private Vector3 m_start_point;
    private List<Vector3> m_list_points_movement = new List<Vector3>();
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
        LastingEffect effect = new LastingEffect
        {
            m_label_effect = GlobalEnum.ProjecttileEffects._bouncy_wall,
            m_value_1 = m_my_enemy_data.m_value_1
        };
        if (m_laser != null) m_laser.positionCount = Mathf.RoundToInt(m_my_enemy_data.m_value_1)+2;
        if (m_laser_2 != null) m_laser_2.positionCount = Mathf.RoundToInt(m_my_enemy_data.m_value_1)+2;
        if (m_laser_3 != null) m_laser_3.positionCount = Mathf.RoundToInt(m_my_enemy_data.m_value_1)+2;
        AddEffectToAllPatternAttacks(effect);
        yield return null;
    }

    private void OnDestroy()
    {
        m_mechanic_controller.on_player_died -= OnPlayerDied;
    }
    // Update is called once per frame
    new void Update()
    {
        //m_fiil_hp.transform.position = transform.position + new Vector3(0, 1.5f, 0);
        if (!is_logic_was_stop)
            StableRotationPosition();
        base.Update();
        m_character_controller.Move(Vector3.down);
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
    LayerMask m_layer_walls = 1 << (int)GlobalEnum.LayersCollsion.Walls;
    private void GetFlightPath(LineRenderer m_laser, Vector3 direction)
    {
        int count_reflect_vert = Mathf.RoundToInt(m_my_enemy_data.m_value_1)+2;
        Vector3 start_pos = m_shooting_output_positions[0].position;
        for (int i=0; i< count_reflect_vert; i++)
        {
            RaycastHit hit;
            if (Physics.Raycast(start_pos, direction, out hit, Mathf.Infinity,
                m_layer_walls))
            {
                m_laser.SetPosition(i, start_pos);
                Vector3 normal_vector = new Vector3(hit.normal.x, 0, hit.normal.z);
                Vector3 reflectVec = Vector3.Reflect(hit.point - start_pos, normal_vector);
                if (Vector3.Angle(reflectVec, normal_vector) < 45)
                {
                    float angle_ = 45 - Vector3.Angle(reflectVec, normal_vector);
                    reflectVec = Quaternion.Euler(0, angle_, 0) * reflectVec;
                }
                start_pos = hit.point;
                direction = reflectVec;
            }
        }
    }
    GameObject fx_instance_1;
    ParticleSystem partical_system_attack_1;
    private IEnumerator SimpleMovement()
    {
        m_my_animations_handler.AnimationIdle();
        Vector3 direction_to_player = new Vector3();
        yield return new WaitForSeconds(GetRandomReload());
        m_laser.enabled = true;
        float fraction_aim = 0;
        float timer_aim = 0;
        m_my_animations_handler.AnimationSpecial_2();
        while (fraction_aim<1)
        {
            timer_aim += Time.deltaTime;
            fraction_aim = Mathf.Clamp01(timer_aim / m_aiming_time);
            direction_to_player = m_player.transform.position - m_shooting_output_positions[0].position;
            direction_to_player.y = 0;
            
            Quaternion rotation = Quaternion.Slerp(m_character_controller.transform.rotation, Quaternion.LookRotation(direction_to_player), 0.3f * Time.deltaTime * 40);
            m_character_controller.transform.rotation = rotation;
            if(!is_elite_sniper)
            GetFlightPath(m_laser, m_shooting_output_positions[0].TransformDirection(Vector3.forward));
            else
            {
                m_laser_2.enabled = true;
                m_laser_3.enabled = true;
                GetFlightPath(m_laser, m_shooting_output_positions[0].TransformDirection(Vector3.forward));
                GetFlightPath(m_laser_2, Quaternion.Euler(0, 45, 0) * m_shooting_output_positions[0].TransformDirection(Vector3.forward));
                GetFlightPath(m_laser_3, Quaternion.Euler(0, -45, 0) * m_shooting_output_positions[0].TransformDirection(Vector3.forward));
            }
            yield return null;
        }
        m_laser.enabled = false;
        if (is_elite_sniper)
        {
            m_laser_2.enabled = false;
            m_laser_3.enabled = false;
        }
        m_my_animations_handler.AnimationSpecial_1();
        yield return new WaitForSeconds(0.3f);
        m_my_animations_handler.AnimationShoot();
        FxHandler(m_fx_attack, m_shooting_output_positions[0].position,
       fx_instance_1, partical_system_attack_1, out fx_instance_1, out partical_system_attack_1, m_shooting_output_positions[0], false, true);
        AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_range_terminator, false, m_my_audioSource);
        m_my_attack_handler.Shoot(m_player.transform, direction_to_player, m_shooting_output_positions[0], GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
        yield return new WaitForSeconds(0.3f);
        GenerateSimplePointMove();
        if (is_elite_sniper)
        {
            m_my_animations_handler.AnimationRun();
            for (int i = 0; i < m_list_points_movement.Count; i++)
            {
                float fraction = 0;
                float timer = 0;
                float time_walk = m_reload / m_count_point_pattern_movement;
                while (fraction < 1 && Vector3.Distance(m_list_points_movement[i], transform.position) > 2)
                {
                    timer += Time.deltaTime;
                    Vector3 direction = m_list_points_movement[i] - transform.position;
                    direction.y = 0;
                    float time_move = Vector3.Distance(transform.position, m_list_points_movement[i]) / m_summary_speed;
                    fraction = Mathf.Clamp01(timer / time_walk);
                    if (direction.magnitude != 0)
                    {
                        m_character_controller.Move(direction.normalized * Time.deltaTime * m_summary_speed);
                        Quaternion rotation = Quaternion.Slerp(m_character_controller.transform.rotation, Quaternion.LookRotation(direction), 0.3f * Time.deltaTime * 40);
                        m_character_controller.transform.rotation = rotation;
                    }
                    yield return null;
                }
            }
        }
        else m_my_animations_handler.AnimationIdle();
        StartCoroutine(SimpleMovement());
    }

    private void StableRotationPosition()
    {
        // transform.position = new Vector3(transform.position.x, m_start_point.y, transform.position.z);
        transform.rotation = Quaternion.Euler(0, transform.rotation.eulerAngles.y, 0);
    }
    private void GenerateSimplePointMove()
    {
        m_list_points_movement.Clear();
        for (int i = 0; i < m_count_point_pattern_movement; i++)
        {
            Vector3 point = new Vector3(m_start_point.x + Random.Range(-10, 10), m_start_point.y, m_start_point.z + Random.Range(-20, 20));
            m_list_points_movement.Add(point);
        }
    }

    public override void DamageReactionShake()
    {
        base.DamageReactionShake();
    }

    public override IEnumerator ShootingLogic()
    {
        GameObject fx_instance_1 = null;
        GameObject fx_instance_2 = null;
        List<GameObject> m_list_fx_attack = new List<GameObject>();
        Vector3 direction_to_player = transform.forward;
        if (!m_mechanic_controller.Is_Player_dies)
        {
            int count_shoot = 1;

            for (int i = 0; i < count_shoot; i++)
            {
                m_my_animations_handler.AnimationShoot();

                fx_instance_1 = Instantiate(m_fx_attack, m_shooting_output_positions[0].position, Quaternion.Euler(0, 0, 0), m_shooting_output_positions[0]);
                fx_instance_1.transform.localRotation = Quaternion.Euler(0, 0, 0);
                m_my_attack_handler.Shoot(transform, direction_to_player, m_shooting_output_positions[0], GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
                m_list_fx_attack.Add(fx_instance_1);
                yield return new WaitForSeconds(time_cd_beetween_guns);
                fx_instance_2 = Instantiate(m_fx_attack, m_shooting_output_positions[1].position, Quaternion.Euler(0, 0, 0), m_shooting_output_positions[1]);
                fx_instance_2.transform.localRotation = Quaternion.Euler(0, 0, 0);
                m_my_attack_handler.Shoot(transform, direction_to_player, m_shooting_output_positions[1], GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
                m_list_fx_attack.Add(fx_instance_2);
                yield return new WaitForSeconds(time_cd_beetween_guns);
            }
            m_my_animations_handler.AnimationIdle();
            m_list_fx_attack.ForEach(x => Destroy(x.gameObject));
        }
    }
}
