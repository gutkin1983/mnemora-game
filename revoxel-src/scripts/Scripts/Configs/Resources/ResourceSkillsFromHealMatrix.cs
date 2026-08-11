using System.Collections;
using System.Collections.Generic;
using UnityEngine;

[CreateAssetMenu(fileName = "PullSkillsHealMatrix", menuName = "Scriptable Object/ new PullSkillsHealMatrix")]
public class ResourceSkillsFromHealMatrix : ScriptableObject
{
    public List<GlobalEnum.ActiveAbilities> m_pull_abilities_heal_matrix;
}
