using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

[CreateAssetMenu(fileName = "Resource Armors", menuName = "Scriptable Object/ new ResourceArmors")]
public class ResourceArmors : ScriptableObject
{
    public List<ArmorMultipliersConfig> m_list_armors;
}
