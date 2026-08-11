using I2.Loc;
using TMPro;
using Model;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using Zenject;
using System.Linq;

public class ForgingPopUp : MonoBehaviour
{
    [SerializeField] internal Image m_imageIconItem;
    [SerializeField] internal Image m_imageFrameItem;
    [SerializeField] internal Localize m_textItemName;
    [SerializeField] internal Localize m_textRare;

    [SerializeField] internal GameObject m_MaxLevel;
    [SerializeField] internal GameObject m_arrow1;
    [SerializeField] internal GameObject m_arrow2;

    [SerializeField] internal TextMeshProUGUI m_text_level_start;
    [SerializeField] internal TextMeshProUGUI m_text_level_final;
    [SerializeField] internal TextMeshProUGUI m_text_hp_start;
    [SerializeField] internal TextMeshProUGUI m_text_hp_final;
    [SerializeField] internal Localize m_stat_localize;
    [SerializeField] internal ForgeBag m_forgeBag;

    [SerializeField] internal GameObject m_skwoshObj;
    [SerializeField] internal GameObject m_skwoshObj1;
    
    private CharactersBalanceCalculations m_character_balance;
    private ModelArmor startModelArmor;
    private ModelWeapon startModelWeapon;

    [Inject]
    public void Initialize(CharactersBalanceCalculations charactersBalance)
    {
        m_character_balance = charactersBalance;
    }

    public void SetStartItem(ItemSlotAmmunition itemSlotAmmunition)
    {
        if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.body ^
            itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.head ^
            itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.legs)
        {
            startModelArmor = m_character_balance.GetModelArmor(itemSlotAmmunition);
        }
        else if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.weapon)
        {
            startModelWeapon = m_character_balance.GetModelWeapon(itemSlotAmmunition);
        }
    }

    public void PopUpsDataForgingFillig(ItemSlotAmmunition itemSlotAmmunition)
    {
        if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.body ||
            itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.head ||
            itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.legs)
        {
            ModelArmor modelArmorFinal = m_character_balance.GetModelArmor(m_forgeBag.itemSlotForged);
            if (startModelArmor != null)
            {
                m_text_hp_start.text = startModelArmor.hp_armor.ToString();
                m_textItemName.SetTerm(startModelArmor.term_name_armor);
                m_text_level_start.text = startModelArmor.max_level.ToString();
            }
            if (modelArmorFinal != null)
            {
                m_text_hp_final.text = modelArmorFinal.hp_armor.ToString();
                m_textRare.SetTerm(modelArmorFinal.term_rank);
                m_text_level_final.text = modelArmorFinal.max_level.ToString();
            }
            m_stat_localize.SetTerm("blacksmith_fuse_text_max_hp");
        }
        else if (itemSlotAmmunition.m_item_type_ammunition == GlobalEnum.ItemType.weapon)
        {
            ModelWeapon modelWeaponFinal = m_character_balance.GetModelWeapon(m_forgeBag.itemSlotForged);
            if (startModelWeapon != null)
            {
                m_text_hp_start.text = startModelWeapon.damage_weapon.ToString();
                m_textItemName.SetTerm(startModelWeapon.term_name_weapon);
                m_text_level_start.text = startModelWeapon.max_level.ToString();
            }
            if (modelWeaponFinal != null)
            {
                m_text_hp_final.text = modelWeaponFinal.damage_weapon.ToString();
                m_textRare.SetTerm(modelWeaponFinal.term_rank);
                m_text_level_final.text = modelWeaponFinal.max_level.ToString();
            }
            m_stat_localize.SetTerm("blacksmith_fuse_text_max_damage");
        }

        m_imageIconItem.sprite = itemSlotAmmunition.itemSprite;
        m_imageFrameItem.sprite = m_forgeBag.itemSlotForged.frameSprite;
        StartCoroutine(ExampleCoroutine());
    }

    IEnumerator ExampleCoroutine()
    {
        m_skwoshObj.SetActive(false);
        m_skwoshObj1.SetActive(false);
        yield return new WaitForSeconds(0.5f);
        m_skwoshObj.SetActive(true);
        yield return new WaitForSeconds(0.5f);
        m_skwoshObj1.SetActive(true);
    }
}