using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using TMPro;
using UnityEditor;
using UnityEngine;
using UnityEngine.UI;

public class LoadingScreenController : MonoBehaviour
{
    public void Initialize()
    {
        m_percent.gameObject.SetActive(m_usePercents);
        gameObject.SetActive(true);
        m_progressBar.value = 0;
        m_percent.text = "0%";
        m_percentValue = 0.25f;
        m_oldValue = 0.25f;
        m_progress = 1f;
        
        m_stateUpdateCoroutine = StartCoroutine(StateUpdateCoroutine());
    }

    public void DeInitialize()
    {
        StopUpdateCoroutine();
        gameObject.SetActive(false);
    }

    public void ChangeProgress(float percent)
    {
        m_percentValue = m_oldValue;
        m_oldValue = percent;
        m_progress = percent;
    }

    public void EndProgress()
    {
        StopUpdateCoroutine();
        m_percent.text = "100%";
        m_progressBar.value = 1f;
    }

    private IEnumerator StateUpdateCoroutine()
    {
        while (true)
        {
            m_percentValue = Mathf.Lerp(m_percentValue, m_progress, Time.deltaTime * m_speed);
            m_percent.text = $"{(int) (m_percentValue * 100f)}%";
            m_progressBar.value = m_percentValue;
            yield return null;
        }
    }

    private void StopUpdateCoroutine()
    {
        if (m_stateUpdateCoroutine != null)
        {
            StopCoroutine(m_stateUpdateCoroutine);
            m_stateUpdateCoroutine = null;
        }
    }

    [SerializeField] private Slider m_progressBar = null;
    [SerializeField] private bool m_usePercents = false;
    [SerializeField] private TMP_Text m_percent = null;
    [SerializeField] private float m_speed = .5f;

    private Coroutine m_stateUpdateCoroutine = null;

    private float m_percentValue = 0f;
    private float m_oldValue = 0f;
    private float m_progress = 1f;
}