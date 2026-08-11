using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

[CreateAssetMenu(fileName = "Resource Weapons", menuName = "Scriptable Object/ new ResourceWeapons")]
public class ResourceWeapon : ScriptableObject
{
    public List<WeaponMultipliersConfig> m_list_weapon_multipliers_config;
}
