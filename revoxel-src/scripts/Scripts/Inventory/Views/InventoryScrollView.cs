using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

public class InventoryScrollView : MonoBehaviour
{
    [SerializeField] internal Image scrollMainImage;
    [SerializeField] internal Image scrollFrameImage;
    internal int scrollsCount;



    internal void ViewScroll()
    {
            scrollMainImage.sprite = GetComponent<ItemSlotScrolls>().itemSprite;
            scrollFrameImage.sprite = GetComponent<ItemSlotScrolls>().frameSprite;

    } 
}
