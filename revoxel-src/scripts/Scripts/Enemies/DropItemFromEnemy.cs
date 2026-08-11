using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;
using Zenject;

public abstract class DropItemFromEnemy : MonoBehaviour
{
    public bool is_debug = false;
    public GlobalEnum.TypeDropItem m_type_drop;
    // Start is called before the first frame update
    [SerializeField] protected GameObject m_flying_sprite_prefab;
    [SerializeField] protected MeshRenderer m_mesh_render_body;
    [SerializeField] GameObject m_trail_fx;
    public AnimationCurve m_curve_drop_fly;
    public AnimationCurve m_curve_velocity;
    public float offset_Y = 0.3f;
    public float time_drop = 0.8f;
    public float group_multiplier_z = 4f;
    public float group_multiplier_x = 4f;
    public float speed_idle_rotation = 150;
    internal int m_value_coins;
    internal LevelMap m_current_level_map;
    private Coroutine m_idle_bounce_routine = null;
    internal bool is_busy_drop_in_pull = false;
    public event Action m_on_finish_drop;
    internal GameObject m_shine_fx_droping;
    public enum TargetFlying
    {
        canvas,
        player
    }

    public abstract string GetId();

    IEnumerator DropingFly()
    {
        m_trail_fx.SetActive(false);
        Vector3 random_poin_on_map = m_current_level_map.GetRandomPointOnMap();
        float random_z = UnityEngine.Random.Range(-group_multiplier_z, group_multiplier_z);
        float random_x = UnityEngine.Random.Range(-group_multiplier_x, group_multiplier_x);
        float x_pos = transform.position.x + random_x;
        float z_pos = transform.position.z + random_z;

        if (z_pos >= m_current_level_map.GetMaxZ())
            z_pos = m_current_level_map.GetMaxZ();
        else if (z_pos <= m_current_level_map.GetMinZ())
            z_pos = m_current_level_map.GetMinZ();

        if (x_pos >= m_current_level_map.GetMaxX())
            x_pos = m_current_level_map.GetMaxX();
        else if (x_pos <= m_current_level_map.GetMinX())
            x_pos = m_current_level_map.GetMinX();

        float finish_pos_Y = m_current_level_map.ground_surface.position.y + offset_Y;
        Vector3 start_pos_0 = transform.position;
        Vector3 random_finish_point = new Vector3(x_pos, finish_pos_Y, z_pos);

        float fraction = 0;
        float fraction_2 = 0;
        float timer = 0;
        float timer_2 = 0;
        float random_time = UnityEngine.Random.Range(time_drop, 1f);
        while (fraction < 1)
        {
            timer+= Time.deltaTime;
            fraction = Mathf.Clamp01(timer / random_time);
            timer_2 = m_curve_velocity.Evaluate(fraction);
            fraction_2 = Mathf.Clamp01(timer_2 / random_time);
            random_finish_point.y += m_curve_drop_fly.Evaluate(fraction_2);
            if (random_finish_point.y <= finish_pos_Y)
                random_finish_point.y = finish_pos_Y;
            transform.position = Vector3.Lerp(start_pos_0, random_finish_point, fraction_2);

   
            yield return null;
        }
        random_finish_point.y = finish_pos_Y;
        transform.position = random_finish_point;
        m_idle_bounce_routine = StartCoroutine(IdleBounce());
        SetShine(true);
        m_on_finish_drop?.Invoke();
    }

    private void SetShine(bool value)
    {
        if (m_type_drop== GlobalEnum.TypeDropItem.equipment)
            m_shine_fx_droping.SetActive(value);
    }

    protected IEnumerator IdleBounce()
    {
        while (true)
        {
            m_mesh_render_body.transform.rotation *= Quaternion.Euler(0, speed_idle_rotation * Time.deltaTime, 0);
            yield return null;
        }
    }

    internal IEnumerator StartLife()
    {
        StartCoroutine(DropingFly());
        yield return null;
    }



    public void FlyingAndDestroying(Action on_finish, BitCoinViewPanel bit_coin_panel = null, Canvas canvas = null,
        TargetFlying target_flying= TargetFlying.player, Transform target = null)
    {
       
        switch (target_flying)
        {
            case TargetFlying.canvas:
                StartCoroutine(FlyingOnCanvas(on_finish, bit_coin_panel.GetComponent<RectTransform>(), canvas));
                break;
            case TargetFlying.player:
                StartCoroutine(FlyingInPlayer(on_finish, target));
                break;
        }
    }

    IEnumerator FlyingOnCanvas(Action on_finish, RectTransform rect_finish_pos, Canvas canvas)
    {
        float fraction = 0;
        float timer = 0;
        GameObject flying_coin = Instantiate(m_flying_sprite_prefab, Camera.main.ScreenToWorldPoint(Camera.main.WorldToScreenPoint(transform.position)),
            Quaternion.Euler(Camera.main.transform.rotation.eulerAngles));
        Vector3 start_pos = flying_coin.transform.position;
        m_mesh_render_body.enabled = false;
        while (fraction<1) 
        {
            timer += Time.deltaTime;
            fraction = Mathf.Clamp01(timer/0.7f);
            flying_coin.transform.position = Vector3.Lerp(start_pos, Camera.main.ScreenToWorldPoint(canvas.worldCamera.WorldToScreenPoint(rect_finish_pos.position)), fraction);
            yield return null;
        }
        Destroy(flying_coin, 0.2f);
        on_finish?.Invoke();
        Destroy(this.gameObject);
    }

    IEnumerator FlyingInPlayer(Action on_finish, Transform end_pos)
    {
 
        if (m_idle_bounce_routine!=null)
        {
            StopCoroutine(m_idle_bounce_routine);
            m_idle_bounce_routine = null;
        }
        
        float fraction_0 = 0;
        float timer_0 = 0;
        int random_value = UnityEngine.Random.Range(0,3);
        Vector3 start_pos_0 = transform.position;
        Vector3 vector_jump = new Vector3(transform.position.x, transform.position.y + random_value, transform.position.z);
        while (fraction_0 < 1)
        {
            timer_0 += Time.deltaTime;
            fraction_0 = Mathf.Clamp01(timer_0 / 0.1f);
            transform.position = Vector3.Lerp(start_pos_0, vector_jump, fraction_0);
            yield return null;
        }
        SetShine(false);
        m_trail_fx.SetActive(true);
        float fraction = 0;
        float timer = 0;
        Vector3 start_pos = transform.position;
        while (fraction < 1)
        {
            timer += Time.deltaTime;
            fraction = Mathf.Clamp01(timer / 0.3f);
            transform.position = Vector3.Lerp(start_pos, end_pos.position, fraction);
            yield return null;
        }
        on_finish?.Invoke();
        this.gameObject.SetActive(false);
        is_busy_drop_in_pull = false;
    }
}
