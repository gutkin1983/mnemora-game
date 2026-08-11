using System;
using System.Collections.Generic;
using UnityEngine;

namespace GameCore.Scripts.Configs.Balance
{
    public class SkillsBalanceValuesConfig : ScriptableObject
    {
        public List<SkillBalanceValues> m_list_skill_values;
    }

    [Serializable]
    public class SkillBalanceValues
    {
        public GlobalEnum.ActiveAbilities skill_name;
        public float value_1;
        public float value_2;
        public float value_3;
    }
}