using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

public class AttackHandlerDE902 : AttackHandler
{
    [SerializeField] PatternAttackBase m_rocket_pattern;
    [SerializeField] GameObject m_prefab_rocket;
    internal new void Shoot(Transform target, Vector3 direction, Transform shoter, ProjecttilePersistance projectile,
         GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy,Action on_finish_fly = null)
    {
        m_list_added_attackPatterns.ForEach(x => x.Shoot(target, direction, shoter, projectile, m_prefab_projecttile, type_collision, type_target));
    }

    internal void DropProjectile(Transform target, Vector3 direction, Vector3 point, ProjecttilePersistance projectile, GameObject droping_projectile,
    GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy, Action on_droped = null)
    {
        m_rocket_pattern.DropProjectile(target, direction, point, projectile, m_prefab_rocket, type_collision, type_target, on_droped);
    }
}
