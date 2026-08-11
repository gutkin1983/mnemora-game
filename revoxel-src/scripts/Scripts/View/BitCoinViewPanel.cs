using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using Model;
using Zenject;
using TMPro;
using UniRx;

public class BitCoinViewPanel : MonoBehaviour
{
    // Start is called before the first frame update
    [SerializeField] TMP_Text m_text_mesh;
    [SerializeField] ParticleSystem m_fx_counter;
    public bool is_temporary_bitcoin = false;
    private SaveManager m_save_manager;
    private readonly CompositeDisposable _disposables = new CompositeDisposable();
    private ModelData m_model_data;

    [Inject]
    public void Initialize (SaveManager save_manager, ModelData model)
    {
        m_save_manager = save_manager;
        m_model_data = model;
    }
    private void Awake()
    {
       
    }
    void  Start()
    {
        Init();
    }
    internal void Init()
    {
        if(!is_temporary_bitcoin)
        {
            IItem currency = m_model_data.GetItem<BitCoinCurrency>();
            currency.ReactiveValue.Subscribe(delegate (double x)
            {
                if (!this)
                    return;
                if (gameObject == null || !this.enabled)
                    return;
                if (gameObject.activeSelf && this.isActiveAndEnabled)
                {
                    AnimatedCounter(x);
                    if (m_fx_counter != null && m_fx_counter.gameObject.activeSelf)
                    {
                        m_fx_counter.gameObject.SetActive(true);
                        m_fx_counter.Clear();
                        m_fx_counter.Play();
                    }
                }
            }).AddTo(_disposables);
        }
    }

    private void AnimatedCounter(double value)
    {
        if(this.isActiveAndEnabled)
        StartCoroutine(CounterValue(value));
    }

    public void AnimatedCounterTemporaryBitCoins(int value)
    {
        StartCoroutine(CounterValue(value));
        if (m_fx_counter != null && m_fx_counter.gameObject.activeSelf)
        {
            m_fx_counter.gameObject.SetActive(true);
            m_fx_counter.Clear();
            m_fx_counter.Play();
        }
    }

    private float current_value = 0;
    IEnumerator CounterValue(double value)
    {
        float timer = 0;
        float fraction = 0;
        while (fraction < 1)
        {
            fraction = Mathf.Clamp01(timer / 0.5f);
            timer += Time.deltaTime;
            float end_value = Mathf.Lerp(current_value, (float)value, fraction);
            m_text_mesh.text = $"{(int)end_value}";
            yield return null;
        }
        current_value = (float)value;
    }

}
