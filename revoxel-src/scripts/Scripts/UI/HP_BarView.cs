using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using TMPro;

public class HP_BarView : MonoBehaviour
{
    [SerializeField] Slider m_slider_hp_bar;
    [SerializeField] TextMeshProUGUI m_text_value_hp;
    [SerializeField] GameObject m_my_view;
    [SerializeField] Image m_white_bar;
    public Vector3 m_offset_bar;
    public float speed_white_bar = 1.3f;
    private bool is_bar_updating;
    private bool is_bar_init;
    private HUD_CanvasView m_hud_view;
    private Transform m_my_target;
    private Coroutine m_update_routine = null;
    private Vector3 personal_offset_bar = Vector2.zero;
    // Start is called before the first frame update
    public bool IsBarUpdating
    {
        get => is_bar_updating;
        set
        {
            is_bar_updating = value;
            if (value)
            {
                if (m_update_routine != null)
                {
                    StopCoroutine(m_update_routine);
                    m_update_routine = StartCoroutine(UpdateRoutine());
                }
                else
                    m_update_routine = StartCoroutine(UpdateRoutine());
            }
            else
            {
                if (m_update_routine != null)
                {
                    StopCoroutine(m_update_routine);
                    m_update_routine = null;
                }}}
    }

    public bool IsBarInit
    {
        get => is_bar_init;
        set
        {
            is_bar_init = value;
        }
    }
    internal void InitBar(HUD_CanvasView hud_view, Transform my_target, Vector3 personal_offset)
    {
        m_hud_view = hud_view;
        m_my_target = my_target;
        IsBarInit = true;
        SetPositionBar();
        IsBarUpdating = true;
        personal_offset_bar = personal_offset;
    }
    public void SetValueHP(float value_clamp01, double value_current)
    {
        if(IsBarUpdating)
        {
            m_slider_hp_bar.value = value_clamp01;
            m_text_value_hp.text = $"{value_current:0}";
            if (m_white_bg_fill_routine == null)
                m_white_bg_fill_routine = StartCoroutine(WhiteBarFilling());
            else
            {
                StopCoroutine(m_white_bg_fill_routine);
                m_white_bg_fill_routine = null;
                m_white_bg_fill_routine = StartCoroutine(WhiteBarFilling());
            }
        }
    }
    private Coroutine m_white_bg_fill_routine = null;
    private IEnumerator WhiteBarFilling()
    {
        float timer = 0;
        float fraction = 0;
        while(fraction<1)
        {
            timer += Time.deltaTime;
            fraction = Mathf.Clamp01(timer / speed_white_bar);
            m_white_bar.rectTransform.anchorMax = Vector2.Lerp(m_white_bar.rectTransform.anchorMax, m_slider_hp_bar.fillRect.anchorMax, fraction);
            yield return null;
        }
    }

    private IEnumerator UpdateRoutine()
    {
        while(true)
        {
            yield return new WaitForEndOfFrame();
            if(m_my_target)
            {
                Vector3 position = m_hud_view.m_canvas_hud.worldCamera.ScreenToWorldPoint(Camera.main.WorldToScreenPoint(m_my_target.position));
                position.z = 0;
                transform.position = Vector3.Lerp(transform.position, position + m_offset_bar + personal_offset_bar, 0.5f * Time.deltaTime * 50);
            }
            yield return null;
        }
    }

    internal void SetPositionBar()
    {
        Vector3 position = m_hud_view.m_canvas_hud.worldCamera.ScreenToWorldPoint(Camera.main.WorldToScreenPoint(m_my_target.position));
        position.z = 0;
        transform.position = position;
    }

    internal void EnableView(bool value)
    {
        m_my_view.SetActive(value);
        IsBarUpdating = value;

    }
}
