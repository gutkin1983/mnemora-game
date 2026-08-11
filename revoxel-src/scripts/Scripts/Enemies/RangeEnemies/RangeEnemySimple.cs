using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class RangeEnemySimple : RangeEnemy
{
    // Start is called before the first frame update
    new IEnumerator Start()
    {
        base.Start();
        yield return null;
    }

    // Update is called once per frame
    new void Update()
    {
        base.Update();
        m_character_controller.Move(Vector3.down);
    }

    protected override void ConfigureInstanceEnemy()
    {
        base.ConfigureInstanceEnemy();
        m_last_hp = m_HP;
       
    }
    public override void StartLogic()
    {
        m_start_logic_coroutine = StartCoroutine(SimpleLogic());
    }
    IEnumerator SimpleLogic()
    {
        float fraction = 0;
        while(true)
        {
            Vector3 direction_to_player = m_player.transform.position - transform.position;
            direction_to_player.y = 0;
            transform.rotation = Quaternion.LookRotation(direction_to_player);
            if(fraction>3f)
            {
                m_my_attack_handler.Shoot(m_player.transform, direction_to_player, transform, GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
                fraction = 0;
            }
            fraction += Time.deltaTime;
            yield return null;

        }
    }

    public override void DamageReactionShake()
    {
        base.DamageReactionShake();
    }

    public override IEnumerator ShootingLogic()
    {
        Vector3 direction = transform.forward;
        m_my_attack_handler.Shoot(transform, direction, transform, GenerateProjectile(), GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget.player);
        yield return null;
    }
}
