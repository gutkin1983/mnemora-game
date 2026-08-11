using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;


[CreateAssetMenu(fileName = "ResourceActiveAbilities", menuName = "Scriptable Object/ new ResourceActiveAbilities")]
public class ResourceActiveAbilities : ScriptableObject
{
    public List<ActiveAbylityConf> m_list_active_abilities;   
}

[Serializable]
public class ActiveAbylityConf
{
    public GlobalEnum.TypeActiveAbility m_type_ability;
    public GlobalEnum.ActiveAbilities m_abylity;
    public string term_name_skill_localize;
    public string term_description_skill_localize;
    public Sprite m_sprite_icon;
    public bool is_this_skill_stack;
    public GameObject m_fx_this_ability;
    public LineRenderer m_line_render_1;
}