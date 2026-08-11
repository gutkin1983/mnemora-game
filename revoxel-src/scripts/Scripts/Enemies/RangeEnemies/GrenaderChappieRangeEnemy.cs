using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class GrenaderChappieRangeEnemy : RangeEnemy
{
    [SerializeField] int m_count_point_pattern_movement = 2;
    [SerializeField] GameObject m_prefab_aim_circle;
    public LayerMask layerMask_raycast_rockets = -1;
    private List<Vector3> m_list_points_movement = new List<Vector3>();
    private Vector3 m_start_point;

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
        if(!is_logic_was_stop)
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
        m_start_logic_coroutine = StartCoroutine(SimpleLogic());
    }

    private GameObject fx_instance_1 = null;
    private IEnumerator SimpleLogic()
    {
        GenerateSimplePointMove();
        m_my_animations_handler.AnimationRun();
        for (int i = 0; i < m_list_points_movement.Count; i++)
        {
            float fraction = 0;
            float timer_walk = 0;
            float time_walk = m_reload / m_count_point_pattern_movement;
            while (fraction < 1 && Vector3.Distance(m_list_points_movement[i], transform.position) > 2)
            {
                timer_walk += Time.deltaTime;
                Vector3 direction = m_list_points_movement[i] - transform.position;
                direction.y = 0;
                float time_move = Vector3.Distance(transform.position, m_list_points_movement[i]) / m_summary_speed;
                fraction = Mathf.Clamp01(timer_walk / time_walk);
                if (direction.magnitude != 0)
                {
                    m_character_controller.Move(direction.normalized * Time.deltaTime * m_summary_speed);
                    Quaternion rotation = Quaternion.Slerp(m_character_controller.transform.rotation, Quaternion.LookRotation(direction), 0.3f * Time.deltaTime * 40);
                    m_character_controller.transform.rotation = rotation;
                }
                yield return null;
            }
        }
        float timer = 0f;
        Vector3 direction_to_player = new Vector3();
        m_my_animations_handler.AnimationIdle();
        while (timer< 0.5f)
        {
            direction_to_player = m_player.transform.position - transform.position;
            direction_to_player.y = 0;
            transform.rotation = Quaternion.Slerp(transform.rotation, Quaternion.LookRotation(direction_to_player), Time.deltaTime * 10f);
            timer += Time.deltaTime;
            yield return null;
        }
        GameObject aim_circle;
        RaycastHit hit;

        m_my_animations_handler.AnimationShoot();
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
        yield return new WaitForSeconds(0.5f);
        direction_to_player = m_player.transform.position - transform.position;
        if (Physics.Raycast(m_player.transform.position, m_player.transform.TransformDirection(Vector3.down), out hit, Mathf.Infinity, layerMask_raycast_rockets))
        {
            aim_circle = Instantiate(m_prefab_aim_circle, hit.point, Quaternion.LookRotation(-hit.normal));
            AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_grenader_chappie, false, m_my_audioSource);
            m_my_attack_handler.Shoot(m_player.transform, direction_to_player, m_shooting_output_positions[0], GenerateProjectile(2.81f), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player, () => Destroy(aim_circle.gameObject));
            
        }
        m_start_logic_coroutine = null;
        m_start_logic_coroutine = StartCoroutine(SimpleLogic());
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
        m_my_animations_handler.AnimationShoot();
        GameObject aim_circle;
        RaycastHit hit;
        Vector3 random_point = m_my_level_map.GetRandomPointOnMap();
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
        yield return new WaitForSeconds(0.5f);
        if (Physics.Raycast(m_player.transform.position, m_player.transform.TransformDirection(Vector3.down), out hit, Mathf.Infinity, layerMask_raycast_rockets))
        {
            aim_circle = Instantiate(m_prefab_aim_circle, hit.point, Quaternion.LookRotation(-hit.normal));
            m_my_attack_handler.Shoot(m_player.transform, m_player.transform.position - transform.position, m_shooting_output_positions[0], GenerateProjectile(2.81f), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player, () => Destroy(aim_circle.gameObject));
           
        }
        m_my_animations_handler.AnimationIdle();
        m_start_logic_coroutine = null;
    }
}
