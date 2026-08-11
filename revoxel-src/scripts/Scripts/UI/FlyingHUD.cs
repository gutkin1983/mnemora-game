using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using TMPro;

public class FlyingHUD : MonoBehaviour
{
    [SerializeField] TextMeshProUGUI m_flying_text;
    internal bool m_is_this_pull_object_busy = false;
    internal float m_time_my_life = 0;

    public bool is_this_pull_object_busy
    {
        get => m_is_this_pull_object_busy;
        set
        {
            if (value)
            {
                if(gameObject.activeSelf)
                StopCoroutine(LifeCycle());
                m_time_my_life = 0;
            }
              
            m_is_this_pull_object_busy = value;
        }
    }

    public void SetViewFlyingHud(string text_value, GlobalEnum.TypeFlyingHud type_flying_hud)
    {
        switch (type_flying_hud)
        {
            case GlobalEnum.TypeFlyingHud.critical:
                m_flying_text.color = Color.red;
                break;
            case GlobalEnum.TypeFlyingHud.heal:
                m_flying_text.color = Color.green;
                break;
            case GlobalEnum.TypeFlyingHud.simple:
                m_flying_text.color = Color.white;
                break;
            case GlobalEnum.TypeFlyingHud.damage_poision:
                m_flying_text.color = Color.magenta;
                break;
            case GlobalEnum.TypeFlyingHud.damage_fire:
                m_flying_text.color = Color.yellow;
                break;
            case GlobalEnum.TypeFlyingHud.damage_bolt:
                m_flying_text.color = Color.yellow;
                break;
            case GlobalEnum.TypeFlyingHud.dodge:
                m_flying_text.color = Color.red;
                break;
        }
        m_flying_text.text = $"{text_value}";
        if(gameObject.activeSelf)
        StartCoroutine(LifeCycle());
    }

    IEnumerator LifeCycle()
    {
        while (m_time_my_life < 1)
        {
            m_time_my_life += Time.deltaTime;
            yield return null;
        }
        is_this_pull_object_busy = false;
        m_time_my_life = 0;
        gameObject.SetActive(false);

    }

}
