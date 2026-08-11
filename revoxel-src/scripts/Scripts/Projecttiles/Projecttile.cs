using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

public class Projecttile : ProjecttileBase
{
    // Start is called before the first frame update
    public float m_multiplier_speed_bullet = 30f;
    public AnimationCurve m_curve_velocity_bullet_multiplier;
    public float distance_flying = Mathf.Infinity;
    Collider m_my_collider;
    private void Awake()
    {
        if (GetComponent<BoxCollider>())
            m_my_collider = GetComponent<BoxCollider>();
        else if(GetComponent<CapsuleCollider>())
            m_my_collider = GetComponent<CapsuleCollider>();
        else if (GetComponent<MeshCollider>())
            m_my_collider = GetComponent<MeshCollider>();
        else if(GetComponent<SphereCollider>())
            m_my_collider = GetComponent<SphereCollider>();
        point_restart_movement = transform.position;
    }

    void Start()
    {

    }

    // Update is called once per frame
    void Update()
    {
        
    }

    private void OnTriggerEnter(Collider other)
    {
        if (m_type_target == GlobalEnum.TypeTarget.enemy)
        {
            switch (m_type_collision)
            {
                case GlobalEnum.TypeCollision.simple:
                    if (m_my_collider != null)
                        m_my_collider.enabled = true;
                    SimpleCollisionWithEnemy(other);
                    break;
            }
        }
        else
        {
            switch (m_type_collision)
            {
                case GlobalEnum.TypeCollision.simple:
                    if(m_my_collider!=null)
                    m_my_collider.enabled = true;
                    SimpleCollisionWithPlayer(other);
                    break;
            }
        }
       
    }

    public override void Fly(Vector3 direction_shoot, Transform player, GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple,
        GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy, Transform target = null)
    {
        StartFlyingCoroutine = StartCoroutine(StartFly(direction_shoot, player, type_collision, type_target));
    }
    public override void Droping(Vector3 direction_shoot, Vector3 point, GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy, Transform target = null, Action on_dropped = null)
    {
        StartDropingCoroutine = StartCoroutine(StartDroping(direction_shoot, point, type_collision, type_target, on_dropped));
    }
    public override IEnumerator StartFlySimple(Vector3 direction_shoot, Transform player, GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple
        , GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy, Transform target = null, Action on_finish_fly = null)
    {
        Fly(direction_shoot, player, type_collision, type_target);
        yield return null;
    }
    public override IEnumerator DropingProjectile(Vector3 direction_shoot, Vector3 point, GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy, Transform target = null, Action on_dropped = null)
    {
        m_my_current_target = target;
        m_on_destroy_from_master += ExplosionOnDrop;
        Droping(direction_shoot, point, type_collision, type_target, on_dropped: on_dropped);
        yield return null;
    }
    internal IEnumerator StartFly(Vector3 direction_shoot, Transform player, GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple
        , GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy)
    {
        TrailHandler();
        Vector3 direction = direction_shoot;
        direction_fly = direction;
        m_type_target = type_target;
        m_type_collision = type_collision;
        float timer = 0;
        while (!IsTimeToDestroy)
        {
            transform.Translate(Vector3.forward * Time.fixedDeltaTime * GlobalConstants.m_multiplier_physics_time_stap * m_my_speed_fly * m_multiplier_speed_bullet * m_curve_velocity_bullet_multiplier.Evaluate(timer));
            timer += Time.fixedDeltaTime;
            if(transform && player)
            {
                if (Vector3.Distance(transform.position, player.position) > distance_flying)
                {
                    IsTimeToDestroy = true;
                }
            }
            if (timer > 10)
            {
                IsTimeToDestroy = true;
            }
                
            yield return null;
        }
        yield return null;
    }

    internal IEnumerator StartDroping(Vector3 direction_shoot, Vector3 point, GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple
       , GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy, Action on_dropped = null)
    {
        TrailHandler();
        Vector3 direction = direction_shoot;
        direction_fly = direction;
        m_type_target = type_target;
        m_type_collision = type_collision;
        float timer = 0;
        while (!IsTimeToDestroy)
        {
            transform.Translate(Vector3.forward * Time.fixedDeltaTime * GlobalConstants.m_multiplier_physics_time_stap * m_my_speed_fly * m_multiplier_speed_bullet * m_curve_velocity_bullet_multiplier.Evaluate(timer));
            timer += Time.fixedDeltaTime;
            if (timer > 10)
                IsTimeToDestroy = true;
            yield return null;
        }
        on_dropped?.Invoke();
        yield return null;
    }



    internal IEnumerator StartFlyParabolla()
    {
        yield return null;
    }

}
