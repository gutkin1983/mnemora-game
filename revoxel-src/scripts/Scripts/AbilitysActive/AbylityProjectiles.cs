using System.Collections;
using System.Collections.Generic;
using GameCore.Scripts.Configs.Balance;
using UnityEngine;

public class AbylityProjectiles : ActiveAbylity
{
    public override string GetStringID()
    {
        return m_type_ability.ToString();
    }

    public override void StartLogic(SkillsBalanceValuesConfig skillsBalance)
    {
        Vector3 offset = Vector3.zero;
        float angle_1 = 0;
        float angle_2 = 0;
        LastingEffect effect = null;
        ActiveAbylityConf my_conf = resource_active_abilities.m_list_active_abilities.Find(x => x.m_abylity == m_type_ability);
        var skillBalance = skillsBalance.m_list_skill_values.Find(sv => sv.skill_name == m_type_ability);
        
        if (my_conf != null)
        {
            m_fx_this_ability = my_conf.m_fx_this_ability;
            m_line_render_1 = my_conf.m_line_render_1;
        }
            
        switch (m_type_ability)
        {
            case GlobalEnum.ActiveAbilities.skill_multishot:
                offset = new Vector3(0, 0, 5);
                m_person.AdjustmentMainAttackPattern(Vector3.zero,1f-skillBalance.value_1);
                m_person.AddNewSimpleAttackPattern<SimpleAttack>(offset,0, 1f-skillBalance.value_2);
                break;
            case GlobalEnum.ActiveAbilities.skill_dubleshot:
                Vector3 new_offset_main_projectile = new Vector3(0.5f, 0, 0);
                m_person.AdjustmentMainAttackPattern(new_offset_main_projectile,1f-skillBalance.value_1);
                offset = new Vector3(-0.5f, 0, 0);
                m_person.AddNewSimpleAttackPattern<SimpleAttack>(offset, 0f, 1f-skillBalance.value_1);
                break;
            case GlobalEnum.ActiveAbilities.skill_diagonalshot:
                angle_1 = 45;
                angle_2 = -45;
                m_person.AddNewSimpleAttackPattern<SimpleAttack>(offset,angle_1, 1f-skillBalance.value_1);
                m_person.AddNewSimpleAttackPattern<SimpleAttack>(offset, angle_2, 1f-skillBalance.value_1);
                break;
            case GlobalEnum.ActiveAbilities.skill_sideshot:
                angle_1 = 90;
                angle_2 = -90;
                m_person.AddNewSimpleAttackPattern<SimpleAttack>(offset, angle_1,1f-skillBalance.value_1);
                m_person.AddNewSimpleAttackPattern<SimpleAttack>(offset, angle_2, 1f-skillBalance.value_1);
                break;
            case GlobalEnum.ActiveAbilities.skill_rear_shot:
                angle_1 = 180;
                m_person.AddNewSimpleAttackPattern<SimpleAttack>(offset, angle_1, 1f-skillBalance.value_1);
                break;
            case GlobalEnum.ActiveAbilities.skill_ricochet:
                effect = new LastingEffect
                {
                    m_label_effect = GlobalEnum.ProjecttileEffects._ricochet,
                    m_value_1 = skillBalance.value_1,
                    m_value_2 = 1f-skillBalance.value_2,
                    m_value_3 = skillBalance.value_3,
                    m_value_4 = 15f,
                    m_fx_effect_1 = m_fx_this_ability
                };
                m_person.AddEffectToAllPatternAttacks(effect);
                break;
            case GlobalEnum.ActiveAbilities.skill_bouncy_wall:
                effect = new LastingEffect
                {
                    m_label_effect = GlobalEnum.ProjecttileEffects._bouncy_wall,
                    m_value_1 = skillBalance.value_1,
                    m_value_2 = skillBalance.value_2,
                    m_fx_effect_1 = m_fx_this_ability
                };
                m_person.AddEffectToAllPatternAttacks(effect);
                break;
            case GlobalEnum.ActiveAbilities.skill_piercing_shot:
                effect = new LastingEffect
                {
                    m_label_effect = GlobalEnum.ProjecttileEffects._piercing_shot,
                    m_value_1 = 1f-skillBalance.value_2,
                    m_value_2 = skillBalance.value_1,
                    m_fx_effect_1 = m_fx_this_ability,
                };
                m_person.AddEffectToAllPatternAttacks(effect);
                break;
            case GlobalEnum.ActiveAbilities.skill_freeze:
                effect = new LastingEffect
                {
                    m_label_effect = GlobalEnum.ProjecttileEffects._freeze,
                    m_fx_effect_1 = m_fx_this_ability
                };
                m_person.AddEffectToAllPatternAttacks(effect);
                break;
            case GlobalEnum.ActiveAbilities.skill_bolt:
                effect = new LastingEffect
                {
                    m_label_effect = GlobalEnum.ProjecttileEffects._bolt,
                    m_fx_effect_1 = m_fx_this_ability,
                    m_value_1 = skillBalance.value_1,
                    m_value_2 = m_person.GetWeaponDamage() * (1f + m_person.GetElementalDamageBonus()),
                    m_line_render_1 = m_line_render_1,
                    m_value_3 = (int)(10f*skillBalance.value_2)
                };
                m_person.AddEffectToAllPatternAttacks(effect);
                break;
            case GlobalEnum.ActiveAbilities.skill_poison:
                effect = new LastingEffect
                {
                    m_label_effect = GlobalEnum.ProjecttileEffects._poison,
                    m_value_1 = skillBalance.value_1,
                    m_value_2 = m_person.GetWeaponDamage() * (1f + m_person.GetElementalDamageBonus()),
                    m_value_3 = skillBalance.value_2,
                    m_fx_effect_1 = m_fx_this_ability
                };
                m_person.AddEffectToAllPatternAttacks(effect);
                break;
            case GlobalEnum.ActiveAbilities.skill_blaze:
                effect = new LastingEffect
                {
                    m_label_effect = GlobalEnum.ProjecttileEffects._blaze,
                    m_value_1 = skillBalance.value_1,
                    m_value_2 = m_person.GetPersonDamage() * (1f + m_person.GetElementalDamageBonus()),
                    m_value_3 = skillBalance.value_2,
                    m_value_4 = skillBalance.value_3,
                    m_fx_effect_1 = m_fx_this_ability
                };
                m_person.AddEffectToAllPatternAttacks(effect);
                break;
            case GlobalEnum.ActiveAbilities.skill_bloodthirst:
                effect = new LastingEffect
                {
                    m_label_effect = GlobalEnum.ProjecttileEffects._bloodthirst,
                    m_value_1 = skillBalance.value_1,
                    m_fx_effect_1 = m_fx_this_ability,
                    m_is_on_death = true
                };
                m_person.AddEffectToAllPatternAttacks(effect);
                break;
            case GlobalEnum.ActiveAbilities.skill_chilling_blast:
                effect = new LastingEffect
                {
                    m_label_effect = GlobalEnum.ProjecttileEffects._chilling_blast,
                    m_fx_effect_1 = m_fx_this_ability
                };
                m_person.AddEffectToAllPatternAttacks(effect);
                break;
            case GlobalEnum.ActiveAbilities.skill_death_bomb:
                effect = new LastingEffect
                {
                    m_label_effect = GlobalEnum.ProjecttileEffects._death_bomb,
                    m_fx_effect_1 = m_fx_this_ability,
                    m_value_1 = 5f,
                    m_value_2 = skillBalance.value_1,
                    m_value_3 = skillBalance.value_2,
                    m_is_on_death = true
                };
                m_person.AddEffectToAllPatternAttacks(effect);
                break;
            case GlobalEnum.ActiveAbilities.skill_death_bolt:
                effect = new LastingEffect
                {
                    m_label_effect = GlobalEnum.ProjecttileEffects._death_bolt,
                    m_fx_effect_1 = m_fx_this_ability,
                    m_line_render_1 = m_line_render_1,
                    m_value_1 = 5f,
                    m_value_2 = skillBalance.value_1,
                    m_value_3 = skillBalance.value_2,
                    m_is_on_death = true
                };
                m_person.AddEffectToAllPatternAttacks(effect);
                break;
        }
        is_abylity_already_active = true;
    }
}

public class LastingEffect
{
    public GlobalEnum.ProjecttileEffects m_label_effect;
    public float m_value_1 = 0;
    public float m_value_2 = 0;
    public float m_value_3 = 0;
    public float m_value_4 = 0;
    public bool is_this_effect_already_active = false;
    public GameObject m_fx_effect_1;
    public GameObject m_fx_gameobject_instance;
    public ParticleSystem m_partical_system_effect;
    public LineRenderer m_line_render_1;
    public bool m_is_on_death;
}
