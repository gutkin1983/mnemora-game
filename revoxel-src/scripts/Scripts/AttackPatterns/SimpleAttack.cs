using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

public class SimpleAttack : PatternAttackBase
{
   
    // Start is called before the first frame update
    void Start()
    {
        
    }

    // Update is called once per frame
    void Update()
    {
        
    }
    public override void Shoot(Transform target,Vector3 direction, Transform player, ProjecttilePersistance projectile, GameObject prefab,
        GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy,
        Action on_finish_fly = null)
    {
        Vector3 finish_direction = Quaternion.Euler(0, angle_shooting, 0) * direction;
        GameObject instance = Instantiate(prefab, player.position + player.TransformDirection(m_offset_point_start_projectile), Quaternion.LookRotation(finish_direction));
        ProjecttileBase pr_tile = instance.GetComponent<ProjecttileBase>();
        RewriteDataProjecttile(pr_tile, projectile);
        StartCoroutine(pr_tile.StartFlySimple(finish_direction, player, type_collision, type_target));
    }

    public override void DropProjectile(Transform target, Vector3 direction, Vector3 point, ProjecttilePersistance projectile, GameObject prefab, GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy, Action on_dropped = null)
    {
        GameObject instance = Instantiate(prefab, point, Quaternion.LookRotation(direction));
        Projecttile pr_tile = instance.GetComponent<Projecttile>();
        RewriteDataProjecttile(pr_tile, projectile);
        StartCoroutine(pr_tile.DropingProjectile(direction, point, type_collision, type_target,target, on_dropped));
    }
}
