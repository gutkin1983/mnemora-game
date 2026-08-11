using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class EquipmentSpecificationAbyl : PassiveAbyl
{
    internal GlobalEnum.SpecificationEquipment m_specification;
    internal float m_value_spec;

    public override string GetStringID()
    {
        return m_specification.ToString();
    }

    public override void StartLogic()
    {
        switch(m_specification)
        {
            case GlobalEnum.SpecificationEquipment.specification_damage_to_all:

                break;
            case GlobalEnum.SpecificationEquipment.specification_damage_to_all_except_bosses:

                break;
            case GlobalEnum.SpecificationEquipment.specification_damage_to_melee:

                break;
            case GlobalEnum.SpecificationEquipment.specification_damage_to_range:

                break;

        }
    }
}
