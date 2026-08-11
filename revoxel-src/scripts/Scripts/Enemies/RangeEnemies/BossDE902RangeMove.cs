using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class BossDE902RangeMove : RangeEnemy
{
    [Header("DE902_PARAMETERS")]
    [SerializeField] float time_cd_beetween_guns = 0.07f;
    [SerializeField] Transform m_tower_de902;
    [SerializeField] int m_count_point_pattern_movement = 3;
    [SerializeField] AH_de902 m_animation_handler_de902;
    [SerializeField] GameObject m_prefab_aim_circle;
    [SerializeField] AttackHandlerDE902 m_attack_handler_de902;
    [SerializeField] Transform m_rockets_point;
    [SerializeField] GameObject m_fx_rocket_shooting;
    public LayerMask layerMask_raycast_rockets = -1;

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
        m_start_logic_coroutine = StartCoroutine(SimpleMovement());
        StartCoroutine(TowerDetection());
    }

    private IEnumerator TowerDetection()
    {
        while (true)
        {
            direction_to_player = m_player.transform.position - transform.position;
            direction_to_player.y = 0;
            m_tower_de902.rotation = Quaternion.Slerp(m_tower_de902.rotation, Quaternion.LookRotation(direction_to_player) * Quaternion.Euler(0, 90, 0), Time.deltaTime *10f);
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
        m_animation_handler_de902.AnimationRun();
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
                    Quaternion rotation = Quaternion.Slerp(m_character_controller.transform.rotation, Quaternion.LookRotation(direction) * Quaternion.Euler(0,90,0), fraction);
                    m_character_controller.transform.rotation = rotation;
                    //direction_to_player = m_player.transform.position - transform.position;
                    //direction_to_player.y = 0;
                    //m_tower_de902.rotation = Quaternion.Slerp(m_tower_de902.rotation, Quaternion.LookRotation(direction_to_player) * Quaternion.Euler(0, 90, 0), fraction);
                }
                yield return null;
            }
        }

        //float timer_1 = 0;
        //float fraction_1 = 0;
        //while (fraction_1 < 1)
        //{
        //    timer_1 += Time.deltaTime;
        //    fraction_1 = Mathf.Clamp01(timer_1 / 0.5f);
        //    direction_to_player = m_player.transform.position - transform.position;
        //    direction_to_player.y = 0;
        //    m_tower_de902.rotation = Quaternion.Slerp(m_tower_de902.rotation, Quaternion.LookRotation(direction_to_player) * Quaternion.Euler(0, 90, 0), fraction_1);
        //    yield return null;
        //}

        if (!m_mechanic_controller.Is_Player_dies)
        {
            AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_boss_de902,false,m_my_audioSource);
            yield return new WaitForSeconds(2);
            int count_shoot = m_count_bullet;
            m_animation_handler_de902.AnimationShoot();
            SetFXs(true);
            float cd_shot = 0;
            Vector3 offset_shoot;
            for (int i = 0; i < count_shoot; i++)
            {
                offset_shoot = new Vector3(UnityEngine.Random.Range(-0.2f, 0.2f), 0, 0);
                cd_shot = UnityEngine.Random.Range(time_cd_beetween_guns, time_cd_beetween_guns + 0.03f);
                m_my_attack_handler.Shoot(m_player.transform, m_shooting_output_positions[0].transform.forward + offset_shoot, m_shooting_output_positions[0], GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
                yield return new WaitForSeconds(time_cd_beetween_guns);
                offset_shoot = new Vector3(UnityEngine.Random.Range(-0.2f, 0.2f), 0, 0);
                cd_shot = UnityEngine.Random.Range(time_cd_beetween_guns, time_cd_beetween_guns + 0.03f);
                m_my_attack_handler.Shoot(m_player.transform, m_shooting_output_positions[1].transform.forward + offset_shoot, m_shooting_output_positions[1], GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
                yield return new WaitForSeconds(time_cd_beetween_guns);
            }
            SetFXs(false);
            m_animation_handler_de902.AnimationShootRockets();
           
            GameObject fx_rockets = Instantiate(m_fx_rocket_shooting, m_rockets_point.position, Quaternion.identity, m_rockets_point);
            List<RaycastHit> list_hits = new List<RaycastHit>();
            List<GameObject> list_circles = new List<GameObject>();
            m_list_fx_attack.ForEach(x => x.SetActive(false));
            for (int k =0; k < 4; k++)
            {
                RaycastHit hit;
               
                if(Physics.Raycast(m_player.transform.position, m_player.transform.TransformDirection(Vector3.down), out hit, Mathf.Infinity, layerMask_raycast_rockets))
                {
                    GameObject aim_circle = Instantiate(m_prefab_aim_circle, hit.point, Quaternion.LookRotation(-hit.normal));
                    list_circles.Add(aim_circle);
                    list_hits.Add(hit);
                }
                yield return new WaitForSeconds(0.7f);
            }
            for (int j =0; j < list_hits.Count; j++)
            {
                var k = j;
                AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.enemy_boss_de902_rocket_shoot);
                m_attack_handler_de902.DropProjectile(m_player.transform, Vector3.down, list_hits[j].point + new Vector3(0,30,0),
                    GenerateProjectile(),m_attack_handler_de902.m_prefab_projecttile, GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player,
                    () => Destroy(list_circles[k]));
                yield return new WaitForSeconds(0.2f);
            }
            yield return new WaitForSeconds(1f);
            Destroy(fx_rockets);
        }
        else
        {
            yield return new WaitForSeconds(1.2f);
        }
        StartCoroutine(SimpleMovement());
    }

    private void SetFXs(bool value)
    {
        if(value)
        {
            FxHandler(m_fx_attack, m_shooting_output_positions[0].position,
           fx_instance_1, partical_system_attack_1, out fx_instance_1, out partical_system_attack_1, m_shooting_output_positions[0], false, true);

            FxHandler(m_fx_attack, m_shooting_output_positions[1].position,
            fx_instance_2, partical_system_attack_2, out fx_instance_2, out partical_system_attack_2, m_shooting_output_positions[1], false, true);
        }
        else
        {
            partical_system_attack_1.Stop();
            partical_system_attack_2.Stop();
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
        int count_shoot = m_count_bullet;
        m_animation_handler_de902.AnimationShoot();
        SetFXs(true);
        float cd_shot = 0;
        Vector3 offset_shoot;
        for (int i = 0; i < 10; i++)
        {
            offset_shoot = new Vector3(UnityEngine.Random.Range(-0.2f, 0.2f), 0, 0);
            cd_shot = UnityEngine.Random.Range(time_cd_beetween_guns, time_cd_beetween_guns + 0.03f);
            m_my_attack_handler.Shoot(transform, m_shooting_output_positions[0].transform.forward + offset_shoot, m_shooting_output_positions[0], GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
            yield return new WaitForSeconds(time_cd_beetween_guns);
            offset_shoot = new Vector3(UnityEngine.Random.Range(-0.2f, 0.2f), 0, 0);
            cd_shot = UnityEngine.Random.Range(time_cd_beetween_guns, time_cd_beetween_guns + 0.03f);
            m_my_attack_handler.Shoot(transform, m_shooting_output_positions[1].transform.forward + offset_shoot, m_shooting_output_positions[1], GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
            yield return new WaitForSeconds(time_cd_beetween_guns);
        }
        m_list_fx_attack.ForEach(x => x.SetActive(false));
        m_animation_handler_de902.AnimationIdle();

        m_animation_handler_de902.AnimationShootRockets();
        GameObject fx_rockets = Instantiate(m_fx_rocket_shooting, m_rockets_point.position, Quaternion.identity, m_rockets_point);
        List<RaycastHit> list_hits = new List<RaycastHit>();
        List<GameObject> list_circles = new List<GameObject>();
        m_list_fx_attack.ForEach(x => x.SetActive(false));
        for (int k = 0; k < 4; k++)
        {
            RaycastHit hit;

            if (Physics.Raycast(m_player.transform.position, m_player.transform.TransformDirection(Vector3.down), out hit, Mathf.Infinity, layerMask_raycast_rockets))
            {
                GameObject aim_circle = Instantiate(m_prefab_aim_circle, hit.point, Quaternion.LookRotation(-hit.normal));
                list_circles.Add(aim_circle);
                list_hits.Add(hit);
            }
            yield return new WaitForSeconds(0.7f);
        }
        for (int j = 0; j < list_hits.Count; j++)
        {
            var k = j;
            m_attack_handler_de902.DropProjectile(m_player.transform, Vector3.down, list_hits[j].point + new Vector3(0, 30, 0),
                GenerateProjectile(), m_attack_handler_de902.m_prefab_projecttile, GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player, 
                () => Destroy(list_circles[k]));
            yield return new WaitForSeconds(0.2f);
        }
        m_animation_handler_de902.AnimationIdle();
        yield return new WaitForSeconds(1f);
        Destroy(fx_rockets);
    }
}
