using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using System.Linq;
using Zenject;
using Model;
using System;
using I2.Loc;

public class MatrixOfLuck : MonoBehaviour
{
    public bool is_debug = false;
    [Header("Matrix of Luck")]
    [SerializeField] internal ResourceActiveAbilities m_active_abilitites_resource_configs;
    [SerializeField] GameObject m_my_view;
    [SerializeField] GameObject m_grid_matrix_slots;
    [SerializeField] GameObject m_prefab_slot_skill;
    [SerializeField] GameObject m_prefab_slot_bit_coin;
    [SerializeField] ResourceSkillsMatrixOfLuck m_pull_slots;
    [SerializeField] ResourceSkillsMatrixOfLuck m_pull_slots_for_ad;
    [Header("Wheel of Luck")]
    [SerializeField] Button m_button_start;
    [SerializeField] Button m_button_start_for_ad;
    [SerializeField] Button m_button_back;
    [SerializeField] Localize m_description_locilize;
    [SerializeField] string m_term_description_free;
    [SerializeField] string m_term_description_ad;
    private List<ViewSlotMatrixOfLuck> m_current_slots_in_roll = new List<ViewSlotMatrixOfLuck>();
    public int count_slots_summary = 6;
    private ModelData m_model_data;
    private SaveManager m_save_loader;
    private CharactersBalanceCalculations m_calculator_balance;
    private GameMechanicController m_mechanic_controller;
    private Action m_on_finish = null;
    private int current_count_wheels_per_open = 0;
    private AdsManager m_ads_manager;

    [Inject]
    private void Initialize(ModelData model, SaveManager save_loader, CharactersBalanceCalculations calculator_balance,
        GameMechanicController mech_ctr,AdsManager ads_manager)
    {
        m_model_data = model;
        m_save_loader = save_loader;
        m_calculator_balance = calculator_balance;
        m_mechanic_controller = mech_ctr;
        m_ads_manager = ads_manager;
    }
    private void Start()
    {
        if(is_debug)
        {
            m_button_start.onClick.RemoveAllListeners();
            m_button_start.onClick.AddListener(() => DebugWheeling());
        }
    }

    ///////////////////////////////////////////////////---------- MATRIX OF LUCK -------------\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\
    #region MatrixPfLuck
    internal void UpdateSlots(Action on_finish)
    {
        OpenExitMatrixOfLuck(true);
        m_button_start.gameObject.SetActive(true);
        List<SlotMatrixOfLuck> m_current_list_slots = new List<SlotMatrixOfLuck>();
        m_pull_slots.m_pull_slots.ForEach(x =>
        {
            if (x.is_lock)
                m_current_list_slots.Add(x);
        });
        List<SlotMatrixOfLuck> m_list_for_random_slots = new List<SlotMatrixOfLuck>();
        m_pull_slots.m_pull_slots.ForEach(x =>
        {
            if (!x.is_lock)
                m_list_for_random_slots.Add(x);
        });
        int count_in_pull = m_current_list_slots.Count;
        int count_random_slots = m_list_for_random_slots.Count;
        for (int i = 0; i < count_slots_summary - count_in_pull && i< count_random_slots; i++)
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

        for(int k=0; k< m_current_list_slots.Count; k++)
        {
            
            if(m_current_list_slots[k].m_type_slot== GlobalEnum.TypeItemMatrixOfLuck.bitcoin)
            {
                GameObject gameobj_instance = Instantiate(m_prefab_slot_bit_coin, m_grid_matrix_slots.transform);
                ViewSlotMatrixOfLuck slot_instance = gameobj_instance.GetComponent<ViewSlotMatrixOfLuck>();
                slot_instance.count_reward = m_current_list_slots[k].count_value;
                m_current_slots_in_roll.Add(slot_instance);
                string value_text = $"x{m_current_list_slots[k].count_value}";
                slot_instance.SetView(null, value_text, GlobalEnum.TypeItemMatrixOfLuck.bitcoin);
            }
            else
            {
                GameObject gameobj_instance = Instantiate(m_prefab_slot_skill, m_grid_matrix_slots.transform);
                ViewSlotMatrixOfLuck slot_instance = gameobj_instance.GetComponent<ViewSlotMatrixOfLuck>();
                slot_instance.m_ability = m_current_list_slots[k].m_skill;
                m_current_slots_in_roll.Add(slot_instance);
                ActiveAbylityConf conf = m_active_abilitites_resource_configs.m_list_active_abilities.FirstOrDefault(x => x.m_abylity == m_current_list_slots[k].m_skill);
                if(conf!=null)
                {
                    slot_instance.SetView(conf.m_sprite_icon,"", GlobalEnum.TypeItemMatrixOfLuck.skill);
                }
            }   
        }
        m_current_slots_in_roll.ForEach(x => x.EnableFrame(false));
        m_current_slots_in_roll[4].EnableFrame(true);
        current_slot_on_target = m_current_slots_in_roll[4];
        m_button_start.onClick.RemoveAllListeners();
        m_button_start.onClick.AddListener(() => StartCoroutine(StartLogic(on_finish)));
    }

    ViewSlotMatrixOfLuck current_slot_on_target = null;
    private IEnumerator StartLogic(Action on_finish)
    {
        m_button_start.gameObject.SetActive(false);
        List<ViewSlotMatrixOfLuck> m_slots_in_roll = new List<ViewSlotMatrixOfLuck>();
        for (int i = 0; i < 30; i++)
        {
            m_slots_in_roll.Clear();
            m_current_slots_in_roll.ForEach(x =>
            {
                if (x != current_slot_on_target)
                    m_slots_in_roll.Add(x);
            });

            ViewSlotMatrixOfLuck random_slot = m_slots_in_roll[UnityEngine.Random.Range(0, m_slots_in_roll.Count)];
            random_slot.EnableFrame(true);
            current_slot_on_target?.EnableFrame(false);
            current_slot_on_target = random_slot;
            if(i<25)
            yield return new WaitForSeconds(0.1f);
            else if (i >= 25)
                yield return new WaitForSeconds(0.4f);

        }
        if (current_slot_on_target.m_type_reward == GlobalEnum.TypeItemMatrixOfLuck.bitcoin)
        {
            m_mechanic_controller.SetTemporaryBitCoins = m_model_data.DataGame.m_cleansable_data_player.m_temporary_bit_coin_reward + current_slot_on_target.count_reward;
        }
        else
        {
            ActiveAbylityConf conf = m_active_abilitites_resource_configs.m_list_active_abilities.FirstOrDefault(x => x.m_abylity == current_slot_on_target.m_ability);
            m_calculator_balance.SetListActiveAbilities(conf);

        }
        float timer = 0;
        float fraction = 0;
        Color col = current_slot_on_target.m_my_main_image.color;
        while (fraction<1)
        {
            timer += Time.deltaTime;
            fraction = Mathf.Clamp01(timer/2f);
            if (col.a ==0)
            col.a = 1;
            else if(col.a == 1)
                col.a = 0;
            current_slot_on_target.m_my_main_image.color = col;
            yield return new WaitForSeconds(0.2f);
            timer += 0.2f;
            yield return null;
        }

        on_finish?.Invoke();
        m_current_slots_in_roll.ForEach(x=> Destroy(x.gameObject));
        m_current_slots_in_roll.Clear();
        OpenExitMatrixOfLuck(false);
        yield return null;
    }

    internal void OpenExitMatrixOfLuck(bool value)
    {
        m_my_view.SetActive(value);
    }
    #endregion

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

    internal void ConfigureWheel(Action on_finish, bool is_for_ad = false)
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.roulette_add);
        Circle.transform.localEulerAngles = Vector3.zero;
        m_current_slots_in_roll.ForEach(x => Destroy(x.gameObject));
        m_current_slots_in_roll.Clear();
        m_dict_slots_in_roll.Clear();
        _startAngle = 0;
        _currentLerpRotationTime = 0;
        m_dict_slots_in_roll.Clear();
        current_count_wheels_per_open += 1;
        ResourceSkillsMatrixOfLuck current_pull_slots;
        if (is_for_ad)
        {
            SwitchWheelToAd(true);
            current_pull_slots = m_pull_slots_for_ad;
        }
        else
        {
            SwitchWheelToAd(false);
            current_pull_slots = m_pull_slots;
        }
        ConfigureSizePacksOfCurrency(current_pull_slots);
        m_on_finish = on_finish;
        var sectorAngle = 360.0f / 6;

        OpenExitMatrixOfLuck(true);
        m_button_start.gameObject.SetActive(true);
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
        if (!is_debug)
        {
            m_button_start.onClick.RemoveAllListeners();
            m_button_start.onClick.AddListener(() => StartWheeling());
        }
        int random_value = UnityEngine.Random.Range(0, m_current_slots_in_roll.Count);
        ViewSlotMatrixOfLuck slot_winner = m_current_slots_in_roll[random_value];
        m_winner_slot = m_dict_slots_in_roll.FirstOrDefault(x => x.Value == slot_winner).Value;

        float randomFinalAngle = m_dict_slots_in_roll.FirstOrDefault(x => x.Value == slot_winner).Key;
        _finalAngle = (m_fullCircles * 360 + randomFinalAngle);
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
            m_mechanic_controller.SetTemporaryBitCoins = m_model_data.DataGame.m_cleansable_data_player.m_temporary_bit_coin_reward + m_winner_slot.count_reward;
        }
        else if(m_winner_slot.m_type_reward == GlobalEnum.TypeItemMatrixOfLuck.skill)
        {
            ActiveAbylityConf conf = m_active_abilitites_resource_configs.m_list_active_abilities.FirstOrDefault(x => x.m_abylity == m_winner_slot.m_ability);
            m_calculator_balance.SetListActiveAbilities(conf);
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
            Check_WheelForAd();
        yield return null;
    }

    private void StartWheeling()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.wheel_of_luck_spin);
        m_button_start.gameObject.SetActive(false);
        m_button_start_for_ad.gameObject.SetActive(false);
        m_button_back.gameObject.SetActive(false);
        _isStarted = true;
    }

    private void Check_WheelForAd()
    {
        FortuneWheelData wheel_data = m_model_data.DataGame.m_fortune_wheel_data;

        if (DateTime.UtcNow.Day!= wheel_data.date_time_first_ad_wheel.Day && DateTime.UtcNow.Hour >=24)
        {
            wheel_data.count_try_ad_wheel_in_current_day = 0;
            m_save_loader.SaveData();
        }

        int current_count_offer = wheel_data.count_try_ad_wheel_in_current_day;
        if (current_count_offer < 4 && current_count_wheels_per_open < 2)
        {
            if(current_count_offer == 0)
            {
                wheel_data.date_time_first_ad_wheel = DateTime.UtcNow;
            }
            m_save_loader.SaveData();
            current_count_wheels_per_open += 1;
            WheelForAd();
        }
        else
        {
            Finish_WheelScreen();
        }
    }

    private void WheelForAd()
    {
        m_current_slots_in_roll.ForEach(x => Destroy(x.gameObject));
        m_current_slots_in_roll.Clear();
        m_dict_slots_in_roll.Clear();
        ConfigureWheel(m_on_finish,true);
        _startAngle = 0;
        _currentLerpRotationTime = 0;
        SwitchWheelToAd(true);
        m_button_start_for_ad.onClick.RemoveAllListeners();
        m_button_start_for_ad.onClick.AddListener(()=> m_ads_manager.ShowAdWithRewardCallback(RewardWheel, "reward_video"));
        m_button_back.onClick.RemoveAllListeners();
        m_button_back.onClick.AddListener(Finish_WheelScreen);
    }

    private void SwitchWheelToAd(bool value)
    {
        m_button_back.gameObject.SetActive(value);
        m_button_start_for_ad.gameObject.SetActive(value);
        m_button_start.gameObject.SetActive(!value);
        if(value)
        m_description_locilize.SetTerm(m_term_description_ad);
        else m_description_locilize.SetTerm(m_term_description_free);
    }

    private void Finish_WheelScreen()
    {
        current_count_wheels_per_open = 0;
        OpenExitMatrixOfLuck(false);
        m_on_finish?.Invoke();
        SwitchWheelToAd(false);
    }

    private void DebugWheeling()
    {
        m_current_slots_in_roll.ForEach(x => Destroy(x.gameObject));
        m_current_slots_in_roll.Clear();
        m_dict_slots_in_roll.Clear();
        ConfigureWheel(null);
        _startAngle = 0;
        _currentLerpRotationTime = 0;
        StartWheeling();
    }

    private void RewardWheel(AdsManager.AdShowResult showResult)
    {
        switch (showResult)
        {
            case AdsManager.AdShowResult.Failed:
                Dictionary<string, object> parametres = new Dictionary<string, object>();
                parametres["placement"] = "wheel_of_luck";
                parametres["status"] = "failed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "wheel_of_luck");
                break;
            case AdsManager.AdShowResult.Skipped:
                Dictionary<string, object> parametres_1 = new Dictionary<string, object>();
                parametres_1["placement"] = "wheel_of_luck";
                parametres_1["status"] = "canceled";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_1, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "wheel_of_luck");
                break;
            case AdsManager.AdShowResult.Finished:
                Dictionary<string, object> parametres_2 = new Dictionary<string, object>();
                parametres_2["placement"] = "wheel_of_luck";
                parametres_2["status"] = "viewed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_2, AnalyticsType.All);
                FortuneWheelData wheel_data = m_model_data.DataGame.m_fortune_wheel_data;
                wheel_data.count_try_ad_wheel_in_current_day += 1;
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.RewardReceived, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "wheel_of_luck");
                m_save_loader.SaveData();
                StartWheeling();
                break;
        }
    }

    private void ConfigureSizePacksOfCurrency(ResourceSkillsMatrixOfLuck conf_slots_in_pull)
    {
        ModelCurrencyBalance model_currency = m_calculator_balance.GetModelCurrencyBalance();
        if (model_currency != null)
        {
            for (int i = 0; i < conf_slots_in_pull.m_pull_slots.Count; i++)
            {
                SlotMatrixOfLuck slot = conf_slots_in_pull.m_pull_slots[i];
                if (slot != null)
                {
                    if (slot.m_type_slot == GlobalEnum.TypeItemMatrixOfLuck.bitcoin)
                    {
                        switch (slot.m_size_currency)
                        {
                            case SlotMatrixOfLuck.TypeCurrencySize.small_coins:
                                slot.count_value = (int)model_currency.m_wheel_of_luck_small_count;
                                break;
                            case SlotMatrixOfLuck.TypeCurrencySize.medium_coins:
                                slot.count_value = (int)model_currency.m_wheel_of_luck_medium_count;
                                break;
                            case SlotMatrixOfLuck.TypeCurrencySize.big_coins:
                                slot.count_value = (int)model_currency.m_wheel_of_luck_large_count;
                                break;
                        }
                    }
                }
            }
        }
    }

    #endregion
}
