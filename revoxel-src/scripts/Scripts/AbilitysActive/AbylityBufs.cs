using System.Collections;
using System.Collections.Generic;
using GameCore.Scripts.Configs.Balance;
using UnityEngine;

public class AbylityBufs : ActiveAbylity
{
    public override string GetStringID()
    {
        return m_type_ability.ToString();
    }

    public override void StartLogic(SkillsBalanceValuesConfig skillsBalance)
    {
        var skillBalance = skillsBalance.m_list_skill_values.Find(sv => sv.skill_name == m_type_ability);
        switch(m_type_ability)
        {
            case GlobalEnum.ActiveAbilities.skill_atack_boost_major:
            case GlobalEnum.ActiveAbilities.skill_atack_boost_minor:
                m_person.ChangeDamage(skillBalance.value_1-1f);
                break;
            case GlobalEnum.ActiveAbilities.skill_speed_atack_boost_major:
            case GlobalEnum.ActiveAbilities.skill_speed_atack_boost_minor:
                m_person.m_attack_per_second *= skillBalance.value_1;
                break;
            case GlobalEnum.ActiveAbilities.skill_max_hp:
                int value = (int) (m_person.m_current_max_hp * (skillBalance.value_1 - 1f));
                m_person.m_current_max_hp += value;
                m_person.AddHealPoint(value);
                break;
            case GlobalEnum.ActiveAbilities.skill_heal:
                m_person.AddHealPoint((int)(m_person.m_current_max_hp * skillBalance.value_1));
                    break;
            case GlobalEnum.ActiveAbilities.skill_invincibility:
                m_person.Invincibility(skillBalance.value_1, skillBalance.value_2);
                break;
            case GlobalEnum.ActiveAbilities.skill_shield:
                m_person.Shields(skillBalance.value_1);
                break;
        }
        is_abylity_already_active = true;
    }
}
