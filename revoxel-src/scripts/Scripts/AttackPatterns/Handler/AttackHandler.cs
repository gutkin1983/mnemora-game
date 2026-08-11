using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;
using System.Linq;


public class AttackHandler : MonoBehaviour
{
    [SerializeField] protected List<PatternAttackBase> m_list_added_attackPatterns;
    [SerializeField] internal GameObject m_prefab_projecttile;
    protected GameMechanicController m_mechanic_controller;

    
    public void Configure(GameMechanicController gameMechController)
    {
        m_mechanic_controller = gameMechController;
        m_list_added_attackPatterns.ForEach(h => h.Configure(this, gameMechController));
    }

    internal void Shoot(Transform target,Vector3 direction, Transform shoter, ProjecttilePersistance projectile,
        GlobalEnum.TypeCollision type_collision= GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget type_target= GlobalEnum.TypeTarget.enemy,
        Action on_finish_fly = null)
    {
        m_list_added_attackPatterns.ForEach(x => x.Shoot(target,direction, shoter, projectile, m_prefab_projecttile, type_collision,
            type_target, on_finish_fly));
    }

    internal void RegisterNewAttackPattern(PatternAttackBase new_pattern)
    {
        new_pattern.Configure(this, m_mechanic_controller);
        if (GetMainPatternAttack() != null)
            new_pattern.m_list_effects_on_this_prtile = GetMainPatternAttack().m_list_effects_on_this_prtile.ToList();
            m_list_added_attackPatterns.Add(new_pattern);
    }

    internal void ClearAllAttackPatterns()
    {
        m_list_added_attackPatterns.ForEach(x => Destroy(x));
        m_list_added_attackPatterns.Clear();
    }

    internal void AdjustmentMainPatternAttack(Vector3 new_offset, float damage_debuf = 0)
    {
        PatternAttackBase main_pattern_attack = GetMainPatternAttack();
        main_pattern_attack.m_offset_point_start_projectile = new_offset;
        main_pattern_attack.debuf_damage_percent_summary += damage_debuf;
    }

    internal void AddEffectToAllPatternAttacks(LastingEffect effect_)
    {
        m_list_added_attackPatterns.ForEach(x => x.AddSkillEffect(effect_));
    }

    internal PatternAttackBase GetMainPatternAttack()
    {
        PatternAttackBase main_pattern_attack = m_list_added_attackPatterns.Find(x => x.is_this_attack_main == true);
            return main_pattern_attack;
    }
}
