using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class MeleeSwordsManEnemy : MeleeEnemy
{
    [Header("SWORDSMASTER PARAMETRES")]
    [SerializeField] ConeTargetingController m_my_cone_targeting;
    [SerializeField] OnTriggerEnterAction m_my_area_damage_collision;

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
        m_my_cone_targeting.InitCone();
        m_my_cone_targeting.gameObject.SetActive(false);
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

    private GameObject fx_instance_1;
    private ParticleSystem partical_system_attack_1;
    private bool is_damage_was_taken = false;
    private IEnumerator SimpleLogic()
    {

        m_my_animations_handler.AnimationIdle();
        yield return new WaitForSeconds(GetRandomReload());
        m_my_area_damage_collision.on_trigger_player -= DamageMyEnemy;
        m_my_area_damage_collision.on_trigger_player += DamageMyEnemy;
        m_my_area_damage_collision.m_my_collider.enabled = false;
        is_damage_was_taken = false;
        m_my_nav_mesh_agent.isStopped = false;
        m_my_animations_handler.AnimationSpecial_1();
        yield return new WaitForSeconds(0.5f);
        m_my_animations_handler.AnimationRun();
        while (Vector3.Distance(transform.position, m_player.transform.position) > 4.5f)
        {
            m_my_nav_mesh_agent.SetDestination(m_player.transform.position);
            yield return null;
        }
        m_my_nav_mesh_agent.isStopped = true;
        LookAtPlayer();
        m_my_animations_handler.AnimationSpecial_2();
        yield return new WaitForSeconds(0.5f);
        m_my_animations_handler.AnimationShoot();
        m_my_cone_targeting.gameObject.SetActive(true);
        bool is_filling = true;
        StartCoroutine(m_my_cone_targeting.FillingRectMask(0.5f, () => is_filling = false));
        while (is_filling)
        {
            yield return null;
        }
        FxHandler(m_fx_attack, m_my_area_damage_collision.transform.position,
            fx_instance_1, partical_system_attack_1, out fx_instance_1, out partical_system_attack_1);
        fx_instance_1.transform.rotation = transform.rotation;
        AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_range_jumper, false, m_my_audioSource);
        m_my_area_damage_collision.m_my_collider.enabled = true;
        yield return new WaitForSeconds(0.3f);
        m_my_cone_targeting.gameObject.SetActive(false);
        m_my_animations_handler.AnimationSpecial_1();
        yield return new WaitForSeconds(0.5f);
        m_my_animations_handler.AnimationRun();
        m_my_nav_mesh_agent.isStopped = false;
        Vector3 pos_to_move = m_my_level_map.GetRandomPointOnMapInRadius(transform, 50f);
        m_my_nav_mesh_agent.SetDestination(pos_to_move);
        while (m_my_nav_mesh_agent.remainingDistance >= 4)
        {
            m_my_nav_mesh_agent.SetDestination(pos_to_move);
            yield return null;
        }
        m_my_nav_mesh_agent.isStopped = true;
        m_start_logic_coroutine = StartCoroutine(SimpleLogic());
        yield return null;
    }

    private void DamageMyEnemy()
    {
        if (!is_damage_was_taken)
        {
            is_damage_was_taken = true;
            m_player.GetDamage(m_summary_damage, transform, this);
        }
    }

    private void LookAtPlayer()
    {
        Vector3 direction_to_player = m_player.transform.position - transform.position;
        transform.rotation = Quaternion.LookRotation(direction_to_player);
    }

    public override IEnumerator ShootingLogic()
    {
        m_my_animations_handler.AnimationShoot(1.5f);
        yield return new WaitForSeconds(0.5f);
        if (fx_instance_1 == null)
        {
            if (m_fx_attack != null)
                fx_instance_1 = Instantiate(m_fx_attack, m_shooting_output_positions[0].position, Quaternion.identity, m_shooting_output_positions[0]);
        }

        else
        {
            fx_instance_1.GetComponentInChildren<ParticleSystem>()?.Clear();
            fx_instance_1.GetComponentInChildren<ParticleSystem>()?.Play();
        }
        yield return new WaitForSeconds(0.5f);
        m_my_animations_handler.AnimationIdle();
        yield return null;
    }
}
