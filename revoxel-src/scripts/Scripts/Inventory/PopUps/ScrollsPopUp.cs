using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using TMPro;
using Model;
using UnityEngine.UI;
using Zenject;
using I2.Loc;
using System.Linq;

public class ScrollsPopUp : MonoBehaviour
{
    [SerializeField] internal Localize m_textScrollName;
    [SerializeField] internal Localize m_textScrollCount;
    [SerializeField] internal Localize m_textScrollDescription;
    [SerializeField] internal Image m_scrollImage;
    [SerializeField] internal int m_scrollCount;
    [SerializeField] internal ConfigScrollData m_scrolls_data_config;

    private SaveManager m_save_manager;
    private ModelData m_model_data;
    private CharactersBalanceCalculations m_character_balance;

    [Inject]
    public void Initialize(SaveManager save_manager, ModelData model, CharactersBalanceCalculations charactersBalance)
    {
        m_save_manager = save_manager;
        m_model_data = model;
        m_character_balance = charactersBalance;
    }
    public void InitializePopupScrolls(ItemSlotScrolls itemScrollsAmmunition)
    {
        m_textScrollCount.GetComponent<LocalizationParamsManager>().SetParameterValue("VALUE", m_scrollCount.ToString());
        m_scrollImage.sprite = itemScrollsAmmunition.itemSprite;
           AddScrollDescription(itemScrollsAmmunition.m_scroll_type);
    }
       public void AddScrollDescription(GlobalEnum.ScrollType scrollType)
       {
           var v = m_scrolls_data_config.m_listScrollsData.FirstOrDefault(x => x.m_scrollType == scrollType);
        m_textScrollDescription.SetTerm(v.m_scroll_Description);
        m_textScrollName.SetTerm(v.m_scroll_Name);
    }
}