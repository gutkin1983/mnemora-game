using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.AI;

public class JumperEnemy : RangeEnemy
{
    [Header("Jumper Parametres")]
    [SerializeField] AnimationCurve m_curve_jump;
    [SerializeField] float radius = 15;

    protected override void ConfigureInstanceEnemy()
    {
        base.ConfigureInstanceEnemy();
        m_last_hp = m_HP;
    }

    private new void Update()
    {
        base.Update();
        if(is_jump_finish)
        {
            if (is_jump_finish)
            {
                float y = Mathf.Lerp(transform.position.y, 1.5f, 0.5f * Time.deltaTime * 10);
                transform.position = new Vector3(transform.position.x, y, transform.position.z);
            }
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
        yield return new WaitForSeconds(0.3f);

        Vector3 end_pos = navMeshHit.position;
        StartCoroutine(ParabollaFly(2, m_curve_jump, transform, end_pos, ()=> is_jump_finish = true));
        while(!is_jump_finish)
        {
            yield return null;
        }
        m_my_animations_handler.AnimationShoot();
        Vector3 direction_to_player = m_player.transform.position - transform.position;
        FxHandler(m_fx_attack, m_shooting_output_positions[0].position,
        fx_instance_1, partical_system_attack_1, out fx_instance_1, out partical_system_attack_1, m_shooting_output_positions[0], false, true);
        AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_range_jumper, false, m_my_audioSource);
        m_my_attack_handler.Shoot(m_player.transform, transform.forward, m_shooting_output_positions[0], GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);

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
