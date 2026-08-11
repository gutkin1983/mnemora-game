using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class DropItemScroll : DropItemFromEnemy
{
    public GlobalEnum.IDsScrollsEquipment m_id_scroll;

    public override string GetId()
    {
        return m_id_scroll.ToString();
    }
}
