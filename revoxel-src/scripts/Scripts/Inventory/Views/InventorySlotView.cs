using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using System.Linq;
using TMPro;

public class InventorySlotView : MonoBehaviour
{
    [SerializeField] internal Image mainSpriteObject;
    [SerializeField] internal Image frameSpriteObject;
    [SerializeField] internal Image lockSpriteObject;
    [SerializeField] internal Button ButtonObject;
    [SerializeField] internal int m_levelItem;
    [SerializeField] internal GameObject m_EqippedMark;
    [SerializeField] internal GameObject m_Notification_icon;

    public void ConfigureView(ItemSlotAmmunition itemSlotAmmu)
    {
        mainSpriteObject.sprite = itemSlotAmmu.itemSprite;
        frameSpriteObject.sprite = itemSlotAmmu.frameSprite;
        AddItemLevel();
    }
    internal void AddItemLevel()
    {
        if (gameObject.GetComponent<ItemSlotAmmunition>() != null)
        {
            m_levelItem = gameObject.GetComponent<ItemSlotAmmunition>().m_level_item;
            foreach (TMP_Text _text in gameObject.GetComponentsInChildren<TMP_Text>())
            {
                _text.text = $"lv {m_levelItem.ToString()}";
                return;
            }
        }
    }
}