using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using I2.Loc;
using TMPro;

public class SpecificationCharacterView : MonoBehaviour
{
    [SerializeField] GameObject m_lock_spec;
    [SerializeField] TextMeshProUGUI m_text_spec;
    [SerializeField] TextMeshProUGUI m_text_level_spec;
    [SerializeField] Localize m_text_specification;
    [SerializeField] LocalizationParamsManager m_param_specification;
    [SerializeField] LocalizationParamsManager m_param_level_spec;
    [SerializeField] Color m_color_locked_spec;
    [SerializeField] Color m_color_Unlocked_spec;
    // Start is called before the first frame update

    public void SetView(string term_spec, string param_spec, string param_level, bool is_lock = true)
    {
        m_text_specification.SetTerm(term_spec);
        m_param_specification.SetParameterValue("VALUE", param_spec);
        m_param_level_spec.SetParameterValue("VALUE", param_level);
        m_lock_spec.SetActive(is_lock);
        if(is_lock)
        {
            m_text_spec.color = m_color_locked_spec;
            m_text_level_spec.color = m_color_locked_spec;
        }
        else
        {
            m_text_spec.color = m_color_Unlocked_spec;
            m_text_level_spec.color = m_color_Unlocked_spec;
        }
    }
}
