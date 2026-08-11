using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

[CreateAssetMenu(fileName = "ResourceMatrixOfLuck", menuName = "Scriptable Object/ new ResourceMatrixOfLuck")]
public class ResourceSkillsMatrixOfLuck : ScriptableObject
{
    public List<SlotMatrixOfLuck> m_pull_slots;
}

[Serializable]
public class SlotMatrixOfLuck
{
    public enum TypeCurrencySize
    {
        small_coins,
        medium_coins,
        big_coins
    }

    public bool is_lock;
    public GlobalEnum.TypeItemMatrixOfLuck m_type_slot;
    public int count_value;
    public TypeCurrencySize m_size_currency;
    public GlobalEnum.ActiveAbilities m_skill;
    public GameObject m_prefab_template;
}

