using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class MeleeKamikazeEnemy : MeleeEnemy
{
    [Header("Kamikaze Parametres")]
    [SerializeField] GameObject m_target_circle;
    [SerializeField] float distance_damage = 5f;
    [SerializeField] Vector3 radius_scale = Vector3.zero;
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
        LastingEffect effect = new LastingEffect
        {
            m_label_effect = GlobalEnum.ProjecttileEffects._death_bomb,
            m_value_1 = distance_damage
        };
        RegisterEffectLabel(effect);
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
    private ParticleSystem partical_system_attack_1;
    private bool player_was_damaged = false;
    private IEnumerator SimpleMovement()
    {
        m_my_animations_handler.AnimationIdle();
        m_my_nav_mesh_agent.isStopped = true;
        yield return new WaitForSeconds(GetRandomReload());
        //StartCoroutine(DetectionRotation());
        m_my_nav_mesh_agent.isStopped = false;
        m_my_animations_handler.AnimationRun();
        float timer_run = 0;
        while (timer_run < m_my_enemy_data.m_value_3)
        {
            timer_run += Time.deltaTime;
            m_my_nav_mesh_agent.SetDestination(m_player.transform.position);
            if (Vector3.Distance(transform.position, m_player.transform.position) <= m_my_nav_mesh_agent.stoppingDistance + 0.5f)
            {
                timer_run = m_my_enemy_data.m_value_3;
            }
            yield return null;
        }

        if (Vector3.Distance(transform.position, m_player.transform.position) <= m_my_nav_mesh_agent.stoppingDistance + 0.5f)
        {
            m_my_animations_handler.AnimationShoot();
            yield return new WaitForSeconds(1f);
            m_my_nav_mesh_agent.isStopped = true;
            m_my_nav_mesh_agent.enabled = false;
            float timer_damage = 0;
            float fraction_damage = 0;
            m_my_animations_handler.AnimationShoot();
            while (fraction_damage < 1)
            {
                timer_damage += Time.deltaTime;
                fraction_damage = Mathf.Clamp01(timer_damage / m_my_enemy_data.m_value_2);
                m_target_circle.SetActive(true);
                m_target_circle.transform.localScale = Vector3.Lerp(m_target_circle.transform.localScale, radius_scale, fraction_damage);
                yield return null;
            }
            if (Vector3.Distance(transform.position, m_player.transform.position) < distance_damage && !player_was_damaged)
            {
                m_player.GetDamage(m_summary_damage, transform, this, GlobalEnum.TypeFlyingHud.damage_fire, GlobalEnum.TypeAttack.simple);
                player_was_damaged = true;
            }
            AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_flying_mine, false, m_my_audioSource);
            GetDamage(m_current_max_hp, Vector3.zero, GlobalEnum.TypeFlyingHud.damage_fire);
            yield return null;
        }
        else
        {
            m_my_animations_handler.AnimationIdle();
            yield return new WaitForSeconds(m_my_enemy_data.m_value_1);
            m_start_logic_coroutine = StartCoroutine(SimpleMovement());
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

    public override void OnDeathReaction()
    {
        if (Vector3.Distance(transform.position, m_player.transform.position) < distance_damage && !player_was_damaged)
        {
            player_was_damaged = true;
            m_player.GetDamage(m_summary_damage, transform, this, GlobalEnum.TypeFlyingHud.damage_fire, GlobalEnum.TypeAttack.simple);
        }
    }

    public override IEnumerator ShootingLogic()
    {
        yield return null;
    }
}
