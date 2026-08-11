using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using TMPro;

public class ItemSlotScrolls : ItemSlot
{
    [SerializeField] internal GlobalEnum.IDsScrollsEquipment m_id_scrolls_item;
    [SerializeField] internal Sprite itemSprite;
    [SerializeField] internal Sprite frameSprite;
    [SerializeField] internal GlobalEnum.ScrollType m_scroll_type;
    internal InvetoryBag m_my_bag_controller;
    [SerializeField] internal Button ButtonObject;
    [SerializeField] internal GameObject itemScroll;
    [SerializeField] internal int m_int_scrollcount;

    private void Awake()
    {
        ButtonObject = this.GetComponentInChildren<Button>();
    }
   private void Start()
   {
        GetComponent<InventoryScrollView>().ViewScroll();
   }
    internal void CopyDataEqip(ItemSlotScrolls item)
    {
        m_id_scrolls_item = item.m_id_scrolls_item;
        m_scroll_type = item.m_scroll_type;
        itemSprite = item.itemSprite;
        frameSprite = item.frameSprite;
        m_my_id_string = item.m_my_id_string;
        m_int_scrollcount=item.m_int_scrollcount == 0 ? 1 : item.m_int_scrollcount;
    }
    internal void UpdateText()
    {
        foreach (TMP_Text _text in gameObject.GetComponentsInChildren<TMP_Text>())
        {
            _text.text = $"{"x"}{m_int_scrollcount.ToString()}";
        }
    }
    internal void TransferScrollData()
    {
        m_int_scrollcount++;
        UpdateText();
    }
}