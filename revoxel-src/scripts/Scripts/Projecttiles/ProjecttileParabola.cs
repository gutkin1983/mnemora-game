using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

public class ProjecttileParabola : ProjecttileBase
{
    public AnimationCurve m_curve_fly;
    public AnimationCurve m_curve_fly_path;
    [SerializeField] float time_fly;
    private Vector3 start_pos;
    Collider m_my_collider;
    private void Awake()
    {
        if (GetComponent<BoxCollider>())
            m_my_collider = GetComponent<BoxCollider>();
        else if (GetComponent<CapsuleCollider>())
            m_my_collider = GetComponent<CapsuleCollider>();
        else if (GetComponent<MeshCollider>())
            m_my_collider = GetComponent<MeshCollider>();
        else if (GetComponent<SphereCollider>())
            m_my_collider = GetComponent<SphereCollider>();
    }

    internal void IncreaseCollider(float new_radius)
    {
        if (m_my_collider is CapsuleCollider)
        {
            m_my_collider.GetComponent<CapsuleCollider>().radius = new_radius;
        }
    }
    private void Start()
    {
      
    }
    public override void Fly(Vector3 direction_shoot, Transform player, GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple,
        GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy, Transform target = null)
    {

        start_pos = transform.position;
        StartFlyingCoroutine = StartCoroutine(FlyParabola(direction_shoot, player, type_collision, type_target, target));
    }
    public override IEnumerator StartFlySimple(Vector3 direction_shoot, Transform player, GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple
        , GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy, Transform target = null, Action on_finish_flying = null)
    {
        m_on_destroy_from_master = on_finish_flying;
        Fly(direction_shoot, player, type_collision, type_target, target);
        yield return null;
    }

    private void OnTriggerEnter(Collider other)
    {
        if(other.gameObject.layer == (int)GlobalEnum.LayersCollsion.Walls)
        {
            IncreaseCollider(m_radius_explosion);
        }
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
                    if (m_my_collider != null)
                        m_my_collider.enabled = true;
                    SimpleCollisionWithPlayer(other);
                    break;
            }
        }
    }

    IEnumerator FlyParabola(Vector3 direction_shoot, Transform player, GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple
        , GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy, Transform target=null)
    {
        float fraction = 0;
        float fraction_2 = 0;
        float timer = 0;
        float timer_2 = 0;
        Vector3 target_position = target.position;
        m_my_collider.enabled = false;
        TrailHandler();
        // Debug.Log(target.gameObject.name);
        while (fraction < 1f)
        {
            Vector3 evaluate = Vector3.Lerp(start_pos, target_position, fraction);
            evaluate.y = m_curve_fly_path.Evaluate(fraction) + 2;
            transform.position = evaluate;

            timer_2 += Time.fixedDeltaTime * GlobalConstants.m_multiplier_physics_time_stap;
            fraction_2 = Mathf.Clamp01(timer_2 / time_fly);
            timer = m_curve_fly.Evaluate(fraction_2);
            fraction = Mathf.Clamp01(timer / 1f);
            if(fraction>0.5f)
                m_my_collider.enabled = true;
            yield return null;
        }
    }


    public override void Droping(Vector3 direction_shoot, Vector3 point, GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy, Transform target = null, Action on_dropped = null)
    {
    
    }

    public override IEnumerator DropingProjectile(Vector3 direction_shoot, Vector3 point, GlobalEnum.TypeCollision type_collision = GlobalEnum.TypeCollision.simple, GlobalEnum.TypeTarget type_target = GlobalEnum.TypeTarget.enemy, Transform target = null, Action on_dropped = null)
    {
        yield return null;
    }
    // Start is called before the first frame update

}
