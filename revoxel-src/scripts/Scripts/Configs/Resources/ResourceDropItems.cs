using System.Collections;
using System.Collections.Generic;
using UnityEngine;

[CreateAssetMenu(fileName = "ResourceDropItems", menuName = "Scriptable Object/ new ResourceDropItems")]
public class ResourceDropItems : ScriptableObject
{
    public List<DropItemFromEnemy> m_droping_items;
}
