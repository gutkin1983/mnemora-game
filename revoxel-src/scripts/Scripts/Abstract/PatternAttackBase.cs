using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;
using System.Linq;

public abstract class PatternAttackBase : MonoBehaviour
{
    public bool is_this_attack_main;
    public Vector3 m_offset_point_start_projectile = Vector3.zero;
    public float angle_shooting = 0;
    public float debuf_damage_percent_summary = 0;
    public List<LastingEffect> m_list_effects_on_this_prtile = new List<LastingEffect>();
    internal GlobalEnum.ActiveAbilities m_my_conflict_skill;
    internal float config_value_1;
    protected AttackHandler m_my_attack_handler;
    protected GameMechanicController m_mechanic_controller;

    public void Configure(AttackHandler attackHandler, GameMechanicController gameMechController)
    {
        m_my_attack_handler = attackHandler;
        m_mechanic_controller = gameMechController;
    }

    public abstract void Shoot(Transform target,Vector3 direction, Transform player, ProjecttilePersistance projectile,GameObject prefab,
        GlobalEnum.TypeCollision type_collision= GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget type_target= GlobalEnum.TypeTarget.enemy,
        Action on_finish_fly = null);

    public abstract void DropProjectile(Transform target, Vector3 direction, Vector3 point, ProjecttilePersistance projectile, GameObject prefab,
    GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy, Action on_dropped = null);

    public void RewriteDataProjecttile(ProjecttileBase pr_1, ProjecttilePersistance pr_2)
    {
        pr_1.m_my_damage_from_start = pr_2.m_my_damage;

        pr_1.m_my_damage = pr_2.m_my_damage;
        pr_1.m_damage_summary_non_bosses= pr_2.m_damage_summary_non_bosses;
        pr_1.m_damage_summary_melee = pr_2.m_damage_summary_melee;
        pr_1.m_damage_summary_range = pr_2.m_damage_summary_range;
        pr_1.m_damage_summary_flying = pr_2.m_damage_summary_flying;
        pr_1.m_damage_summary_turret = pr_2.m_damage_summary_turret;
        pr_1.m_damage_summary_grenader = pr_2.m_damage_summary_grenader;
        pr_1.m_my_master = pr_2.m_master_prtile;
        pr_1.m_my_speed_fly = pr_2.m_my_speed_fly;
        pr_1.m_radius_explosion = pr_2.m_radius_explosion;
        pr_1.type_damage = pr_2.type_damage;
        pr_1.m_my_target = pr_2.m_my_target;
        pr_1.m_can_multihit = pr_2.m_can_multihit;
        pr_1.m_no_move_time = pr_2.m_no_move_time;
        pr_1.m_critical_death = is_this_attack_main && pr_2.m_critical_death;
        m_list_effects_on_this_prtile.ForEach(x=> pr_1.m_list_effects_on_this_prtile.Add(x));
        pr_1.ChangeMyDamage(debuf_damage_percent_summary, false);
        if (pr_1.m_my_damage < 0)
            pr_1.m_my_damage = 0;
        pr_1.Configure(m_mechanic_controller);
    }

    internal void ConfigurePatternAttack(Vector3 my_offset, float angle = 0, float debuf_damage = 0, float value_1 = 0)
    {
        angle_shooting = angle;
        m_offset_point_start_projectile = my_offset;
        debuf_damage_percent_summary += debuf_damage;
        config_value_1 = value_1;
    }

    internal void AddSkillEffect(LastingEffect effect)
    {
        m_list_effects_on_this_prtile.Add(effect);
    }

}
