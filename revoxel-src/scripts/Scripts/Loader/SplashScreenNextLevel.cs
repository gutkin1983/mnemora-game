using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

public class SplashScreenNextLevel : MonoBehaviour
{

    public bool IsShow => m_showScreensCoroutine != null;

    public void Initialize(Action reset_old_data)
    {
        gameObject.SetActive(true);
        reset_old_data?.Invoke();
        m_showScreensCoroutine = StartCoroutine(ShowScreensCoroutine());
    }

    public void DeInitialize()
    {
        if (IsShow)
        {
            StopCoroutine(m_showScreensCoroutine);
            m_showScreensCoroutine = null;
        }
        gameObject.SetActive(false);
    }

    private IEnumerator ShowScreensCoroutine()
    {
        m_animator.speed = 1f / m_screenTime;
        m_animator.SetTrigger("show");
        yield return null;

        while (!m_animator.GetCurrentAnimatorStateInfo(0).IsName("default"))
        {
            yield return null;
        }
        
        m_showScreensCoroutine = null;
    }

    [SerializeField] private float m_screenTime = 2.5f;
    [SerializeField] private Animator m_animator = null;

    private Coroutine m_showScreensCoroutine = null;
}
