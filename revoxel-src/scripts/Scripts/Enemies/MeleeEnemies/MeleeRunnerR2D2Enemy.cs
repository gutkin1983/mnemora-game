using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.AI;

public class MeleeRunnerR2D2Enemy : MeleeEnemy
{
    [Header("BUCKET PARAMETRES")]
    public float m_mult_dash_distance = 0.35f;
    public float m_mult_dash_speed = 0.35f;

    protected override void ConfigureInstanceEnemy()
    {
        base.ConfigureInstanceEnemy();
        m_last_hp = m_HP;
    }

    private new void Update()
    {
        base.Update();
    }

    public override void StartLogic()
    {
        m_start_logic_coroutine = StartCoroutine(SimpleLogic());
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
            m_start_logic_coroutine = StartCoroutine(SimpleLogic());
        }
        */
    }

    private IEnumerator SimpleLogic()
    {
        //stop
        m_my_nav_mesh_agent.speed = 0f;
        m_my_nav_mesh_agent.isStopped = true;
        m_my_animations_handler.AnimationIdle();
        yield return new WaitForSeconds(GetRandomReload());

        //turn to random direction
        float timer_aiming_1 = 0;
        float fraction_aiming = 0;
        Vector3 random_direction = (GetRandomPointOnMap() - transform.position).normalized.WithY(0);
        m_my_animations_handler.AnimationRun();

        while (fraction_aiming < 1)
        {
            timer_aiming_1 += Time.deltaTime;
            fraction_aiming = Mathf.Clamp01(timer_aiming_1 / 1f);
            transform.rotation = Quaternion.Lerp(transform.rotation, Quaternion.LookRotation(random_direction),
                fraction_aiming);
            yield return null;
        }


        //dash
        bool is_damage_get = false;
        GameObject fx_instance_1 = Instantiate(m_fx_attack, m_shooting_output_positions[0]);
        AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_melee_bucket,
            false, m_my_audioSource);
        float timer_attack = 0;
        m_my_animations_handler.AnimationShoot(1.5f);

        while (timer_attack < m_mult_dash_speed)
        {
            timer_attack += Time.deltaTime;
            m_my_nav_mesh_agent.Move(random_direction.normalized * m_mult_dash_distance);

            //deal damage while dashing
            if (Vector3.Distance(transform.position, m_player.transform.position) < 2f && !is_damage_get)
            {
                m_player.GetDamage(m_summary_damage, transform, this);
                is_damage_get = true;
            }

            yield return null;
        }
        
        Destroy(fx_instance_1);

        m_my_animations_handler.AnimationIdle();
        m_start_logic_coroutine = null;
        m_start_logic_coroutine = StartCoroutine(SimpleLogic());
    }


    public override IEnumerator ShootingLogic()
    {
        m_my_animations_handler.AnimationShoot(1.5f);
        GameObject fx_instance_1 = null;
        List<GameObject> m_list_fx_attack = new List<GameObject>();
        fx_instance_1 = Instantiate(m_fx_attack, m_shooting_output_positions[0]);
        m_list_fx_attack.Add(fx_instance_1);
        yield return new WaitForSeconds(m_reload);
        m_list_fx_attack.ForEach(x => Destroy(x));
        m_my_animations_handler.AnimationIdle();

    }
}
