using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public abstract class PassiveAbyl
{
   internal GlobalEnum.PassiveAbilities m_ability_type;

    public string m_id_string;
    public bool is_this_skill_stack;
    internal PersonBase m_person;
    internal bool is_abylity_already_active = false;

    public abstract void StartLogic();

    public abstract string GetStringID();
}
