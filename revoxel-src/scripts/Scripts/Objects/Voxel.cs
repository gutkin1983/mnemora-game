using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class Voxel : MonoBehaviour
{
    private Coroutine m_flying_routine;
    float fraction;
    private float m_power;
    float m_Gravity;
    float m_up_velocity_multiplier;
    private bool last_jump_is = false;
    private float timer_last_jump =0;
    private float m_min_decrease_power;
    private float m_max_decrease_power;
    private int count_jumps = 0;
    private int max_count_jumps = 3;
    private float m_level_ground;
    private float demphing_multiplier = 1;
    private Vector3 m_start_pos;
    private float m_radius;
    // Start is called before the first frame update
    private void Awake()
    {
        m_start_pos = transform.position;
    }
    private void OnTriggerEnter(Collider other)
    {
        if(other.gameObject.layer == (int)GlobalEnum.LayersCollsion.Walls && this.isActiveAndEnabled)
        {
            if (m_flying_routine != null)
            {
               // fraction = 1;
                //transform.position = new Vector3(transform.position.x, 0.261f, transform.position.z);
               // StopCoroutine(m_flying_routine);
               // m_flying_routine = null;
            }
        }
    }

    internal void StartLogic(float power, float Gravity, float up_velocity_multiplier, bool is_last_jump = false,
        float min_decrease_power = 2f, float max_decrease_power = 3f,int _count_jumps = 3, float level_ground = 0.35f, float radius = 5f, Vector3 direction = default, float direction_power = 0f)
    {
        m_level_ground = level_ground;
        m_radius = radius;
        if (!is_last_jump)
            count_jumps = 0;
        if (count_jumps < max_count_jumps)
        {
            timer_last_jump = 0;
            last_jump_is = false;
        }
        if (m_flying_routine != null)
        {
            fraction = 1;
            StopCoroutine(m_flying_routine);
            m_flying_routine = null;
        }
        fraction = 1;
        max_count_jumps = _count_jumps;
        m_min_decrease_power = min_decrease_power;
        m_max_decrease_power = max_decrease_power;
        m_power = power;
        m_Gravity = Gravity;
        m_up_velocity_multiplier = up_velocity_multiplier;
        if (m_flying_routine == null)
        {
            float random_power = UnityEngine.Random.Range(0.8f, 1.2f);
            float random_gravity = UnityEngine.Random.Range(0.8f, 1.2f);
            float random_up_mult = UnityEngine.Random.Range(0.8f, 1.2f);
            m_flying_routine = StartCoroutine(Flying(power * random_power, Gravity * random_gravity, up_velocity_multiplier * random_up_mult, direction, direction_power));
        }
           
    }
    private void FixedUpdate()
    {

        if (Vector3.Distance(m_start_pos, new Vector3(transform.position.x, m_start_pos.y,transform.position.z)) > m_radius)
            demphing_multiplier = 0.5f;

        if(transform.position.y <= m_level_ground)
        {
            transform.position = transform.position.WithY(m_level_ground);
            // transform.position = new Vector3(transform.position.x, 0.261f, transform.position.z);
            if (count_jumps >= max_count_jumps)
            {
                timer_last_jump += Time.fixedDeltaTime;
                if (timer_last_jump>0.5f)
                {
                    fraction = 1;
                    //transform.position = new Vector3(transform.position.x, m_level_ground, transform.position.z);
                    if (m_flying_routine != null)
                    {
                        fraction = 1;
                        StopCoroutine(m_flying_routine);
                        m_flying_routine = null;
                    }
                }
            }
            if (count_jumps < max_count_jumps)
            {
                last_jump_is = true;
                if (m_flying_routine != null)
                {
                    fraction = 1;
                    StopCoroutine(m_flying_routine);
                    m_flying_routine = null;
                }
               
                float random_decrease = UnityEngine.Random.Range(m_min_decrease_power,m_max_decrease_power);
                count_jumps += 1;
                StartLogic(m_power/ random_decrease, m_Gravity / random_decrease, m_up_velocity_multiplier / random_decrease, true,m_min_decrease_power,m_max_decrease_power,max_count_jumps, m_level_ground);
            }
        }
        else if (transform.position.y > m_level_ground)
            timer_last_jump = 1f;

    }
    private Vector3 GritySpeed = Vector3.zero;
    private float dTime;
    private IEnumerator Flying(float Power, float Gravity, float up_velocity_multiplier, Vector3 direction, float direction_power)
    {
        fraction = 0;
        float timer = 0;
        dTime = 0;
        GritySpeed = Vector3.zero;
        demphing_multiplier = 1f;
        Vector3 random_direction =
            new Vector3(UnityEngine.Random.Range(-1f, 1f), 0, UnityEngine.Random.Range(-1f, 1f)) + direction.normalized*direction_power;
        while (fraction < 1)
        {
            dTime += Time.fixedDeltaTime;
            GritySpeed.y = Gravity* 100 * dTime;
            transform.Translate(((random_direction + new Vector3(0, up_velocity_multiplier, 0)) * Power * demphing_multiplier + GritySpeed) * Time.fixedDeltaTime);
  
          //  Vector3 pos_y = new Vector3(transform.position.x, transform.position.y + m_curve.Evaluate(fraction_curve) * Power * Time.fixedDeltaTime, transform.position.z);
          //  transform.position = pos_y;
            fraction = Mathf.Clamp01(timer / 10);
            timer += Time.deltaTime;
            yield return null;
        }
        yield return null;
        m_flying_routine = null;
    }

}
