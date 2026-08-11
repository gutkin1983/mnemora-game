using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

[CreateAssetMenu(fileName = "SpecificationsLocalize", menuName = "Scriptable Object/ new SpecificationsLocalize")]
public class SpecificationsLocalize : ScriptableObject
{
     public List<SpecificationLocalizeTerm> m_list_specifications_terms;
}
[Serializable]
public class SpecificationLocalizeTerm
{
    public GlobalEnum.SpecificationEquipment m_specification_id;
    public string m_term_specification;
}
