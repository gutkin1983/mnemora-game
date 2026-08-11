using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using TMPro;

public class LootSlotView : MonoBehaviour
{
    [SerializeField] TextMeshProUGUI m_text_count;
    [SerializeField] Image m_image_slot;
    [SerializeField] Image m_image_bg_text;
    internal GlobalEnum.IDsScrollsEquipment m_scroll_id = GlobalEnum.IDsScrollsEquipment.empty;
    internal GlobalEnum.IDsItemsEquipment m_item_ammunition_id = GlobalEnum.IDsItemsEquipment.empty;
    internal int _count_items = 0;
    internal void SetSlot(string value)
    {
        m_text_count.text = $"{value}";
    }

    internal void SetSlotInventoryAmmunition(Sprite sprite)
    {
        m_image_slot.sprite = sprite;
        m_text_count.text = "x1";
    }

    internal void SetSlotInventoryScrolls(Sprite sprite)
    {
        m_image_slot.sprite = sprite;
        if (_count_items != 0)
        {
            m_image_bg_text.gameObject.SetActive(true);
            m_text_count.text = $"x{_count_items}";
        }
        else m_image_bg_text.gameObject.SetActive(false);
    }
    internal void UpdateSlotInventoryScrolls()
    {
        if (_count_items != 0)
        {
            m_image_bg_text.gameObject.SetActive(true);
            m_text_count.text = $"x{_count_items}";
        }
        else m_image_bg_text.gameObject.SetActive(false);
    }
}
