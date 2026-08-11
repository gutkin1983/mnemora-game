using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

[CreateAssetMenu(fileName = "PassiveAbylitiesCharacterConfig", menuName = "Scriptable Object/ new PassiveAbylitiesCharacterConfig")]
public class PassiveAbylitiesCharacterConfig : ScriptableObject
{
    public List<CharactersAbilities> m_list_characters;
}

[Serializable]
public class CharactersAbilities
{
    public GlobalEnum.TypeCharacter m_character;
    public List<AbylityCharacterConfig> m_list_abylities;
}

[Serializable]
public class AbylityCharacterConfig
{
    public GlobalEnum.PassiveAbilities m_abylity_type;
    public int m_level_open;
    public float m_value;
}