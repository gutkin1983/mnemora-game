using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class TurretRangeSimple : RangeEnemySimple
{
    // Start is called before the first frame update

    [Header("TURRET_PARAMETERS")]
    [SerializeField] Transform m_tower_turret;
    [SerializeField] LineRenderer m_laser;

    private float m_timing_1 = 1;

    private new void Update()
    {
        base.Update();
        m_character_controller.Move(Vector3.down);
    }

    public override void StartLogic()
    {
        m_start_logic_coroutine = StartCoroutine(SimpleLogic());
    }

    IEnumerator SimpleLogic()
    {
        m_my_animations_handler.AnimationRun();
        yield return new WaitForSeconds(m_timing_1);
        float fraction_1 = 0;
        while (true)
        {
            Vector3 direction_to_player = m_player.transform.position - transform.position;
            direction_to_player.y = 0;
            m_tower_turret.rotation = Quaternion.LookRotation(direction_to_player);
            m_my_animations_handler.AnimationIdle();

            if (fraction_1 >= m_reload)
            {
                float timer = 0;
                while (timer < m_aiming_time)
                {
                    timer += Time.deltaTime;
                    m_laser.SetPosition(0, m_laser.transform.position);
                    m_laser.SetPosition(1, direction_to_player * 5000f);
                    direction_to_player = m_player.transform.position - transform.position;
                    direction_to_player.y = 0;
                    m_tower_turret.rotation = Quaternion.LookRotation(direction_to_player);
                    yield return null;
                }
                int count_shoot = m_count_bullet;
                m_laser.SetPosition(1, m_laser.transform.position);
                GameObject fx_instance_1 = null;
                GameObject fx_instance_2 = null;
                List<GameObject> m_list_fx_attack = new List<GameObject>();
                while (count_shoot > 0)
                {
                    fx_instance_1 = Instantiate(m_fx_attack, m_shooting_output_positions[0].position, Quaternion.identity, m_shooting_output_positions[0]);
                    m_my_animations_handler.AnimationShoot();
                    AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_turret_gatling, false, m_my_audioSource);
                    m_my_attack_handler.Shoot(m_player.transform, direction_to_player, m_shooting_output_positions[0], GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
                    m_list_fx_attack.Add(fx_instance_1);
                    yield return new WaitForSeconds(0.5f);
                    fx_instance_2 = Instantiate(m_fx_attack, m_shooting_output_positions[1].position, Quaternion.identity, m_shooting_output_positions[1]);
                    m_list_fx_attack.Add(fx_instance_2);
                    AudioManager.Instance.PlayEnemyAttack(m_my_parent_object.m_name_enemy, GlobalEnum.IDs_NPC.enemy_turret_gatling, false, m_my_audioSource);
                    m_my_attack_handler.Shoot(m_player.transform, direction_to_player, m_shooting_output_positions[1], GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
                    yield return new WaitForSeconds(0.5f);
                    count_shoot -= 1;
                }
                m_list_fx_attack.ForEach(x => Destroy(x));
                fraction_1 = 0;

                yield return null;
            }
            fraction_1 += Time.deltaTime;
            yield return null;

        }
    }

    public override void DamageReactionShake()
    {
        base.DamageReactionShake();
    }


    public override IEnumerator ShootingLogic()
    {
        GameObject fx_instance_1 = null;
        GameObject fx_instance_2 = null;
        List<GameObject> m_list_fx_attack = new List<GameObject>();
        Vector3 direction_to_player = transform.forward;
        int count_shoot = 1;
        while (count_shoot > 0)
        {
            fx_instance_1 = Instantiate(m_fx_attack, m_shooting_output_positions[0].position, Quaternion.identity, m_shooting_output_positions[0]);
            m_my_animations_handler.AnimationShoot();
            m_my_attack_handler.Shoot(transform, direction_to_player, m_shooting_output_positions[0], GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
            m_list_fx_attack.Add(fx_instance_1);
            yield return new WaitForSeconds(0.5f);
            fx_instance_2 = Instantiate(m_fx_attack, m_shooting_output_positions[1].position, Quaternion.identity, m_shooting_output_positions[1]);
            m_list_fx_attack.Add(fx_instance_2);
            m_my_attack_handler.Shoot(transform, direction_to_player, m_shooting_output_positions[1], GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
            yield return new WaitForSeconds(0.5f);
            count_shoot -= 1;
        }
        m_my_animations_handler.AnimationIdle();
        m_list_fx_attack.ForEach(x => Destroy(x));
    }

}
