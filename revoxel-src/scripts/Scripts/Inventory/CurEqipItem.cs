using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using System;
using TMPro;

public class CurEqipItem : MonoBehaviour
{
    [SerializeField] internal ItemsPopUp m_ItemsPopUp;
    [SerializeField] internal Button buttonCurEquip;
    [SerializeField] internal Image defaultMainImage;
    [SerializeField] internal Image defaultFrameImage;
    [SerializeField] internal TMP_Text m_TMPLevelItem;
    [SerializeField] internal Sprite defaultMainSprite;
    [SerializeField] internal Sprite defaultFrameSprite;
    [SerializeField] internal Image eqippedImage;
    [SerializeField] internal GameObject equipFx; 



    [SerializeField] internal CurrentEqipment m_currentEqipment;
    [SerializeField] internal InvetoryBag m_invetoryBag;

    [SerializeField] internal string m_string_object;
    [SerializeField] internal Button m_button;

    [SerializeField] internal GlobalEnum.ItemType m_type_item;
    
    private Coroutine equip_effect_coroutine;

    private void Start()
    {
        buttonCurEquip.interactable = false;
    }
    public void ButtonSetOff()
    {
        buttonCurEquip.interactable = false;
    }
    public void EqipIntoSlot(ItemSlotAmmunition itemSlotAmmunition, Action on_deequip)
    {
        buttonCurEquip.interactable = true;
        LoadMyView(itemSlotAmmunition);
        buttonCurEquip.onClick.RemoveAllListeners();
        buttonCurEquip.onClick.AddListener(() => 
        {
            AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
            m_invetoryBag.m_inventory_controller.DeeqipPopUP(itemSlotAmmunition);
            m_invetoryBag.m_inventory_controller.m_UnEqipBtn.gameObject.SetActive(true);
            m_ItemsPopUp.m_selectButton.gameObject.SetActive(false);
            m_invetoryBag.m_inventory_controller.m_UnEqipBtn.onClick.RemoveAllListeners();
            m_invetoryBag.m_inventory_controller.m_UnEqipBtn.onClick.AddListener(() =>
            {
                  AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.unequip);
                  DeEqip(itemSlotAmmunition);
                  on_deequip?.Invoke();
                  m_invetoryBag.SortingItems();
                  m_invetoryBag.RemoveFromListEqipItemsList(itemSlotAmmunition);
                  m_invetoryBag.SaveCurrentBagItemsAmmunition();
                  m_invetoryBag.Save();
                  m_currentEqipment.OnItemDeequiped();

                m_invetoryBag.m_inventory_controller.ClosePopUP(m_invetoryBag.m_inventory_controller.popUpWeapon.gameObject);
                m_invetoryBag.m_inventory_controller.m_UnEqipBtn.gameObject.SetActive(false);
                m_ItemsPopUp.m_selectButton.gameObject.SetActive(true);
            });
        });

        if (equip_effect_coroutine != null) StopCoroutine(equip_effect_coroutine);
        equip_effect_coroutine = StartCoroutine(EquipFX());
    }
    private void LoadMyView(ItemSlotAmmunition itemSlotAmmunition)
    {
        defaultMainImage.sprite = itemSlotAmmunition.itemSprite;
        defaultFrameImage.sprite = m_invetoryBag.m_inventory_controller.GetEqipFrameSpriteRank(itemSlotAmmunition.m_rank);

        m_TMPLevelItem.gameObject.SetActive(true);
        eqippedImage.gameObject.SetActive(true);
        m_TMPLevelItem.text = $"lv {itemSlotAmmunition.m_level_item.ToString()}";

    }

    private IEnumerator EquipFX()
    {
        if (gameObject != null)
        {
            equipFx.SetActive(false);
            equipFx.SetActive(true);
        }
        yield return new WaitForSeconds(2f);
        if (gameObject != null) equipFx.SetActive(false);
        equip_effect_coroutine = null;
    }

    public void DeEqip(ItemSlotAmmunition itemSlotAmmunition)
    {
        m_currentEqipment.ReturnItemToBag(itemSlotAmmunition);
        buttonCurEquip.onClick.RemoveAllListeners();
        DefaultItem();
        CleanString();
    }
    public void DefaultItem()
    {
        defaultMainImage.sprite = defaultMainSprite;
        defaultFrameImage.sprite = defaultFrameSprite;

        m_TMPLevelItem.gameObject.SetActive(false);
        eqippedImage.gameObject.SetActive(false);



    }
    internal void CleanString()
    {
        this.gameObject.GetComponent<ItemSlotAmmunition>().m_my_id_string = "";
    }
}