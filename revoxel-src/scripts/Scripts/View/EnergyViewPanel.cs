using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using TMPro;
using UniRx;
using Zenject;
using Model;
using UnityEngine.UI;

public class EnergyViewPanel : MonoBehaviour
{
    // Start is called before the first frame update
    [SerializeField] TMP_Text m_text_mesh;
    [SerializeField] ParticleSystem m_fx_counter;
    [SerializeField] Slider m_slider_pr_bar_energy;
    public int m_max_energy_value = 30;
    private SaveManager m_save_manager;
    private readonly CompositeDisposable _disposables = new CompositeDisposable();
    private ModelData m_model_data;

    [Inject]
    public void Initialize(SaveManager save_manager, ModelData model)
    {
        m_save_manager = save_manager;
        m_model_data = model;
    }
    private void Awake()
    {

    }
    void Start()
    {
        Init();
    }
    internal void Init()
    {
            IItem currency = m_model_data.GetItem<EnergyCurrency>();
            currency.ReactiveValue.Subscribe(delegate (double x)
            {
                if (!this)
                    return;
                if (gameObject == null || !this.enabled)
                    return;
                if (gameObject.activeSelf)
                {
                    AnimatedCounter(x);
                }
            }).AddTo(_disposables);
    }

    private void AnimatedCounter(double value)
    {
        m_text_mesh.text = $"{value}/{m_max_energy_value}";
        float value_bar = Mathf.Clamp01((float)value / (float)m_max_energy_value);
        m_slider_pr_bar_energy.value = value_bar;
        if (m_fx_counter != null && m_fx_counter.gameObject.activeSelf)
        {
            m_fx_counter.gameObject.SetActive(true);
            m_fx_counter.Clear();
            m_fx_counter.Play();
        }
    }
}
