using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System.Linq;
using Zenject;
using UnityEngine.UI;
using System;
using I2.Loc;
using TMPro;

public class RouleteAbilitites : MonoBehaviour
{
    [SerializeField] internal ResourceActiveAbilities m_active_abilitites_resource_configs;
    [SerializeField] List<RouletSkillView> m_list_views_skills_roulet;
    [SerializeField] Button m_prefab_button_skill;
    [SerializeField] GameObject m_view_roulet;
    [SerializeField] Image m_bg_description;
    [SerializeField] Localize m_description_skill_locilize;
    private CharactersBalanceCalculations m_balance_calculator;
    private float offset_Y = 640;
    float time_to_stop = 1f;
    private List<ActiveAbylityConf> m_list_all_skills = new List<ActiveAbylityConf>();
    private List<Button> m_list_current_buttons_skills = new List<Button>();
    public event Action on_exit_roulet;
    internal float time_stop_multiplier = 1f;
    internal float speed_rolling = 0.1f;
    private GameMechanicController m_mechanic_controller;

    [Inject]
    private void Initialize(CharactersBalanceCalculations calculator, GameMechanicController m_mech_cntroller)
    {
        m_balance_calculator = calculator;
        m_mechanic_controller = m_mech_cntroller;
    }

    public bool Is_Roulet_Open
    {
        get => m_view_roulet.activeSelf;
        set
        {
            m_view_roulet.SetActive(value);
        }
    }

    IEnumerator Start()
    {
        yield return new WaitForSeconds(1f);
        //RollRoulet();
    }
    // Start is called before the first frame update

    public void RestartRoll()
    {
        StopAllCoroutines();
        m_list_current_buttons_skills.ForEach(x => Destroy(x.gameObject));
        m_list_current_buttons_skills.Clear();
        RollRoulet();
    }

    public void StartRouletLogic(Action on_start = null)
    {
        GlobalHelper.Instance.SetScaleDeltaTime = 0;
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.roulette_add);
        m_view_roulet.SetActive(true);
        GameMechanicController.CurrentDataLevel cur_level_data = m_mechanic_controller.GetDataLevel();
        Dictionary<string, object> parametres = new Dictionary<string, object>();
        parametres["character_level"] = cur_level_data.m_current_level_player;
        parametres["level"] = cur_level_data.m_current_level;
        parametres["chapter"] = cur_level_data.m_current_chapter;
        AnalyticManager.Instance.CustomEvent("skill_roulette_displayed", parametres, AnalyticsType.All);
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.roulette_spin);
        RollRoulet();
        on_start?.Invoke();
    }

    public void ExitRoulet(ActiveAbylityConf m_ability)
    {
        m_view_roulet.SetActive(false);
        StopAllCoroutines();
        m_list_current_buttons_skills.ForEach(x => Destroy(x.gameObject));
        m_list_current_buttons_skills.Clear();
        GlobalHelper.Instance.SetScaleDeltaTime = 1;
        on_exit_roulet?.Invoke();
        SetSkillDescription(m_ability);
    }

    internal void SetSkillDescription(ActiveAbylityConf m_ability)
    {
        StartCoroutine(SkillDescriptionVisualization(m_ability));
    }

    IEnumerator SkillDescriptionVisualization(ActiveAbylityConf m_ability)
    {
        m_bg_description.gameObject.SetActive(true);
        m_description_skill_locilize.SetTerm(m_ability.term_description_skill_localize);
        TextMeshProUGUI m_text_description = m_description_skill_locilize.GetComponent<TextMeshProUGUI>();
        Color color_text = m_text_description.color;
        Color color_bg = m_bg_description.color;
        float fraction = 0;
        float timer = 0;
        while(fraction<1)
        {
            timer += Time.deltaTime;
            fraction = Mathf.Clamp01(timer/1);
            color_text.a = Mathf.Lerp(0,1,fraction);
            m_text_description.color = color_text;
            color_bg.a = Mathf.Lerp(0, 1, fraction);
            m_bg_description.color = color_bg;
            yield return null;
        }
        yield return new WaitForSeconds(3f);
        fraction = 0;
        timer = 0;
        while (fraction < 1)
        {
            timer += Time.deltaTime;
            fraction = Mathf.Clamp01(timer / 1);
            color_text.a = Mathf.Lerp(1, 0, fraction);
            m_text_description.color = color_text;
            color_bg.a = Mathf.Lerp(1, 0, fraction);
            m_bg_description.color = color_bg;
            yield return null;
        }
        m_bg_description.gameObject.SetActive(false);
        yield return null;
    }

    internal void RollRoulet()
    {
        m_mechanic_controller.m_player.is_movement_stop = true;
        m_list_all_skills = new List<ActiveAbylityConf>();
        for(int i =0; i< m_active_abilitites_resource_configs.m_list_active_abilities.Count; i++)
        {
            if(m_active_abilitites_resource_configs.m_list_active_abilities[i].m_type_ability!= GlobalEnum.TypeActiveAbility.heal)
            {
                ActiveAbylity active_abyl = m_balance_calculator.m_model_player_data.m_list_active_abylities.FirstOrDefault(x =>
            x.m_type_ability == m_active_abilitites_resource_configs.m_list_active_abilities[i].m_abylity);
                if (active_abyl != null && active_abyl.is_this_skill_stack)
                {
                    m_list_all_skills.Add(m_active_abilitites_resource_configs.m_list_active_abilities[i]);
                }
                else if (active_abyl == null)
                {
                    m_list_all_skills.Add(m_active_abilitites_resource_configs.m_list_active_abilities[i]);
                }
            }
        }

        MixerListSkills();
        float timer_stop = time_to_stop;

        int start_count_items = m_list_all_skills.Count;
        int count_skills_per_column = start_count_items / 3;
        remainder = start_count_items - count_skills_per_column * 3;

        for (int i = 0; i < m_list_views_skills_roulet.Count; i++)
        {
            timer_stop = (i+1)*time_stop_multiplier;
            List<ActiveAbylityConf> divided_list = DivideListSkills(start_count_items, count_skills_per_column);
            for (int k = 0; k < divided_list.Count; k++)
            {
                Vector3 offset = new Vector3(0, k * 640, 0);
                Vector3 end_pos = new Vector3(0, -640, 0);
                Button skill_n = Instantiate(m_prefab_button_skill, m_list_views_skills_roulet[i].m_midle_position_skill);
                m_list_current_buttons_skills.Add(skill_n);
                skill_n.transform.localPosition = offset;
                SetViewSkill(skill_n, divided_list[k]);
                StartCoroutine(RollingSkill(skill_n, timer_stop, divided_list.Count, m_list_views_skills_roulet[i], divided_list[k]));
            }
        }
    }

    private void SetViewSkill(Button skill_n, ActiveAbylityConf m_ability)
    {
        skill_n.image.sprite = m_ability.m_sprite_icon;
        skill_n.onClick.RemoveAllListeners();
        skill_n.onClick.AddListener(()=>
        {
            m_mechanic_controller.m_player.is_movement_stop = false;
            AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.select_skill);
            m_balance_calculator.SetListActiveAbilities(m_ability);
            GameMechanicController.CurrentDataLevel cur_level_data = m_mechanic_controller.GetDataLevel();
            
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["skill"] = m_ability.m_abylity;
            parametres["character_level"] = cur_level_data.m_current_level_player;
            parametres["level"] = cur_level_data.m_current_level;
            parametres["chapter"] = cur_level_data.m_current_chapter;
            AnalyticManager.Instance.CustomEvent("skill_roulette", parametres, AnalyticsType.All);
            m_list_views_skills_roulet.ForEach(x => x.StartAnimationIdle());
            ExitRoulet(m_ability);
        });
    }

    private int remainder = 0;
    private List<ActiveAbylityConf> DivideListSkills(int start_count_items, int count_skills_per_column)
    {
        List<ActiveAbylityConf> list_skills = new List<ActiveAbylityConf>();
        for (int i = 0;  i < count_skills_per_column; i++)
        {
            list_skills.Add(m_list_all_skills[0]);
            m_list_all_skills.Remove(m_list_all_skills[0]);
            m_list_all_skills.TrimExcess();
        }
        if (remainder > 0)
        {
            list_skills.Add(m_list_all_skills[0]);
            m_list_all_skills.Remove(m_list_all_skills[0]);
            m_list_all_skills.TrimExcess();
            remainder -= 1;
        }
        return list_skills;
    }

    private void MixerListSkills()
    {
        System.Random RND = new System.Random();
        for (int i = 0; i < m_list_all_skills.Count; i++)
        {
            ActiveAbylityConf tmp = m_list_all_skills[0];
            m_list_all_skills.RemoveAt(0);
            m_list_all_skills.Insert(RND.Next(m_list_all_skills.Count), tmp);
        }
    }

    private void AddSkill(GlobalEnum.ActiveAbilities skill)
    {

    }

    private IEnumerator RollingSkill(Button skill_view, float my_timer_stop, int count_in_list, RouletSkillView my_frame, ActiveAbylityConf m_ability,
        Action on_finish = null)
    {
        float fraction_timer_stop = 0;
        float timer_stop = Time.realtimeSinceStartup;
        skill_view.enabled = false;
        while (fraction_timer_stop<1)
        {
            fraction_timer_stop = Mathf.Clamp01((Time.realtimeSinceStartup - timer_stop) / my_timer_stop);
            float fraction = 0;
            float timer = Time.realtimeSinceStartup;
            Vector3 start_pos = skill_view.transform.localPosition;
            Vector3 next_position = new Vector3(0, start_pos.y - offset_Y, 0);
            while (fraction < 1)
            {
                fraction = Mathf.Clamp01((Time.realtimeSinceStartup - timer) / speed_rolling);
                skill_view.transform.localPosition = Vector3.Lerp(start_pos, next_position, fraction);
                yield return null;
            }
            if(skill_view.transform.localPosition.y == 0)
            {
                my_frame.m_locilize_name_skill.SetTerm(m_ability.term_name_skill_localize);
                my_frame.m_locilize_description_skill.SetTerm(m_ability.term_description_skill_localize);
            }
            if (skill_view.transform.localPosition.y <= -offset_Y && fraction_timer_stop<1)
            {
                skill_view.transform.localPosition = new Vector3(0, (count_in_list - 1) * offset_Y, 0);
            }
            on_finish?.Invoke();
            yield return null;
        }
        GlobalHelper.Instance.SetScaleDeltaTime = 1;
        my_frame.StartAnimationAction();
        skill_view.enabled = true;
        if(skill_view.transform.localPosition.y <= 0.1f && skill_view.transform.localPosition.y >= -0.1f )
        {
            my_frame.m_frame_button.onClick.RemoveAllListeners();
            my_frame.m_frame_button.onClick = skill_view.onClick;
        }
        
        yield return null;
    }
}
