using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using Zenject;
using UnityEngine.UI;
using System.Linq;
using System;
using I2.Loc;
using Model;

public enum type_matrix
{
    heal_matrix,
    battle_master,
    random_skill
}

public class HealMatrix : MonoBehaviour
{
    [SerializeField] internal type_matrix m_type_matrix;
    [SerializeField] internal ResourceActiveAbilities m_active_abilitites_resource_configs;
    [SerializeField] ResourceSkillsFromHealMatrix m_pull_abilities_for_matrix_of_heal;
    [SerializeField] GameObject m_view_matrix_of_heal;
    [SerializeField] private Button m_btn_skill_1;
    [SerializeField] private Button m_btn_skill_2;
    [SerializeField] private Button m_watch_ad_button;
    [SerializeField] private GameObject m_watch_ad_button_ad_text;
    [SerializeField] private Localize m_loc_name_skill_1;
    [SerializeField] private Localize m_loc_name_skill_2;
    private CharactersBalanceCalculations m_balance_calculator;
    private RouleteAbilitites m_roulet_controller;
    private GameMechanicController m_mechanic_controller;
    private AdsManager m_ads_manager;
    private ModelData m_model;
    Action m_on_finish = null;
    [Inject]
    private void Initialize(CharactersBalanceCalculations calculator, RouleteAbilitites roulet_cntroller,
        GameMechanicController mech_controller, AdsManager ads_manager, ModelData model)
    {
        m_balance_calculator = calculator;
        m_roulet_controller = roulet_cntroller;
        m_mechanic_controller = mech_controller;
        m_ads_manager = ads_manager;
        m_model = model;
    }

    internal void StartLogic(Action on_finish)
    {
        m_on_finish = on_finish;
        List<ActiveAbylityConf> m_list_abilities_in_roll = new List<ActiveAbylityConf>();
        for(int i =0; i< m_active_abilitites_resource_configs.m_list_active_abilities.Count; i++)
        {
            if (m_pull_abilities_for_matrix_of_heal.m_pull_abilities_heal_matrix.Contains(m_active_abilitites_resource_configs.m_list_active_abilities[i].m_abylity))
            {
                ActiveAbylity active_abyl = m_balance_calculator.m_model_player_data.m_list_active_abylities.FirstOrDefault(x =>
           x.m_type_ability == m_active_abilitites_resource_configs.m_list_active_abilities[i].m_abylity);
                if (active_abyl != null && active_abyl.is_this_skill_stack)
                {
                    m_list_abilities_in_roll.Add(m_active_abilitites_resource_configs.m_list_active_abilities[i]);
                }
                else if (active_abyl == null)
                {
                    m_list_abilities_in_roll.Add(m_active_abilitites_resource_configs.m_list_active_abilities[i]);
                }
            }
        }
        ActiveAbylityConf random_left_skill = m_list_abilities_in_roll[UnityEngine.Random.Range(0, m_list_abilities_in_roll.Count)];
        ActiveAbylityConf right_heal_skill = null;
        if (m_type_matrix == type_matrix.heal_matrix)
        right_heal_skill = m_active_abilitites_resource_configs.m_list_active_abilities.FirstOrDefault(x => x.m_abylity == GlobalEnum.ActiveAbilities.skill_heal);
        if (random_left_skill != null)
        {
            m_loc_name_skill_1.SetTerm(random_left_skill.term_name_skill_localize);
            SetViewSkill(m_btn_skill_1, random_left_skill, on_finish);
        }
        if(right_heal_skill!=null)
        {
            m_loc_name_skill_2.SetTerm(right_heal_skill.term_name_skill_localize);
            SetViewSkill(m_btn_skill_2, right_heal_skill, on_finish);
        }

        if (m_type_matrix == type_matrix.battle_master || m_type_matrix == type_matrix.random_skill)
        {
            m_watch_ad_button_ad_text.SetActive(!m_model.DataGame.m_battle_pass_data.purchased);
        }
        OpenExitHealMatrix(true);
    }

    private void SetViewSkill(Button skill_n, ActiveAbylityConf m_ability, Action on_finish)
    {
        if(m_type_matrix == type_matrix.heal_matrix)
        {
            skill_n.image.sprite = m_ability.m_sprite_icon;
            skill_n.onClick.RemoveAllListeners();
            skill_n.onClick.AddListener(() =>
            {
                GameMechanicController.CurrentDataLevel cur_level_data = m_mechanic_controller.GetDataLevel();
                Dictionary<string, object> parametres = new Dictionary<string, object>();
                parametres["skill"] = m_ability.m_abylity;
                parametres["chapter"] = cur_level_data.m_current_chapter;
                parametres["level"] = cur_level_data.m_current_level;
                AnalyticManager.Instance.CustomEvent("heal_assistant", parametres, AnalyticsType.All);

                m_balance_calculator.SetListActiveAbilities(m_ability);
                OpenExitHealMatrix(false);
                on_finish?.Invoke();
                m_roulet_controller.SetSkillDescription(m_ability);
            });
        }
        else if(m_type_matrix == type_matrix.battle_master)
        {
            skill_n.image.sprite = m_ability.m_sprite_icon;
            m_watch_ad_button.onClick.RemoveAllListeners();
            m_ability_for_ad = m_ability;
            if (!m_model.DataGame.m_battle_pass_data.purchased)
            {
                m_watch_ad_button.onClick.AddListener(() => m_ads_manager.ShowAdWithRewardCallback(RewardSkillBattlemaster, "reward_video"));
            }
            else
            {
                m_watch_ad_button.onClick.AddListener(() => RewardSkillAD());
            }
        }
        else if(m_type_matrix == type_matrix.random_skill)
        {
            skill_n.image.sprite = m_ability.m_sprite_icon;
            m_watch_ad_button.onClick.RemoveAllListeners();
            m_ability_for_ad = m_ability;
            if (!m_model.DataGame.m_battle_pass_data.purchased)
            {
                m_watch_ad_button.onClick.AddListener(() => m_ads_manager.ShowAdWithRewardCallback(RewardSkillRandom, "reward_video"));
            }
            else
            {
                m_watch_ad_button.onClick.AddListener(() => RewardSkillAD());
            }
        }
    }

    internal void OpenExitHealMatrix(bool value)
    {
        m_view_matrix_of_heal.SetActive(value);
    }

    private void RewardSkillBattlemaster(AdsManager.AdShowResult showResult)
    {
        switch (showResult)
        {
            case AdsManager.AdShowResult.Failed:
                Dictionary<string, object> parametres = new Dictionary<string, object>();
                parametres["placement"] = "battle_master";
                parametres["status"] = "failed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "battle_master");
                break;
            case AdsManager.AdShowResult.Skipped:
                Dictionary<string, object> parametres_1 = new Dictionary<string, object>();
                parametres_1["placement"] = "battle_master";
                parametres_1["status"] = "canceled";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_1, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "battle_master");
                break;
            case AdsManager.AdShowResult.Finished:
                Dictionary<string, object> parametres_2 = new Dictionary<string, object>();
                parametres_2["placement"] = "battle_master";
                parametres_2["status"] = "viewed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_2, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.RewardReceived, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "battle_master");
                RewardSkillAD();
                break;
        }
    }
    
    private void RewardSkillRandom(AdsManager.AdShowResult showResult)
    {
        switch (showResult)
        {
            case AdsManager.AdShowResult.Failed:
                Dictionary<string, object> parametres = new Dictionary<string, object>();
                parametres["placement"] = "random_ads_skill";
                parametres["status"] = "failed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "random_ads_skill");
                break;
            case AdsManager.AdShowResult.Skipped:
                Dictionary<string, object> parametres_1 = new Dictionary<string, object>();
                parametres_1["placement"] = "random_ads_skill";
                parametres_1["status"] = "canceled";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_1, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "random_ads_skill");
                break;
            case AdsManager.AdShowResult.Finished:
                Dictionary<string, object> parametres_2 = new Dictionary<string, object>();
                parametres_2["placement"] = "random_ads_skill";
                parametres_2["status"] = "viewed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_2, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.RewardReceived, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "random_ads_skill");
                RewardSkillAD();
                break;
        }
    }

    private ActiveAbylityConf m_ability_for_ad;
    private void RewardSkillAD()
    {
        m_balance_calculator.SetListActiveAbilities(m_ability_for_ad);
        OpenExitHealMatrix(false);
        m_on_finish?.Invoke();
        m_on_finish = null;
        m_roulet_controller.SetSkillDescription(m_ability_for_ad);
    }

    public void OnButtonBack()
    {
        OpenExitHealMatrix(false);
        m_on_finish?.Invoke();
        m_on_finish = null;
    }
    

}
