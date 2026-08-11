using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using Model;
using Zenject;
using TMPro;
using UniRx;
using UnityEngine.UI;
using I2.Loc;

public class LevelReputationPanel : MonoBehaviour
{
    // Start is called before the first frame update
    [SerializeField] TMP_Text m_text_mesh;
    [SerializeField] LocalizationParamsManager m_param_text_level;
    [SerializeField] Slider m_pr_bar_level_reputation;
    [SerializeField] ParticleSystem m_fx_counter;
    public bool is_temporary_bitcoin = false;
    private SaveManager m_save_manager;
    private readonly CompositeDisposable _disposables = new CompositeDisposable();
    private ModelData m_model_data;
    private CharactersBalanceCalculations m_calculator;

    [Inject]
    public void Initialize(SaveManager save_manager, ModelData model, CharactersBalanceCalculations calculator)
    {
        m_save_manager = save_manager;
        m_model_data = model;
        m_calculator = calculator;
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
        if (!is_temporary_bitcoin)
        {
            IItem currency = m_model_data.GetItem<ReputationLevel>();
            int current_xp = m_model_data.DataGame.summary_xp_current;
            currency.ReactiveValue.Subscribe(delegate (double x)
            {
                if (!this)
                    return;
                if (gameObject == null || !this.enabled)
                    return;
                if (gameObject.activeSelf)
                {

                    AnimatedCounter(x, current_xp);
                }
            }).AddTo(_disposables);
        }
    }

    private void AnimatedCounter(double value, int value_2)
    {
        //m_text_mesh.text = $"{value}";
        m_param_text_level.SetParameterValue("VALUE", value.ToString());
        m_pr_bar_level_reputation.value = Mathf.Clamp01((float)value_2 / m_calculator.CalculateRequiredXP());
    }

    public void AnimatedCounterTemporaryBitCoins(int value)
    {
        m_text_mesh.text = $"{value}";
    }
}
