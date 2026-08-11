using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

public class ParabolaAttack : PatternAttackBase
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
       
        GameObject instance = Instantiate(prefab, player.position, Quaternion.LookRotation(direction));
        ProjecttileParabola pr_tile = instance.GetComponent<ProjecttileParabola>();
        RewriteDataProjecttile(pr_tile, projectile);
        StartCoroutine(pr_tile.StartFlySimple(direction, player, type_collision, type_target, target, on_finish_fly));
    }

    public override void DropProjectile(Transform target, Vector3 direction, Vector3 point, ProjecttilePersistance projectile, GameObject prefab, GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy, Action on_dropped = null)
    {
       
    }
}
