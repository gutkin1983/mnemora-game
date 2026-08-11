using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class TrailProjecttile : MonoBehaviour
{
    [SerializeField] float time_trail_multiplier = 1;
    [SerializeField] internal TrailRenderer m_trail_renderer;
    private float new_value_time = 1;
    private float value_time_trial_at_start = 1;
    private void Awake()
    {
        if (m_trail_renderer)
        {
            value_time_trial_at_start = m_trail_renderer.time;
            new_value_time = value_time_trial_at_start * time_trail_multiplier;
            m_trail_renderer.time *= new_value_time;
        }
    }

    private void Update()
    {
        if (m_trail_renderer)
        {
            new_value_time = value_time_trial_at_start * time_trail_multiplier;
            m_trail_renderer.time = new_value_time;
        }
         
    }
}
