using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class MultiplierStatsAbyl : PassiveAbyl
{
    internal float m_multiplier_states;

    public override string GetStringID()
    {
        return m_ability_type.ToString();
    }

    public override void StartLogic()
    {
     
    }
}
