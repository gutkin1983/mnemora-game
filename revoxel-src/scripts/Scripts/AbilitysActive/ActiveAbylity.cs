using System.Collections;
using System.Collections.Generic;
using GameCore.Scripts.Configs.Balance;
using UnityEngine;
using Newtonsoft.Json;

public abstract class ActiveAbylity
{
    public GlobalEnum.ActiveAbilities m_type_ability;
    public GlobalEnum.TypeActiveAbility m_class_ability;

    public string m_id_string;
    public bool is_this_skill_stack;
    internal PersonBase m_person;
    [JsonIgnore]
    public ResourceActiveAbilities resource_active_abilities;
    [JsonIgnore]
    internal bool is_abylity_already_active=false;
    [JsonIgnore]
    internal GameObject m_fx_this_ability;
    [JsonIgnore]
    internal LineRenderer m_line_render_1;
    public abstract void StartLogic(SkillsBalanceValuesConfig skillsBalance);

    public abstract string GetStringID();
}
