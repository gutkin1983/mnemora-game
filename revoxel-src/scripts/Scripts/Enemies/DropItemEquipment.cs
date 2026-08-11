using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class DropItemEquipment : DropItemFromEnemy
{
    public GlobalEnum.IDsItemsEquipment m_id_item;
    // Start is called before the first frame update
    public override string GetId()
    {
        return m_id_item.ToString();
    }
    private void Awake()
    {
        if (is_debug)
            StartCoroutine(IdleBounce());
    }
}
