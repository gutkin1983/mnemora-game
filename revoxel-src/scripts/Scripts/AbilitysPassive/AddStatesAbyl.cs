using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class AddStatesAbyl : PassiveAbyl
{
    internal int value_added_states;

    public override string GetStringID()
    {
        return m_ability_type.ToString();
    }

    public override void StartLogic()
    {
        
    }
}
