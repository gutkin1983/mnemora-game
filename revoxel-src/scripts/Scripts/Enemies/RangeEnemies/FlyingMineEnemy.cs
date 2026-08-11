using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class FlyingMineEnemy : MeleeEnemy
{
    [Header("Mine Parametres")]
    [SerializeField] GameObject m_target_circle;
    [SerializeField] AnimationCurve m_curve_jumping;
    [SerializeField] float m_multiplier_bounce = 3;
    [SerializeField] float distance_jump = 3f;
    [SerializeField] float distance_damage = 5f;
    private Vector3 m_start_point;
    Vector3 direction_to_player = new Vector3();
    private bool is_detect_locked = false;
    private Coroutine m_lose_hp_logic;
    private bool m_can_die;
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
        m_lose_hp_logic = StartCoroutine(LoseHpLogic());
    }

    public override void StopLogic()
    {
        base.StopLogic();
        if (m_lose_hp_logic != null)
        {
            StopCoroutine(m_lose_hp_logic);
            m_lose_hp_logic = null;
        }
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
    private ParticleSystem partical_system_attack_1;

    public override void GetDamage(int damage, Vector3 direction, GlobalEnum.TypeFlyingHud type_flying)
    {
        if (!m_can_die && damage > m_HP)
        {
            damage = m_HP - 1;
        }
        
        base.GetDamage(damage, direction, type_flying);

        if (m_HP == 1)
        {
            is_person_invincibil = true;
        }
    }
    
    private IEnumerator SimpleMovement()
    {
        m_my_nav_mesh_agent.isStopped = true;
        yield return new WaitForSeconds(GetRandomReload());
        m_my_animations_handler.AnimationRun();
        m_target_circle.gameObject.SetActive(false);
        
        m_my_nav_mesh_agent.isStopped = true;
        m_my_nav_mesh_agent.enabled = false;

        Vector3 movement_noise = Random.onUnitSphere.WithY(0f);
        var noiseTimer = Random.Range(0.5f, 1f);
        var movement_timer = 0f;
        
        while (true)
        {
            if (movement_timer < m_my_enemy_data.m_value_2)
            {
                transform.Translate((transform.position - m_player.transform.position).normalized.WithY(0f) * Time.deltaTime * m_my_nav_mesh_agent.speed);
                transform.Translate(movement_noise * Time.deltaTime * m_my_nav_mesh_agent.speed / 2f);

                noiseTimer -= Time.deltaTime;
                if (noiseTimer <= 0f)
                {
                    movement_noise = Random.onUnitSphere.WithY(0f);
                    noiseTimer = Random.Range(0.5f, 1f);
                }
            }
            else if (movement_timer >= m_my_enemy_data.m_value_2 + m_my_enemy_data.m_value_3)
            {
                movement_timer = 0f;
            }

            movement_timer += Time.deltaTime;


            if (m_HP == 1)
            {
                //m_my_nav_mesh_agent.isStopped = true;
                //m_my_nav_mesh_agent.enabled = false;

                m_my_animations_handler.AnimationShoot();
                
                m_target_circle.SetActive(true);

                float timer = 0;
                float fraction = 0;
                float start_pos_y = transform.position.y;
                Vector3 start_pos = transform.position;
                while (fraction < 1)
                {
                    timer += Time.deltaTime;
                    fraction = Mathf.Clamp01(timer / 0.3f);
                    Vector3 end_pos = new Vector3(start_pos.x,
                        start_pos_y + (m_curve_jumping.Evaluate(fraction) * m_multiplier_bounce), start_pos.z);
                    if (end_pos.y < 0)
                        end_pos.y = 0;
                    transform.position = end_pos;
                    m_target_circle.transform.position = m_target_circle.transform.position.WithY(0.27f);
                    yield return null;
                }

                m_my_animations_handler.AnimationIdle();
                FxHandler(m_fx_attack, transform.position, fx_instance_1, partical_system_attack_1,
                    out fx_instance_1, out partical_system_attack_1, transform, false, true);


                if (Vector3.Distance(transform.position, m_player.transform.position) < distance_damage)
                {
                    m_player.GetDamage(m_summary_damage, transform, this, GlobalEnum.TypeFlyingHud.damage_fire,
                        GlobalEnum.TypeAttack.simple);
                }

                AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy,
                    GlobalEnum.IDs_NPC.enemy_flying_mine, false, m_my_audioSource);
                IsPersonInvincibil = false;
                m_can_die = true;
                GetDamage(1, Vector3.zero, GlobalEnum.TypeFlyingHud.damage_fire);
                m_target_circle.SetActive(false);
            }

            yield return null;
        }
    }

    private IEnumerator LoseHpLogic()
    {
        do
        {
            yield return new WaitForSeconds(1f);
            GetDamage((int)Mathf.Ceil(m_current_max_hp * m_my_enemy_data.m_value_1/100f), Vector3.zero, GlobalEnum.TypeFlyingHud.damage);
        } while (m_HP > 0);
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
        yield return null;
    }
}
