using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

[CreateAssetMenu(fileName = "DropScrollChancesConfig", menuName = "Scriptable Object/ new DDropScrollChancesConfig")]
public class DropScrollChancesConfig : ScriptableObject
{
    public List<DropChances> m_chances;

    [Serializable]
    public class DropChances
    {
        public GlobalEnum.IDsScrollsEquipment m_name;
        public int m_weight;
        internal GlobalEnum.TypeDropItem m_type_drop;
    }
}
