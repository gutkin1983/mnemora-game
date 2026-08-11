using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class MainPanelsCanvas : MonoBehaviour
{
    [SerializeField] internal GameObject m_all_view;
    [SerializeField] internal GameObject m_buttons_down_area;
    [SerializeField] GameObject m_text_inventory_label;
    [SerializeField] GameObject m_text_street_label;
    [SerializeField] GameObject m_text_shop_label;
    [SerializeField] GameObject m_gradient_black;

    internal void SetEnableAllView(bool value)
    {
        m_all_view.SetActive(value);
    }

    internal void SetEnableDownArea(bool value)
    {
        m_buttons_down_area.SetActive(value);
    }

    internal void SetEnableTextsButtonsDownArea(bool value)
    {
       // m_text_inventory_label.SetActive(value);
       // m_text_street_label.SetActive(value);
       // m_text_shop_label.SetActive(value);
        m_gradient_black.SetActive(!value);
    }

}
