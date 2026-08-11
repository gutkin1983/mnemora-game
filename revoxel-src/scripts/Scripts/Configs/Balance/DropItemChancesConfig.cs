using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;


[CreateAssetMenu(fileName = "DropItemChancesConfig", menuName = "Scriptable Object/ new DropItemChancesConfig")]
public class DropItemChancesConfig : ScriptableObject
{
    public List<DropChances> m_chances;

    [Serializable]
    public class DropChances
    {
        public GlobalEnum.IDsItemsEquipment m_name;
        public int m_weight;
        internal GlobalEnum.TypeDropItem m_type_drop;
    }
}
