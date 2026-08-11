using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class AdditionallySimpleAttack : PatternAttackBase
{

    public override void Shoot(Transform target, Vector3 direction, Transform player, ProjecttilePersistance projectile, GameObject prefab,
        GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy,
        Action on_finish_fly = null)
    {
        if(isActiveAndEnabled && config_value_1 > 0 && IsRollCritical(config_value_1))
        {
            Vector3 new_offset_main_projectile = new Vector3(0.5f, 0, 0);
            m_my_attack_handler.AdjustmentMainPatternAttack(new_offset_main_projectile);

            Vector3 finish_direction = Quaternion.Euler(0, angle_shooting, 0) * direction;
            GameObject instance = Instantiate(prefab, player.position + player.TransformDirection(m_offset_point_start_projectile), Quaternion.LookRotation(finish_direction));
            Projecttile pr_tile = instance.GetComponent<Projecttile>();
            RewriteDataProjecttile(pr_tile, projectile);
            StartCoroutine(pr_tile.StartFlySimple(finish_direction, player, type_collision, type_target));
        }
        else
        {
            Vector3 new_offset_main_projectile = new Vector3(0, 0, 0);
            m_my_attack_handler.AdjustmentMainPatternAttack(new_offset_main_projectile);
        }
    }

    public override void DropProjectile(Transform target, Vector3 direction, Vector3 point, ProjecttilePersistance projectile, GameObject prefab, GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy, Action on_dropped = null)
    {
        if (isActiveAndEnabled && config_value_1 > 0 && IsRollCritical(config_value_1))
        {
            GameObject instance = Instantiate(prefab, point, Quaternion.LookRotation(direction));
            Projecttile pr_tile = instance.GetComponent<Projecttile>();
            RewriteDataProjecttile(pr_tile, projectile);
            StartCoroutine(pr_tile.DropingProjectile(direction, point, type_collision, type_target, target, on_dropped));
        }
    }

    internal bool IsRollCritical(float chance)
    {
        float convert_chance = 1 - chance;
        if (UnityEngine.Random.value > convert_chance)
            return true;
        else return false;
    }

}
