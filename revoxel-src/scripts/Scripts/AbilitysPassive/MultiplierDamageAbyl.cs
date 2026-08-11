using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class MultiplierDamageAbyl : PassiveAbyl
{
    internal float m_multiplier_damage;
    internal GlobalEnum.Type_NPC specific_enemy_type = GlobalEnum.Type_NPC.none;
    internal GlobalEnum.Type_NPC exeption_enemy_type = GlobalEnum.Type_NPC.none;

    public override string GetStringID()
    {
        return m_ability_type.ToString();
    }

    public override void StartLogic()
    {
       
    }
}
