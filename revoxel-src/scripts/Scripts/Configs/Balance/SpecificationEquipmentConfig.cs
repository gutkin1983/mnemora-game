using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

[CreateAssetMenu(fileName = "SpecificationEquipmentConfig", menuName = "Scriptable Object/ new SpecificationEquipmentConfig")]
public class SpecificationEquipmentConfig : ScriptableObject
{
    public List<SpecificationItem> m_specifications_equipment;
}

[Serializable]
public class SpecificationItem
{
    public GlobalEnum.IDsItemsEquipment equipment_item;
    public GlobalEnum.SpecificationEquipment common_specification_type;
    public float common_specification_value;
    public GlobalEnum.SpecificationEquipment great_specification_type;
    public float great_specification_value;
    public GlobalEnum.SpecificationEquipment rare_specification_type;
    public float rare_specification_value;
    public GlobalEnum.SpecificationEquipment epic_specification_type;
    public float epic_specification_value;
    public GlobalEnum.SpecificationEquipment global_specification_1;
    public int global_specification_level_1;
    public float global_specification_value_1;
    public GlobalEnum.SpecificationEquipment global_specification_2;
    public int global_specification_level_2;
    public float global_specification_value_2;
}
