using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using Model;
using Zenject;
using TMPro;
using UniRx;
using UnityEngine.UI;
using I2.Loc;

public class TempLevelCharPanel : MonoBehaviour
{
    // Start is called before the first frame update
    [SerializeField] TMP_Text m_text_mesh;
    [SerializeField] LocalizationParamsManager m_param_text_level;
    [SerializeField] Image m_pr_bar_level_reputation;
    [SerializeField] ParticleSystem m_fx_counter;
    [SerializeField] Image m_image_max;
    [SerializeField] Color m_color_max_level_text;
    [SerializeField] Slider m_pr_bar_xp;
    private SaveManager m_save_manager;
    private readonly CompositeDisposable _disposables = new CompositeDisposable();
    private ModelData m_model_data;
    private CharactersBalanceCalculations m_calculator;
    private GameMechanicController m_mechanic_controller;
    private float old_value;
    private int old_value_level;
    private int count_in_pull = 0;
    private bool is_counter_active;

    [Inject]
    public void Initialize(SaveManager save_manager, ModelData model, CharactersBalanceCalculations calculator, GameMechanicController mech_controller)
    {
        m_save_manager = save_manager;
        m_model_data = model;
        m_calculator = calculator;
        m_mechanic_controller = mech_controller;
    }
    private void Awake()
    {
        old_value_level = m_model_data.GetItem<TemporaryLevelCharacter>().Value;
        Init();
    }
    void Start()
    {
       
    }
    private void OnEnable()
    {
        old_value_level = m_model_data.GetItem<TemporaryLevelCharacter>().Value;
        m_pr_bar_xp.value = Mathf.Clamp01((float)m_calculator.GetCurrentXP() / (float)m_calculator.CalculateRequiredTempXP(1));
        m_pr_bar_level_reputation.fillAmount = Mathf.Clamp01((float)m_calculator.GetCurrentXP() / (float)m_calculator.CalculateRequiredTempXP(1));
        old_value = m_pr_bar_level_reputation.fillAmount;
    }
    internal void Init()
    {
        IItem currency = m_model_data.GetItem<TemporaryLevelCharacter>();
        currency.ReactiveValue.Subscribe(delegate (double x)
        {
            if (!this)
                return;
            if(gameObject==null || !this.enabled)
                return;
            if(gameObject.activeSelf)
            AnimatedCounter(x);

        }).AddTo(_disposables);
    }

    public void SetLevelCounter(int value)
    {
        if(value == m_calculator.m_model_player_data.max_ingame_level)
        {
            m_text_mesh.text = $"MAX";
            m_text_mesh.color = m_color_max_level_text;
            //m_image_max.enabled = true;
        }
        else
        {
            if(value<10)
            {
                m_param_text_level.SetParameterValue("VALUE", $"{value}");
              //  m_text_mesh.text = $"{value}";
            }
            else m_param_text_level.SetParameterValue("VALUE", $"{value}");
            //m_image_max.enabled = false;
        }
        
    }

    private Coroutine m_visual_routine = null;
    public void AnimatedCounter(double new_value, bool is_idle_start = false)
    {
        if (gameObject != null && gameObject.activeSelf && this.enabled && this)
        {
            if (m_visual_routine == null)
                m_visual_routine = StartCoroutine(AnimatedVisual(new_value, is_idle_start));
            else
            {
                if (!is_idle_start)
                    count_in_pull += 1;
            }
        }
    }

    public bool Is_Level_Counter_Active
    {
        get => is_counter_active;
        set
        {
            is_counter_active = value;
        }
    }

    IEnumerator AnimatedVisual(double new_value, bool is_idle_start = false)
    {
        Is_Level_Counter_Active = true;
        yield return new WaitForEndOfFrame();
        float fraction = 0;
        float timer = 0;
        float time_filling = 0.2f;
        old_value = m_pr_bar_level_reputation.fillAmount;
        if (old_value_level < (int)new_value)
        {
//            Debug.Log($"NEW LEVEL START XP {m_model_data.DataGame.m_cleansable_data_player.m_temporary_xp_reward} NEED XP {m_calculator.CalculateRequiredTempXP(1)} OLD {old_value_level} NEW {(int)new_value} ");
            old_value_level = (int)new_value;
            float end_value = Mathf.Clamp01((float)m_calculator.GetCurrentXP() / (float)m_calculator.CalculateRequiredTempXP(1));
            m_model_data.DataGame.m_cleansable_data_player.m_temporary_xp_reward -= m_calculator.CalculateRequiredTempXP(1);
            if (m_model_data.DataGame.m_cleansable_data_player.m_temporary_xp_reward < 0)
                m_model_data.DataGame.m_cleansable_data_player.m_temporary_xp_reward = 0;
            m_save_manager.SaveData();
            while (fraction < 1)
            {
                timer += Time.deltaTime;
                fraction = Mathf.Clamp01(timer / time_filling);

                m_pr_bar_level_reputation.fillAmount = Mathf.Lerp(old_value, end_value, fraction);
                m_pr_bar_xp.value = Mathf.Lerp(old_value, end_value, fraction);
                yield return null;
            }
            AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.character_gameplay_level_up);
            SetLevelCounter((int)new_value);
            fraction = 0;
            timer = 0;
            old_value = 0;
            end_value = Mathf.Clamp01((float)m_calculator.GetCurrentXP() / (float)m_calculator.CalculateRequiredTempXP());
            if ((int)new_value < m_calculator.m_model_player_data.max_ingame_level)
            {
                while (fraction < 1)
                {
                    timer += Time.deltaTime;
                    fraction = Mathf.Clamp01(timer / time_filling);

                    m_pr_bar_level_reputation.fillAmount = Mathf.Lerp(old_value, end_value, fraction);
                    m_pr_bar_xp.value = Mathf.Lerp(old_value, end_value, fraction);
                    yield return null;
                }
            }
            else
            {
                m_model_data.DataGame.m_cleansable_data_player.m_temporary_xp_reward = 0;
                m_pr_bar_level_reputation.fillAmount = 0;
                m_pr_bar_xp.value = 0;
                m_save_manager.SaveData();
            }
            StartCoroutine(m_mechanic_controller.ChoseActiveAbilities());
        }
        else
        {
            if((int)new_value < m_calculator.m_model_player_data.max_ingame_level)
            {
                float end_value = Mathf.Clamp01((float)m_calculator.GetCurrentXP() / (float)m_calculator.CalculateRequiredTempXP());
                while (fraction < 1)
                {
                    timer += Time.deltaTime;
                    fraction = Mathf.Clamp01(timer / time_filling);

                    m_pr_bar_level_reputation.fillAmount = Mathf.Lerp(old_value, end_value, fraction);
                    m_pr_bar_xp.value = Mathf.Lerp(old_value, end_value, fraction);
                    yield return null;
                }

                SetLevelCounter((int)new_value);
                yield return null;
            }
            Is_Level_Counter_Active = false;
            //  Debug.Log($" IDLE START XP {m_model_data.DataGame.m_cleansable_data_player.m_temporary_xp_reward} NEED XP {m_calculator.CalculateRequiredTempXP(1)} OLD {old_value_level} NEW {(int)new_value} ");
        }

        if (!is_idle_start)
        {
            yield return new WaitForSeconds(0.1f);
            StartCoroutine(m_calculator.CalculateTempLevelChar());
        }
          
        if(count_in_pull>=1)
        {
            count_in_pull -=1;
            m_visual_routine = null;
            if (!is_idle_start)
                AnimatedCounter(new_value + 1);
            else
                AnimatedCounter(new_value);
        }
        else
        {
            m_visual_routine = null;
        }
        yield return null;

    }
}
