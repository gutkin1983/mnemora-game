using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

public class OnTriggerEnterAction : MonoBehaviour
{
    public event Action on_trigger_player;
    public event Action on_trigger_enemy;
    internal Collider m_last_collision;
    internal Collider m_my_collider;
    internal bool is_trigger_open = true;
    [SerializeField] internal GameObject m_my_fx;
    private void Awake()
    {
        m_my_collider = GetComponent<Collider>();
    }

    private void OnTriggerEnter(Collider other)
    {

        if (other.gameObject.layer == (int)GlobalEnum.LayersCollsion.Player)
        {
            m_last_collision = other;
            on_trigger_player?.Invoke();
        }
        else if(other.gameObject.layer == (int)GlobalEnum.LayersCollsion.Enemies)
        {
            m_last_collision = other;
            on_trigger_enemy?.Invoke();
        }
    }

    internal IEnumerator StartTimer(float time_triggering)
    {
        float timer = 0;
        bool is_exit = false;
        is_trigger_open = false;
        while (!is_exit)
        {
            timer += Time.deltaTime;
            if (timer > time_triggering)
            {
                is_exit = true;
                is_trigger_open = true;
            }
            m_my_collider.enabled = false;
            yield return new WaitForEndOfFrame();
            m_my_collider.enabled = true;

            yield return null;
        }
    }

    private Coroutine m_routine_timer = null;
    public void SwitchTrigger(float time)
    {
        if (m_routine_timer == null)
            m_routine_timer = StartCoroutine(StartTimer(time));
        else
        {
            StopCoroutine(m_routine_timer);
            m_routine_timer = null;
            m_routine_timer = StartCoroutine(StartTimer(time));
        }
    }

    internal void ResetActionPlayer()
    {
        on_trigger_player = null;
    }
    internal void ResetActionEnemy()
    {
        on_trigger_enemy = null;
    }
}
