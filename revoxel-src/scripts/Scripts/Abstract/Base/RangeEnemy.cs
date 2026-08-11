using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.AI;

public abstract class RangeEnemy : Enemy
{
    [SerializeField] protected List<Transform> m_shooting_output_positions;

    protected new void Awake()
    {
        if (m_shooting_output_positions.Count == 0)
            m_shooting_output_positions.Add(transform);
        base.Awake();
    }

    protected override void ConfigureInstanceEnemy()
    {
        base.ConfigureInstanceEnemy();
    }
}
