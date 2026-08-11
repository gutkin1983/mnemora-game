using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.EventSystems;

public class DinamycAnimationHandler : MonoBehaviour, IPointerDownHandler
{
    public GlobalEnum.DinamycAnimations m_animation_appier;
    public GlobalEnum.DinamycAnimations m_animation_disappier;
    public GlobalEnum.DinamycAnimations m_animation_press;
    public AnimationCurve m_curve_simple_scale;
    public bool is_dinamyc_active_on_point_down = false;
    private Animator m_my_animator;
    private void Awake()
    {
        m_my_animator = GetComponent<Animator>();
    }

    public void AnimationAppear()
    {
        if(m_my_animator!=null)
        {
            StartCoroutine(CheckSetAnimation(m_animation_appier));
        }
    }

    public void OnEnable()
    {
        if (m_my_animator != null && m_animation_appier!= GlobalEnum.DinamycAnimations.empty)
        {
            if(!m_my_animator.GetCurrentAnimatorStateInfo(0).IsName(m_animation_appier.ToString()))
            AnimationAppear();
        }
    }

    IEnumerator CheckSetAnimation(GlobalEnum.DinamycAnimations name)
    {
        if(name!= GlobalEnum.DinamycAnimations.empty)
        {
            while (!m_my_animator.GetCurrentAnimatorStateInfo(0).IsName(name.ToString()))
            {
                m_my_animator.Play(m_animation_appier.ToString());
                yield return null;
            }
        }
        yield return null;
    }
    public void AnimationDisAppear()
    {
        if (m_my_animator != null)
            m_my_animator.Play(m_animation_disappier.ToString());
    }

    public void AnimationPress()
    {
        if (m_my_animator != null)
            m_my_animator.Play(m_animation_press.ToString());
    }

    public void SimpleScale()
    {
        if (m_routine_scaling == null)
            m_routine_scaling = StartCoroutine(Scaling());
        else
        {
            StopCoroutine(m_routine_scaling);
            m_routine_scaling = null;
            m_routine_scaling = StartCoroutine(Scaling());
        }
    }
    private Coroutine m_routine_scaling = null;
    IEnumerator Scaling()
    {
        float fraction = 0;
        float timer = 0;
        Vector2 scale = new Vector2();
        while (fraction<1)
        {
            fraction = Mathf.Clamp01(timer / 0.2f);
            timer += Time.deltaTime;
            scale.x = m_curve_simple_scale.Evaluate(fraction);
            scale.y = m_curve_simple_scale.Evaluate(fraction);
            transform.localScale = scale;
            yield return null;
        }
        m_routine_scaling = null;
    }

    public void OnPointerDown(PointerEventData eventData)
    {
        if (is_dinamyc_active_on_point_down)
            SimpleScale();
    }
}
