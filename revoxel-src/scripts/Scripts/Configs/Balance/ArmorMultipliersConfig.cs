using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

[CreateAssetMenu(fileName = "_multipliers", menuName = "Scriptable Object/ new ArmorMultipliersConfig")]
public class ArmorMultipliersConfig : ScriptableObject
{
    public GlobalEnum.IDsItemsEquipment m_armor_id;
    public string term_name_armor;
    public string term_description_armor;
}
