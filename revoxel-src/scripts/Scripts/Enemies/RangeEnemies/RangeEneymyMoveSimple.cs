using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class RangeEneymyMoveSimple : RangeEnemy 
{
    [SerializeField] int m_count_point_pattern_movement=3;
    private Vector3 m_start_point;
    private List<Vector3> m_list_points_movement=new List<Vector3>();
    public int HP_plug = 100;
    public int speed_projecttile_plug = 15;
    public int count_shooting_plug =1;
    public float cd_shooting = 0.5f;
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
    private IEnumerator SimpleMovement()
    {
        
        GenerateSimplePointMove();
        m_my_animations_handler.AnimationRun();
        for (int i=0;i< m_list_points_movement.Count;i++)
        {
            float fraction = 0;
            float start_time = Time.realtimeSinceStartup;
           
          
            while (fraction<1 && Vector3.Distance(m_list_points_movement[i], transform.position)>2)
            {
                Vector3 direction = m_list_points_movement[i] - transform.position;
                direction.y = 0;
                float time_move = Vector3.Distance(transform.position, m_list_points_movement[i]) / m_summary_speed;
                fraction = Mathf.Clamp01((Time.realtimeSinceStartup - start_time) / time_move);
                if (direction.magnitude != 0)
                {
                    m_character_controller.Move(direction.normalized * Time.deltaTime * m_summary_speed);
                    Quaternion rotation = Quaternion.Slerp(m_character_controller.transform.rotation, Quaternion.LookRotation(direction), 0.3f * Time.deltaTime * 40);
                    m_character_controller.transform.rotation = rotation;
                }
                yield return null;
            }
        }
        yield return new WaitForSeconds(0.2f);
       
        Vector3 direction_to_player = m_player.transform.position - transform.position;
        direction_to_player.y = 0;
        m_character_controller.transform.rotation = Quaternion.LookRotation(direction_to_player);
        GameObject fx_instance = null;
        GameObject fx_instance_2 = null;
        GameObject fx_instance_spec = null;
        List<GameObject> m_list_fx_attack = new List<GameObject>();
        if(!m_mechanic_controller.Is_Player_dies)
        {
            if (!is_shoot)
            {
                m_my_animations_handler.AnimationShoot();
                fx_instance = Instantiate(m_fx_attack, m_shooting_output_positions[0].position, Quaternion.identity);
                m_list_fx_attack.Add(fx_instance);
            }

            for (int i = 0; i < count_shooting_plug && is_shoot; i++)
            {
                m_my_animations_handler.AnimationShoot();
                yield return new WaitForSeconds(cd_shooting);
                m_character_controller.transform.rotation = Quaternion.LookRotation(direction_to_player);
                if (fx_instance == null)
                    fx_instance = Instantiate(m_fx_attack, m_shooting_output_positions[0].position, Quaternion.identity, m_shooting_output_positions[0]);
                m_my_attack_handler.Shoot(m_player.transform, direction_to_player, m_shooting_output_positions[0], GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
                yield return new WaitForSeconds(cd_shooting * 2);
                if (fx_instance_2 == null)
                    fx_instance_2 = Instantiate(m_fx_attack, m_shooting_output_positions[1].position, Quaternion.identity, m_shooting_output_positions[1]);
                m_list_fx_attack.Add(fx_instance);
                m_list_fx_attack.Add(fx_instance_2);
                m_character_controller.transform.rotation = Quaternion.LookRotation(direction_to_player);
                m_my_attack_handler.Shoot(m_player.transform, direction_to_player, m_shooting_output_positions[1], GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
            }
            yield return new WaitForSeconds(cd_shooting);
            m_list_fx_attack.ForEach(x => Destroy(x));
        }
        else
        {
            yield return new WaitForSeconds(1.2f);
        }
       
        StartCoroutine(SimpleMovement());
    }
    public bool is_shoot=true;
    public bool is_boss;
    private void StableRotationPosition()
    {
       // transform.position = new Vector3(transform.position.x, m_start_point.y, transform.position.z);
        transform.rotation = Quaternion.Euler(0, transform.rotation.eulerAngles.y, 0);
    }
    private void GenerateSimplePointMove()
    {
        m_list_points_movement.Clear();
        for (int i=0; i< m_count_point_pattern_movement;i++)
        {
            Vector3 point = new Vector3(m_start_point.x + Random.Range(-10,10), m_start_point.y, m_start_point.z + Random.Range(-20, 20));
            m_list_points_movement.Add(point);
        }
    }

    public override void DamageReactionShake()
    {
        base.DamageReactionShake();
    }

    public override IEnumerator ShootingLogic()
    {
        Vector3 direction_to_player = m_my_level_map.GetRandomPointOnMap() - transform.position;
        direction_to_player.y = 0;
        m_character_controller.transform.rotation = Quaternion.LookRotation(direction_to_player);
        GameObject fx_instance = null;
        GameObject fx_instance_2 = null;
        List<GameObject> m_list_fx_attack = new List<GameObject>();
        if (!m_mechanic_controller.Is_Player_dies)
        {
            if (!is_shoot)
            {
                m_my_animations_handler.AnimationShoot();
                fx_instance = Instantiate(m_fx_attack, m_shooting_output_positions[0].position, Quaternion.identity);
                m_list_fx_attack.Add(fx_instance);
            }

            for (int i = 0; i < count_shooting_plug && is_shoot; i++)
            {
                m_my_animations_handler.AnimationShoot();
                yield return new WaitForSeconds(cd_shooting);
                m_character_controller.transform.rotation = Quaternion.LookRotation(direction_to_player);
                if (fx_instance == null)
                    fx_instance = Instantiate(m_fx_attack, m_shooting_output_positions[0].position, Quaternion.identity, m_shooting_output_positions[0]);
                m_my_attack_handler.Shoot(transform, direction_to_player, m_shooting_output_positions[0], GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
                yield return new WaitForSeconds(cd_shooting * 2);
                if (fx_instance_2 == null)
                    fx_instance_2 = Instantiate(m_fx_attack, m_shooting_output_positions[1].position, Quaternion.identity, m_shooting_output_positions[1]);
                m_list_fx_attack.Add(fx_instance);
                m_list_fx_attack.Add(fx_instance_2);
                m_character_controller.transform.rotation = Quaternion.LookRotation(direction_to_player);
                m_my_attack_handler.Shoot(transform, direction_to_player, m_shooting_output_positions[1], GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
            }
            yield return new WaitForSeconds(cd_shooting);
            m_list_fx_attack.ForEach(x => Destroy(x));
        }
    }
}
