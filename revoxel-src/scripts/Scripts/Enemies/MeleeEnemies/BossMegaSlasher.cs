using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class BossMegaSlasher : MeleeEnemy
{
    [Header("MegaSlasher Parametres")]
    public Minion m_my_minion;
    public Transform m_resp_mionion_point;
    public float radius_damage = 5f;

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
    private GameObject fx_instance_1;
    private ParticleSystem partical_system_attack_1;
    private IEnumerator SimpleLogic()
    {
        int current_stap_pattern = 0;
        bool is_start_pattern_pass = false;
        while(true)
        {
            m_my_animations_handler.AnimationIdle();
            yield return new WaitForSeconds(GetRandomReload());
            m_my_nav_mesh_agent.isStopped = false;
            m_my_animations_handler.AnimationSpecial_1();
            float timer_idle_walk = 0f;
            float random_time = UnityEngine.Random.Range(m_my_enemy_data.m_value_1, m_my_enemy_data.m_value_2);
            float timer_sfx = 0;
            yield return new WaitForSeconds(0.5f);
            AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.slasher_carnage, false, m_my_audioSource);
            while (timer_idle_walk < random_time)
            {
                timer_idle_walk += Time.deltaTime;
                if (m_my_nav_mesh_agent.remainingDistance < 4f)
                    m_my_nav_mesh_agent.SetDestination(GetRandomPointOnMap());
                if (Vector3.Distance(transform.position, m_player.transform.position) < radius_damage)
                {
                    timer_sfx += Time.deltaTime;
                    int damage_summary = (int)(m_summary_damage * Time.deltaTime);
                    if (damage_summary < 1) damage_summary = 1;
                    m_player.GetDamage(damage_summary, transform, this);
                    if (timer_sfx > 1)
                    {
                        AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_melee_slasher, false, m_my_audioSource);
                        timer_sfx = 0;
                    }
                }
                yield return null;
            }

            yield return new WaitForSeconds(0.5f);
            if(current_stap_pattern == 0 || (current_stap_pattern == 1 && is_start_pattern_pass))
            {
                m_my_nav_mesh_agent.isStopped = true;
                m_my_animations_handler.AnimationShoot(m_multiplier_aim_time);
                Vector3 direction_to_player = m_player.transform.position - transform.position;
                FxHandler(m_fx_attack, m_shooting_output_positions[0].position,
                fx_instance_1, partical_system_attack_1, out fx_instance_1, out partical_system_attack_1, m_shooting_output_positions[0], false, true);
                AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_range_terminator, false, m_my_audioSource);
                m_my_attack_handler.Shoot(m_player.transform, direction_to_player, m_shooting_output_positions[0], GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
                current_stap_pattern += 1;
                yield return new WaitForSeconds(0.5f);
            }
            else if((current_stap_pattern == 1 && !is_start_pattern_pass) || current_stap_pattern == 2)
            {
                m_my_nav_mesh_agent.isStopped = true;
                m_my_animations_handler.AnimationSpecial_2();
                yield return new WaitForSeconds(1f);
                for (int i=0; i < 2; i++)
                {
                    m_resp_mionion_point.position = m_my_level_map.GetRandomPointOnMap();
                    GameObject resp_fx = Instantiate(m_my_minion.m_fx_minion_showUp, m_resp_mionion_point.position, Quaternion.identity);
                    
                    m_mechanic_controller.InstantiateAndConfigureEnemy(m_my_minion.m_minion_prefab, m_resp_mionion_point);
                    yield return new WaitForSeconds(0.3f);
                }
                if(!is_start_pattern_pass)
                {
                    is_start_pattern_pass = true;
                    current_stap_pattern = 0;
                }
                else
                current_stap_pattern += 1;

                yield return null;
            }
            if (current_stap_pattern > 2)
                current_stap_pattern = 0;

            yield return null;
        }
       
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
