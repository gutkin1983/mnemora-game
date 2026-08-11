using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.AI;

public class MeleeEnemy : Enemy
{
    [SerializeField] protected List<Transform> m_shooting_output_positions;
    [SerializeField] protected float m_multiplier_aim_time = 1.2f;
    protected override void ConfigureInstanceEnemy()
    {
        base.ConfigureInstanceEnemy();
    }

    public override IEnumerator ShootingLogic()
    {
        throw new System.NotImplementedException();
    }

    public override void StartLogic()
    {
        throw new System.NotImplementedException();
    }
}
