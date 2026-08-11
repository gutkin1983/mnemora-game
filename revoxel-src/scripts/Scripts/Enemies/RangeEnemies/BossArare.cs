using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class BossArare : RangeEnemy
{
    [Header("Arare Parametres")]
    [SerializeField] Minion m_my_minion;
    public int count_stap_rockets = 3;
    private Vector3 m_start_point;
    [Header("Small Arare Parametres")]
    [SerializeField] GameObject m_fx_invincibility;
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
    new void Update()
    {
        //m_fiil_hp.transform.position = transform.position + new Vector3(0, 1.5f, 0);
        if (!is_logic_was_stop)
            StableRotationPosition();
        base.Update();
        m_character_controller.Move(Vector3.down);
        RaycastingWalls();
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
        if (m_my_parent_object.m_name_enemy == GlobalEnum.IDs_NPC.enemy_boss_small_arare)
        {
            IsPersonInvincibil = true;
        }
    }
    public override void StartLogic()
    {
        m_start_logic_coroutine = StartCoroutine(SimpleMovement());
    }
    Vector3 current_direction_to_move = Vector3.zero;
    private IEnumerator SimpleMovement()
    {
        yield return new WaitForSeconds(GetRandomReload());
        Physics.IgnoreLayerCollision((int)GlobalEnum.LayersCollsion.Enemies, (int)GlobalEnum.LayersCollsion.Enemies);
       
        float random_angle = 0;
        float random_angle_1 = UnityEngine.Random.Range(45,135);
        float random_angle_2 = UnityEngine.Random.Range(225, 315);
        int random_which_angle = UnityEngine.Random.Range(0, 2);
        if (random_which_angle == 0)
            random_angle = random_angle_1;
        else random_angle = random_angle_2;

        current_direction_to_move = Quaternion.Euler(0, random_angle, 0) * Vector3.forward;
        current_direction_to_move.y = 0;
        m_my_animations_handler.AnimationRun();
        float timer_rockets = 0;
        int current_step_rockets = 0;
        while (true)
        {
            timer_rockets += Time.deltaTime;
            m_character_controller.Move(current_direction_to_move.normalized * Time.deltaTime * m_summary_speed);
            Quaternion rotation = Quaternion.Slerp(m_character_controller.transform.rotation, Quaternion.LookRotation(current_direction_to_move), 0.3f * Time.deltaTime * 40);
            m_character_controller.transform.rotation = rotation;
            if(timer_rockets>= m_my_enemy_data.m_value_1 && current_step_rockets < count_stap_rockets)
            {
                if (m_my_parent_object.m_name_enemy == GlobalEnum.IDs_NPC.enemy_boss_small_arare)
                {
                    IsPersonInvincibil = false;
                    m_fx_invincibility.SetActive(false);
                }
                m_my_animations_handler.AnimationShoot();
                timer_rockets = 0;
                if (current_step_rockets == 0)
                {
                    m_my_attack_handler.ClearAllAttackPatterns();
                    
                    for (int i =0; i< 4;i++)
                    {
                        float angle_rocket = (360 / 4) * (i+1);
                        AddNewSimpleAttackPattern<SimpleAttack>(Vector3.zero, angle_rocket);
                    }
                    AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_boss_arare,false, m_my_audioSource);
                    m_my_attack_handler.Shoot(m_player.transform, Vector3.left, m_shooting_output_positions[0],
                        GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
                    current_step_rockets += 1;
                }
                else if(current_step_rockets == 1)
                {
                    m_my_attack_handler.ClearAllAttackPatterns();
                    
                    for (int i = 0; i < 6; i++)
                    {
                        float angle_rocket = (360 / 6) * (i + 1);
                        AddNewSimpleAttackPattern<SimpleAttack>(Vector3.zero, angle_rocket);
                    }
                    AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_boss_arare, false, m_my_audioSource);
                    m_my_attack_handler.Shoot(m_player.transform, Vector3.left, m_shooting_output_positions[0],
                        GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
                    current_step_rockets += 1;
                }
                else if (current_step_rockets == 2)
                {
                    m_my_attack_handler.ClearAllAttackPatterns();
                    
                    for (int i = 0; i < 8; i++)
                    {
                        float angle_rocket = (360 / 8) * (i + 1);
                        AddNewSimpleAttackPattern<SimpleAttack>(Vector3.zero, angle_rocket);
                    }
                    AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_boss_arare, false, m_my_audioSource);
                    m_my_attack_handler.Shoot(m_player.transform, Vector3.left, m_shooting_output_positions[0],
                        GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
                    current_step_rockets += 1;
                }
                if(current_step_rockets >= count_stap_rockets)
                    current_step_rockets = 0;

            }
            yield return null;
        }
    }

    GameObject m_last_collision_object = null;
    LayerMask m_layer_walls = 1 << (int)GlobalEnum.LayersCollsion.Walls;
    float timer_help_raycasting = 0;
    float angle_reflective
    {
        get => UnityEngine.Random.Range(25f,45f);
    }
    private new void OnTriggerEnter(Collider other)
    {
        base.OnTriggerEnter(other);
        if(other.gameObject.layer == (int)GlobalEnum.LayersCollsion.Walls)
        {
            RaycastHit hit;
            if (Physics.Raycast(transform.position, transform.TransformDirection(Vector3.forward), out hit, Mathf.Infinity,
                m_layer_walls))
            {
                m_last_collision_object = hit.collider.gameObject;
                Vector3 normal_vector = new Vector3(hit.normal.x, 0, hit.normal.z);
              
                Vector3 reflectVec = Vector3.Reflect(hit.point - transform.position, normal_vector);
                if(Vector3.Angle(reflectVec, normal_vector)< angle_reflective)
                {
                    float angle_ = angle_reflective - Vector3.Angle(reflectVec, normal_vector);
                    reflectVec = Quaternion.Euler(0, angle_, 0) * reflectVec;
                }
                current_direction_to_move = reflectVec;
                timer_help_raycasting = 0;
            }
        }
    }

    private void RaycastingWalls()
    {
        RaycastHit hit;
        timer_help_raycasting += Time.deltaTime;
        if (Physics.Raycast(transform.position, transform.TransformDirection(Vector3.forward), out hit, Mathf.Infinity,
               m_layer_walls))
        {
            if(hit.collider.gameObject == m_last_collision_object && timer_help_raycasting > 0.5f)
            {
                timer_help_raycasting = 0;
                Vector3 normal_vector = new Vector3(hit.normal.x, 0, hit.normal.z);
                Vector3 reflectVec = Vector3.Reflect(hit.point - transform.position, normal_vector);
                if (Vector3.Angle(reflectVec, normal_vector) < angle_reflective)
                {
                    float angle_ = angle_reflective - Vector3.Angle(reflectVec, normal_vector);
                    reflectVec = Quaternion.Euler(0, angle_, 0) * reflectVec;
                }
                current_direction_to_move = reflectVec;
                m_last_collision_object = hit.collider.gameObject;
            }
        }
    }

    private void StableRotationPosition()
    {
        // transform.position = new Vector3(transform.position.x, m_start_point.y, transform.position.z);
        transform.rotation = Quaternion.Euler(0, transform.rotation.eulerAngles.y, 0);
    }

    public override void OnDeathReaction()
    {
        base.OnDeathReaction();
        if(m_my_minion.m_minion_prefab!=null)
        {
            for (int i = 0; i < 6; i++)
            {
                //GameObject resp_fx = Instantiate(m_my_minion.m_fx_minion_showUp, m_player.transform.position, Quaternion.identity);
                m_mechanic_controller.InstantiateAndConfigureEnemy(m_my_minion.m_minion_prefab, transform);
            }
        }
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
