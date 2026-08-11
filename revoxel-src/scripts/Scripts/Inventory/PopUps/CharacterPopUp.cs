using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using TMPro;
using Model;
using UnityEngine.UI;
using Zenject;

public class CharacterPopUp : MonoBehaviour
{
    [SerializeField] internal TextMeshProUGUI m_textPlayerName;
    [SerializeField] internal TextMeshProUGUI m_textLevel;
    [SerializeField] internal TextMeshProUGUI m_textAtack;
    [SerializeField] internal TextMeshProUGUI m_textAtackAdd;
    [SerializeField] internal TextMeshProUGUI m_textHealth;
    [SerializeField] internal TextMeshProUGUI m_textHealthAdd;
    [SerializeField] internal TextMeshProUGUI m_textAtackPlus;
    [SerializeField] internal TextMeshProUGUI m_textHealthPlus;
    [SerializeField] internal TextMeshProUGUI m_textAtackSpeed;
    [SerializeField] internal TextMeshProUGUI m_textRuningSpeed;
    [SerializeField] internal TextMeshProUGUI m_textBlueprintWeapon;
    [SerializeField] internal Button m_TextPlayerName;

    private SaveManager m_save_manager;
    private ModelData m_model_data;
    private CharactersBalanceCalculations m_character_balance;

    [Inject]
    public void Initialize(SaveManager save_manager, ModelData model,CharactersBalanceCalculations charactersBalance)
    {
        m_save_manager = save_manager;
        m_model_data = model;
        m_character_balance = charactersBalance;
    }
    private void Start()
    {
        m_textPlayerName.text = m_character_balance.m_model_player_data.m_character_id.ToString();
        m_textLevel.text = m_character_balance.m_model_player_data.damage_summary.ToString();
        m_textAtack.text = GlobalEnum.IDsItemsEquipment.char_main_body_jacket.ToString();
        m_textAtackAdd.text = GlobalEnum.IDsItemsEquipment.char_main_body_jacket.ToString();
        m_textHealth.text = m_character_balance.m_model_player_data.health_summary.ToString();
        m_textAtackPlus.text = GlobalEnum.IDsItemsEquipment.char_main_body_jacket.ToString();
        //m_textHealthPlus.text = m_model_data.GetItem<CharactersBalanceCalculations>();
        //m_textHealthPlus.text = m_m
        var i = m_model_data.GetItem<BitCoinCurrency>();
        var x = m_character_balance.m_model_player_data.m_character_id;
       // i.ToString();
    }

    public void Init()
    {
        ModelDataCharacter modelDataCharacter = m_character_balance.m_model_player_data;
    }
 }