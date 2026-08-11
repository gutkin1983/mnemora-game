using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using Zenject;
using UnityEngine.UI;
using System.Linq;


public class PauseMenuView : MonoBehaviour
{
    [SerializeField] internal ResourceActiveAbilities m_active_abilitites_resource_configs;
    [SerializeField] GameObject m_view_pause_menu;
    [SerializeField] GameObject m_pop_up_return_to_main_menu;
    [SerializeField] GameObject m_grid_skills;
    [SerializeField] GameObject m_prefab_slot;
    private CharactersBalanceCalculations m_balance_calculator;
    private List<SlotSkillViewPauseMenu> m_list_current_skills_on_screen = new List<SlotSkillViewPauseMenu>();

    [Inject]
    private void Initialize(CharactersBalanceCalculations calculator, RouleteAbilitites roulet_cntroller)
    {
        m_balance_calculator = calculator;
    }

    internal void OpenPauseMenu()
    {
        for(int i=0; i < m_balance_calculator.m_model_player_data.m_list_active_abylities.Count; i++)
        {
            SlotSkillViewPauseMenu slot_view = m_list_current_skills_on_screen.FirstOrDefault(x =>
            x.m_id_ability == m_balance_calculator.m_model_player_data.m_list_active_abylities[i].m_type_ability);
            if (slot_view == null && m_balance_calculator.m_model_player_data.m_list_active_abylities[i].m_class_ability != GlobalEnum.TypeActiveAbility.heal)
            {
                GameObject gameobj_instance = Instantiate(m_prefab_slot, m_grid_skills.transform);
                SlotSkillViewPauseMenu slot_instance = gameobj_instance.GetComponent<SlotSkillViewPauseMenu>();
                m_list_current_skills_on_screen.Add(slot_instance);
                slot_instance.m_id_ability = m_balance_calculator.m_model_player_data.m_list_active_abylities[i].m_type_ability;
               ActiveAbylityConf conf = m_active_abilitites_resource_configs.m_list_active_abilities.FirstOrDefault(x => x.m_abylity == slot_instance.m_id_ability);
                if(conf!=null)
                    slot_instance.SetSlot(conf.m_sprite_icon);
            }
        }
        m_view_pause_menu.SetActive(true);
    }

    internal void CloseMenuPause()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_view_pause_menu.SetActive(false);
        m_pop_up_return_to_main_menu.SetActive(false);
    }

    public void OpenMenuReturnToMain()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_pop_up_return_to_main_menu.SetActive(true);
    }
}
