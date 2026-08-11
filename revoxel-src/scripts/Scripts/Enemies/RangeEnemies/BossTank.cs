using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class BossTank : RangeEnemy
{
    [Header("TANK_Boss_PARAMETERS")]
    [SerializeField] AH_Boss_Tank m_animation_handler;
    [SerializeField] ConeTargetingController m_cone_controller;

    [Header("DE902_PARAMETERS")]
    [SerializeField] Transform m_tower_de902;
    [SerializeField] int m_count_point_pattern_movement = 3;
    [SerializeField] AttackHandler m_attack_handler;
    private Vector3 m_start_point;
    private List<Vector3> m_list_points_movement = new List<Vector3>();
    Vector3 direction_to_player = new Vector3();
    // Start is called before the first frame update
    private new void Awake()
    {
        base.Awake();
    }
    new IEnumerator Start()
    {
        base.Start();
        m_cone_controller.InitCone();
        m_cone_controller.gameObject.SetActive(false);
        m_mechanic_controller.on_player_died -= OnPlayerDied;
        m_mechanic_controller.on_player_died += OnPlayerDied;
        yield return null;
    }
    public override void StopLogic()
    {
        base.StopLogic();
        StopCoroutine(TowerDetection());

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
        StartCoroutine(TowerDetection());
    }

    private IEnumerator TowerDetection()
    {
        while (true)
        {
            direction_to_player = m_player.transform.position - transform.position;
            direction_to_player.y = 0;
            m_tower_de902.rotation = Quaternion.Slerp(m_tower_de902.rotation, Quaternion.LookRotation(direction_to_player), Time.deltaTime * 10f);
            yield return null;
        }
    }
    private GameObject fx_instance_1 = null;
    private GameObject fx_instance_2 = null;
    private ParticleSystem partical_system_attack_1;
    private ParticleSystem partical_system_attack_2;
    List<GameObject> m_list_fx_attack = new List<GameObject>();
    private IEnumerator SimpleMovement()
    {
        GenerateSimplePointMove();
        m_animation_handler.AnimationRun();
        for (int i = 0; i < m_list_points_movement.Count; i++)
        {
            float fraction = 0;
            float timer = 0;
            float time_walk = m_reload / m_count_point_pattern_movement;
            Vector3 random_point = m_my_level_map.GetRandomPointOnMap();
            while (fraction < 1 && Vector3.Distance(random_point, transform.position) > 5)
            {
                timer += Time.deltaTime;
                Vector3 direction = random_point - transform.position;
                direction.y = 0;
                float time_move = Vector3.Distance(transform.position, random_point) / m_summary_speed;
                fraction = Mathf.Clamp01(timer / time_walk);
                if (direction.magnitude != 0)
                {
                    m_character_controller.Move(direction.normalized * Time.deltaTime * m_summary_speed);
                    Quaternion rotation = Quaternion.Slerp(m_character_controller.transform.rotation, Quaternion.LookRotation(direction), fraction);
                    m_character_controller.transform.rotation = rotation;
                }
                yield return null;
            }
        }
        bool is_reducing = true;
        m_cone_controller.gameObject.SetActive(true);
        m_animation_handler.AnimationAim();
        StartCoroutine(m_cone_controller.StartReduction(() => is_reducing = false));
        while(is_reducing)
        {
            yield return null;
        }
        m_cone_controller.gameObject.SetActive(false);
        if (!m_mechanic_controller.Is_Player_dies)
        {
            int count_shoot = m_count_bullet;
            m_animation_handler.AnimationShoot();
            SetFXs(true);
            Vector3 offset_shoot;
            for (int i = 0; i < count_shoot; i++)
            {
                offset_shoot = Vector3.zero;
                AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_boss_tank, false, m_my_audioSource);
                m_my_attack_handler.Shoot(m_player.transform, m_shooting_output_positions[0].transform.forward + offset_shoot, m_shooting_output_positions[0], GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
            }
            yield return new WaitForSeconds(2f);
            SetFXs(false);
        }
        else
        {
            yield return new WaitForSeconds(1.2f);
        }
        StartCoroutine(SimpleMovement());
    }

    private void SetFXs(bool value)
    {
        if (value)
        {
            FxHandler(m_fx_attack, m_shooting_output_positions[0].position,
           fx_instance_1, partical_system_attack_1, out fx_instance_1, out partical_system_attack_1, m_shooting_output_positions[0], false, true);
        }
        else
        {
            partical_system_attack_1.Stop();
        }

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
        // m_character_controller.Move(direction_damage_reaction.normalized * 15 * Time.deltaTime);

    }

    public override IEnumerator ShootingLogic()
    {
        bool is_reducing = true;
        m_cone_controller.gameObject.SetActive(true);
        m_animation_handler.AnimationAim();
        StartCoroutine(m_cone_controller.StartReduction(() => is_reducing = false));
        while (is_reducing)
        {
            yield return null;
        }
        m_cone_controller.gameObject.SetActive(false);
        if (!m_mechanic_controller.Is_Player_dies)
        {
            int count_shoot = m_count_bullet;
            m_animation_handler.AnimationShoot();
            SetFXs(true);
            Vector3 offset_shoot;
            for (int i = 0; i < count_shoot; i++)
            {
                offset_shoot = Vector3.zero;
                m_my_attack_handler.Shoot(m_player.transform, m_shooting_output_positions[0].transform.forward + offset_shoot, m_shooting_output_positions[0], GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
            }
            yield return new WaitForSeconds(2f);
            SetFXs(false);
        }
        else
        {
            yield return new WaitForSeconds(1.2f);
        }
        yield return null;
    }
}
