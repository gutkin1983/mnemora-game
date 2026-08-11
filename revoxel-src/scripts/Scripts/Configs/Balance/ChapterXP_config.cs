using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

[CreateAssetMenu(fileName = "ChapterXP_config", menuName = "Scriptable Object / new ChapterXP_config")]
public class ChapterXP_config : ScriptableObject
{
    public List<ChapterXp> m_list_chapters;
    public int m_xp_gained;
    public int m_total_XP;
}

[Serializable]
public class ChapterXp
{
    public int m_chapter;
    public int m_xp_gained_based;
    public int m_per_stage;
}
