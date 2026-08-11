using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class EnemyObject : PersonObjectBase
{
    [SerializeField] internal Enemy m_my_enemy;
    [SerializeField] internal GlobalEnum.IDs_NPC m_name_enemy;

    public override string GetID_Person()
    {
        return m_name_enemy.ToString();
    }
    // Start is called before the first frame update
}
