using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using System.Linq;
using Zenject;
using Model;
using System;
using I2.Loc;
using TMPro;

public class WheelOfSuccess : MonoBehaviour
{
    public bool is_debug = false;
    [SerializeField] private Canvas canvas;
    [Header("Matrix of Luck")]
    [SerializeField] internal ResourceActiveAbilities m_active_abilitites_resource_configs;
    [SerializeField] GameObject m_my_view;
    [SerializeField] GameObject m_grid_matrix_slots;
    [SerializeField] GameObject m_prefab_slot_skill;
    [SerializeField] GameObject m_prefab_slot_bit_coin;
    [SerializeField] ResourceSkillsMatrixOfLuck m_pull_slots;
    [Header("Wheel of Luck")]
    [SerializeField] Button m_button_start_for_ad;
    [SerializeField] GameObject m_button_start_cooldown;
    [SerializeField] Button m_button_back;
    [SerializeField] private LocalizationParamsManager spins_localization_params;
    [SerializeField] private TextMeshProUGUI time_until_reset_text;
    private List<ViewSlotMatrixOfLuck> m_current_slots_in_roll = new List<ViewSlotMatrixOfLuck>();
    public int count_slots_summary = 6;
    private ModelData m_model_data;
    private SaveManager m_save_loader;
    private AdsManager m_ads_manager;
    private Coroutine timer_coroutine;

    [Inject]
    private void Initialize(ModelData model, SaveManager save_loader, AdsManager ads_manager)
    {
        m_model_data = model;
        m_save_loader = save_loader;
        m_ads_manager = ads_manager;
    }
    
    public void InitializeWheelOfSuccessModule(Camera worldCamera)
    {
        canvas.worldCamera = worldCamera;

        m_button_start_for_ad.onClick.AddListener(()=> m_ads_manager.ShowAdWithRewardCallback(RewardWheel, "reward_video"));
        m_button_back.onClick.AddListener(Finish_WheelScreen);
    }

    ////////////////////////////////////////////// ------------------- WHEEL OF LUCK  ------------------- \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\

    #region FortuneWheel
    [SerializeField] private int m_fullCircles = 5;
    [SerializeField] private float m_maxLerpRotationTime = 3f;
    [SerializeField] private Transform m_pointer = null;
    [SerializeField] private float m_pointerMoveTime = 0.15f;
    [SerializeField] private float m_pointerMoveAngle = -10f;
    [SerializeField] private GameObject Circle;
    public float mult_1 = 6f;
    public float mult_2 =15f;
    public float mult_3 = 10f;

    private Dictionary<float, ViewSlotMatrixOfLuck> m_dict_slots_in_roll = new Dictionary<float, ViewSlotMatrixOfLuck>();
    private bool _isStarted;
    private float _finalAngle;
    private float _startAngle = 0;
    private float _currentLerpRotationTime;
    private int m_CurrentSpinsCount;

    private int m_currentConfigIndex;
    private ViewSlotMatrixOfLuck m_winner_slot;

    private void Update()
    {
        TurnWheel();
    }
    
    private IEnumerator TimerCoroutine()
    {
        do
        {
            if (canvas.gameObject.activeSelf && m_model_data.DataGame.m_wheel_of_success_data.spins_left == 0 &&
                m_model_data.DataGame.m_wheel_of_success_data.last_reset_time != DateTime.MinValue)
            {
                var time_until_reset = m_model_data.DataGame.m_wheel_of_success_data.last_reset_time +
                    TimeSpan.FromDays(1) - DateTime.Now;

                time_until_reset_text.text = $"{(int) time_until_reset.TotalHours}:{time_until_reset.Minutes}";

                if (DateTime.Now - m_model_data.DataGame.m_wheel_of_success_data.last_reset_time >=
                    TimeSpan.FromDays(1))
                {
                    ResetDataIfNeeded();
                    UpdateSpinsCount();
                }
            }
            yield return new WaitForSeconds(1);
        } while (true);
    }
    
    internal void OpenExitMatrixOfLuck(bool value)
    {
        canvas.gameObject.SetActive(value);
    }

    internal void ConfigureWheel()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.roulette_add);
        Circle.transform.localEulerAngles = Vector3.zero;
        m_current_slots_in_roll.ForEach(x => Destroy(x.gameObject));
        m_current_slots_in_roll.Clear();
        m_dict_slots_in_roll.Clear();
        _startAngle = 0;
        _currentLerpRotationTime = 0;
        m_dict_slots_in_roll.Clear();
        ResourceSkillsMatrixOfLuck current_pull_slots;
        
        current_pull_slots = m_pull_slots;
        
        var sectorAngle = 360.0f / 6;

        OpenExitMatrixOfLuck(true);

        List<SlotMatrixOfLuck> m_current_list_slots = new List<SlotMatrixOfLuck>();
        current_pull_slots.m_pull_slots.ForEach(x =>
        {
            if (x.is_lock)
                m_current_list_slots.Add(x);
        });
        List<SlotMatrixOfLuck> m_list_for_random_slots = new List<SlotMatrixOfLuck>();
        current_pull_slots.m_pull_slots.ForEach(x =>
        {
            if (!x.is_lock)
                m_list_for_random_slots.Add(x);
        });
        int count_in_pull = m_current_list_slots.Count;
        int count_random_slots = m_list_for_random_slots.Count;
        for (int i = 0; i < count_slots_summary - count_in_pull && i < count_random_slots; i++)
        {
            SlotMatrixOfLuck slot_random = m_list_for_random_slots[UnityEngine.Random.Range(0, m_list_for_random_slots.Count)];
            m_current_list_slots.Add(slot_random);
            m_list_for_random_slots.Remove(slot_random);
        }
        // MIXER
        System.Random RND = new System.Random();
        for (int i = 0; i < m_current_list_slots.Count; i++)
        {
            SlotMatrixOfLuck tmp = m_current_list_slots[0];
            m_current_list_slots.RemoveAt(0);
            m_current_list_slots.Insert(RND.Next(m_current_list_slots.Count), tmp);
        }

        for (int k = 0; k < m_current_list_slots.Count && k < count_slots_summary; k++)
        {
            if (m_current_list_slots[k].m_type_slot == GlobalEnum.TypeItemMatrixOfLuck.bitcoin)
            {
                GameObject gameobj_instance = Instantiate(m_current_list_slots[k].m_prefab_template, Circle.transform );
                RectTransform rectTransform = gameobj_instance.GetComponent<RectTransform>();
                rectTransform.anchoredPosition = Vector2.zero;
                rectTransform.localRotation = Quaternion.Euler(0, 0, -1 * sectorAngle * (k + 0.5f));
                ViewSlotMatrixOfLuck slot_instance = gameobj_instance.GetComponent<ViewSlotMatrixOfLuck>();
                slot_instance.count_reward = m_current_list_slots[k].count_value;
                m_current_slots_in_roll.Add(slot_instance);
                m_dict_slots_in_roll.Add(sectorAngle * (k + 0.5f), slot_instance);
                string value_text = $"x{m_current_list_slots[k].count_value}";
                slot_instance.SetView(null, value_text, GlobalEnum.TypeItemMatrixOfLuck.bitcoin);
            }
            else if (m_current_list_slots[k].m_type_slot == GlobalEnum.TypeItemMatrixOfLuck.skill)
            {
                GameObject gameobj_instance = Instantiate(m_prefab_slot_skill, Circle.transform);
                RectTransform rectTransform = gameobj_instance.GetComponent<RectTransform>();
                rectTransform.anchoredPosition = Vector2.zero;
                rectTransform.localRotation = Quaternion.Euler(0, 0, -1 * sectorAngle * (k + 0.5f));
                ViewSlotMatrixOfLuck slot_instance = gameobj_instance.GetComponent<ViewSlotMatrixOfLuck>();
                slot_instance.m_ability = m_current_list_slots[k].m_skill;
                m_current_slots_in_roll.Add(slot_instance);
                m_dict_slots_in_roll.Add(sectorAngle * (k + 0.5f), slot_instance);
                ActiveAbylityConf conf = m_active_abilitites_resource_configs.m_list_active_abilities.FirstOrDefault(x => x.m_abylity == m_current_list_slots[k].m_skill);
                if (conf != null)
                {
                    slot_instance.SetView(conf.m_sprite_icon, "", GlobalEnum.TypeItemMatrixOfLuck.skill);
                }
            }
            else if(m_current_list_slots[k].m_type_slot == GlobalEnum.TypeItemMatrixOfLuck.hard_currency)
            {
                GameObject gameobj_instance = Instantiate(m_current_list_slots[k].m_prefab_template, Circle.transform);
                RectTransform rectTransform = gameobj_instance.GetComponent<RectTransform>();
                rectTransform.anchoredPosition = Vector2.zero;
                rectTransform.localRotation = Quaternion.Euler(0, 0, -1 * sectorAngle * (k + 0.5f));
                ViewSlotMatrixOfLuck slot_instance = gameobj_instance.GetComponent<ViewSlotMatrixOfLuck>();
                slot_instance.count_reward = m_current_list_slots[k].count_value;
                m_current_slots_in_roll.Add(slot_instance);
                m_dict_slots_in_roll.Add(sectorAngle * (k + 0.5f), slot_instance);
                string value_text = $"x{m_current_list_slots[k].count_value}";
                slot_instance.SetView(null, value_text, GlobalEnum.TypeItemMatrixOfLuck.hard_currency);
            }
        }
        //m_current_slots_in_roll.ForEach(x => x.EnableFrame(false));
        int random_value = UnityEngine.Random.Range(0, m_current_slots_in_roll.Count);
        ViewSlotMatrixOfLuck slot_winner = m_current_slots_in_roll[random_value];
        m_winner_slot = m_dict_slots_in_roll.FirstOrDefault(x => x.Value == slot_winner).Value;

        float randomFinalAngle = m_dict_slots_in_roll.FirstOrDefault(x => x.Value == slot_winner).Key;
        _finalAngle = (m_fullCircles * 360 + randomFinalAngle);

        ResetDataIfNeeded();
        UpdateSpinsCount();
        m_button_back.gameObject.SetActive(true);
        
        timer_coroutine = StartCoroutine(TimerCoroutine());
    }

    private void ResetDataIfNeeded()
    {
        if (DateTime.Now - m_model_data.DataGame.m_wheel_of_success_data.last_reset_time >= TimeSpan.FromDays(1))
        {
            var reset_time = (DateTime.Now.Hour < 10 ? DateTime.Today - TimeSpan.FromDays(1) : DateTime.Today) + TimeSpan.FromHours(10);
            m_model_data.DataGame.m_wheel_of_success_data.last_reset_time = reset_time;
            m_model_data.DataGame.m_wheel_of_success_data.spins_left = 5;
            m_save_loader.SaveData();
        }
    }

    private void UpdateSpinsCount()
    {
        if (m_model_data.DataGame.m_wheel_of_success_data.spins_left > 0)
        {
            spins_localization_params.gameObject.SetActive(true);
            m_button_start_for_ad.gameObject.SetActive(true);
            m_button_start_cooldown.gameObject.SetActive(false);
            spins_localization_params.SetParameterValue("VALUE1", m_model_data.DataGame.m_wheel_of_success_data.spins_left.ToString());
            spins_localization_params.SetParameterValue("VALUE2", 5.ToString());
        }
        else
        {
            spins_localization_params.gameObject.SetActive(false);
            m_button_start_for_ad.gameObject.SetActive(false);
            m_button_start_cooldown.gameObject.SetActive(true);
        }
        
        if (canvas.gameObject.activeSelf && m_model_data.DataGame.m_wheel_of_success_data.spins_left == 0 &&
            m_model_data.DataGame.m_wheel_of_success_data.last_reset_time != DateTime.MinValue)
        {
            var time_until_reset = m_model_data.DataGame.m_wheel_of_success_data.last_reset_time +
                TimeSpan.FromDays(1) - DateTime.Now;

            time_until_reset_text.text = $"{(int) time_until_reset.TotalHours}:{time_until_reset.Minutes}";
        }
    }

    internal void TurnWheel()
    {
        if (!_isStarted)
            return;
        // increment timer once per frame
        
        _currentLerpRotationTime += Time.deltaTime;
        if (_currentLerpRotationTime > m_maxLerpRotationTime
            || Mathf.Approximately(Circle.transform.eulerAngles.z, _finalAngle))
        {
            _currentLerpRotationTime = m_maxLerpRotationTime;
            _isStarted = false;
            _startAngle = _finalAngle % 360;
            StartCoroutine(GiveAward());
            AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.roulette_stop);
        }

        // Calculate current position using linear interpolation
        float t = _currentLerpRotationTime / m_maxLerpRotationTime;

        // This formulae allows to speed up at start and speed down at the end of rotation.
        // Try to change this values to customize the speed
        t = t * t * t * (t * (mult_1 * t - mult_2) + mult_3);
        float angle = Mathf.Lerp(_startAngle, _finalAngle, t);
        Circle.transform.localEulerAngles = new Vector3(0, 0, angle);

        if (_isStarted)
        {
            float halfTime = m_pointerMoveTime * 0.5f;
            float currentTime = _currentLerpRotationTime % m_pointerMoveTime;
            float pointerCoeff = 0f;
            if (currentTime < halfTime)
            {
                pointerCoeff = currentTime / halfTime;
            }
            else
            {
                pointerCoeff = 1 - (currentTime - halfTime) / halfTime;
            }

            m_pointer.localRotation = Quaternion.Lerp(Quaternion.identity, Quaternion.Euler(0, 0, m_pointerMoveAngle), pointerCoeff);
        }
        else
        {
            m_pointer.localRotation = Quaternion.identity;
        }
    }

    private IEnumerator GiveAward()
    {
        if (m_winner_slot.m_type_reward == GlobalEnum.TypeItemMatrixOfLuck.bitcoin)
        {
            m_model_data.GetItem<BitCoinCurrency>().Value += m_winner_slot.count_reward;
            m_save_loader.SaveData();
        }
        else if(m_winner_slot.m_type_reward == GlobalEnum.TypeItemMatrixOfLuck.skill)
        {
            //ActiveAbylityConf conf = m_active_abilitites_resource_configs.m_list_active_abilities.FirstOrDefault(x => x.m_abylity == m_winner_slot.m_ability);
            //m_calculator_balance.SetListActiveAbilities(conf);
        }
        else if (m_winner_slot.m_type_reward == GlobalEnum.TypeItemMatrixOfLuck.hard_currency)
        {
            m_model_data.GetItem<HardCurrency>().Value += m_winner_slot.count_reward;
            m_save_loader.SaveData();
        }
        m_winner_slot.EnableFrame(true);
        float timer = 0;
        float fraction = 0;
        Color col = m_winner_slot.m_my_main_image.color;
        while (fraction < 1)
        {
            timer += Time.deltaTime;
            fraction = Mathf.Clamp01(timer / 2f);
            if (col.a == 0)
                col.a = 1;
            else if (col.a == 1)
                col.a = 0;
            m_winner_slot.m_my_main_image.color = col;
            yield return new WaitForSeconds(0.2f);
            timer += 0.2f;
            yield return null;
        }

        m_current_slots_in_roll.ForEach(x => Destroy(x.gameObject));
        m_current_slots_in_roll.Clear();
        
        if (!is_debug)
        {
            m_model_data.DataGame.m_wheel_of_success_data.spins_left -= 1;
            m_save_loader.SaveData();
            ConfigureWheel();
        }
        yield return null;
    }

    private void StartWheeling()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.wheel_of_luck_spin);
        m_button_start_for_ad.gameObject.SetActive(false);
        m_button_start_cooldown.gameObject.SetActive(false);
        m_button_back.gameObject.SetActive(false);
        spins_localization_params.gameObject.SetActive(false);
        _isStarted = true;
    }

    public void Finish_WheelScreen()
    {
        OpenExitMatrixOfLuck(false);
        if (timer_coroutine != null)
        {
            StopCoroutine(timer_coroutine);
            timer_coroutine = null;
        }
    }
    private void RewardWheel(AdsManager.AdShowResult showResult)
    {
        switch (showResult)
        {
            case AdsManager.AdShowResult.Failed:
                Dictionary<string, object> parametres = new Dictionary<string, object>();
                parametres["placement"] = "wheel_of_success";
                parametres["status"] = "failed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "wheel_of_success");
                break;
            case AdsManager.AdShowResult.Skipped:
                Dictionary<string, object> parametres_1 = new Dictionary<string, object>();
                parametres_1["placement"] = "wheel_of_success";
                parametres_1["status"] = "canceled";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_1, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "wheel_of_success");
                break;
            case AdsManager.AdShowResult.Finished:
                Dictionary<string, object> parametres_2 = new Dictionary<string, object>();
                parametres_2["placement"] = "wheel_of_success";
                parametres_2["status"] = "viewed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_2, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.RewardReceived, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "wheel_of_success");
                StartWheeling();
                break;
        }
    }

    #endregion
}
