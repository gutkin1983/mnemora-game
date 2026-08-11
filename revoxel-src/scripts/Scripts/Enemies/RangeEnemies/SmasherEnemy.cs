using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.AI;

public class SmasherEnemy : MeleeEnemy
{
    [Header("Smasher Parametres")]
    [SerializeField] AnimationCurve m_curve_jump;
    [SerializeField] AnimationCurve m_curve_jump_velocity;
    [SerializeField] float radius = 15;
    [SerializeField] float speed_wave_damage = 2;

    protected override void ConfigureInstanceEnemy()
    {
        base.ConfigureInstanceEnemy();
        m_last_hp = m_HP;
    }

    private new void Update()
    {
        base.Update();
        if (is_jump_finish)
        {
            float y = Mathf.Lerp(transform.position.y, 1, 1.5f * Time.deltaTime * 10);
            transform.position = new Vector3(transform.position.x, y, transform.position.z);
        }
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
    private GameObject fx_instance_1;
    private ParticleSystem partical_system_attack_1;
    bool is_jump_finish;
    //private List<GameObject> m_list_corners_visual = new List<GameObject>();
    //public  GameObject prefab_sphere;
    private IEnumerator SimpleLogic()
    {

        m_my_animations_handler.AnimationIdle();
        yield return new WaitForSeconds(GetRandomReload());

        is_jump_finish = false;
        m_my_nav_mesh_agent.enabled = false;
        
        NavMeshHit navMeshHit;
        Vector3 random_pos = m_my_level_map.GetRandomPointOnMapInRadius(transform, radius);
        NavMesh.SamplePosition(random_pos, out navMeshHit, 5f, m_my_nav_mesh_agent.areaMask);
        while (!navMeshHit.hit || Math.Abs(Vector3.Distance(navMeshHit.position,transform.position) - radius) > 0.2f)
        {
            random_pos = m_my_level_map.GetRandomPointOnMapInRadius(transform, radius);
            NavMesh.SamplePosition(random_pos, out navMeshHit, 5f, m_my_nav_mesh_agent.areaMask);
            yield return null;
        }
        
        m_my_animations_handler.AnimationRun();
        yield return new WaitForSeconds(0.1f);

        Vector3 end_pos = navMeshHit.position;
        StartCoroutine(ParabollaFly(2, m_curve_jump, transform, end_pos, () => is_jump_finish = true,0.8f,
            () => m_my_animations_handler.AnimationShoot(), m_curve_jump_velocity,0.2f));
        while (!is_jump_finish)
        {
            yield return null;
        }

        /*
        Vector3 direction_to_player = m_player.transform.position - transform.position;
        FxHandler(m_fx_attack, m_shooting_output_positions[0].position,
        fx_instance_1, partical_system_attack_1, out fx_instance_1, out partical_system_attack_1, m_shooting_output_positions[0], false, true);
        AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_range_jumper);
        m_my_attack_handler.Shoot(m_player.transform, direction_to_player, m_shooting_output_positions[0], GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
        */
        FxHandler(m_fx_attack, m_shooting_output_positions[0].position,
        fx_instance_1, partical_system_attack_1, out fx_instance_1, out partical_system_attack_1, m_shooting_output_positions[0], false, true);
        AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_range_jumper, false, m_my_audioSource);
        float fraction_area_damage = 0;
        float timer_area_damage = 0;
        float radius_area_damage = 0;
        bool is_damage_was_taken = false;
        while (fraction_area_damage<1f)
        {
            timer_area_damage += Time.deltaTime;
            fraction_area_damage = Mathf.Clamp01(timer_area_damage/speed_wave_damage);
            radius_area_damage = Mathf.Lerp(0, 5, fraction_area_damage);
           // Debug.DrawRay(transform.position,transform.forward * radius_area_damage);
            if(Vector3.Distance(transform.position, m_player.transform.position) <= radius_area_damage && !is_damage_was_taken)
            {
                is_damage_was_taken = true;
                m_player.GetDamage(m_summary_damage, transform, this);
            }
            yield return null;
        }
        yield return new WaitForSeconds(0.5f);
        m_start_logic_coroutine = StartCoroutine(SimpleLogic());
        yield return null;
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
