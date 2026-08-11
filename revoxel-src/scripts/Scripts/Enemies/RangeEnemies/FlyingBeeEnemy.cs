using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class FlyingBeeEnemy : MeleeEnemy
{
    private Vector3 m_start_point;
    Vector3 direction_to_player = new Vector3();
    private bool is_detect_locked = false;
    [SerializeField] float radius_damage = 4;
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
        float timer_sfx = 1;
        m_my_nav_mesh_agent.isStopped = true;
        yield return new WaitForSeconds(GetRandomReload());
        StartCoroutine(DetectionRotation());
        m_my_nav_mesh_agent.isStopped = false;
        m_my_animations_handler.AnimationRun();
        while (true)
        {
            m_my_nav_mesh_agent.SetDestination(m_player.transform.position);
            if(Vector3.Distance(transform.position,m_player.transform.position) <= radius_damage)
            {
                timer_sfx += Time.deltaTime;
                int damage_summary = (int)(m_summary_damage * Time.deltaTime);
                if (damage_summary < 1) damage_summary = 1;
                m_player.GetDamage(damage_summary, transform, this);
                m_my_animations_handler.AnimationShoot(1f / m_multiplier_aim_time);
                if (timer_sfx >= 1)
                {
                    AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_flying_bee, false, m_my_audioSource);
                    timer_sfx = 0;
                }
                yield return null;
            }
            else
            {
                m_my_animations_handler.AnimationRun();
                yield return null;
            }
            yield return null;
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
        yield return null;
    }
}
