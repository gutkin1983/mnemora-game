using System;
using System.Collections.Generic;
using UnityEngine;

namespace GameCore.Scripts.Configs.Chapters
{
    [CreateAssetMenu(fileName = "ChapterConfig", menuName = "Scriptable Object/ new ChapterConfig")]
    public class ChapterConfig : ScriptableObject
    {
        public List<ChapterLevelConfig> m_chapter_levels;
    }

    [Serializable]
    public class ChapterLevelConfigRaw
    {
        public int lvl;
        public string chank_id;
        public string npc;
        public int npc_min;
        public int npc_max;
        public string matrix_of_luck;
        public string battle_master;
        public float melee_hp_bonus;
        public float melee_dmg_bonus;
        public float range_hp_bonus;
        public float range_dmg_bonus;
        public float boss_hp_bonus;
    }

    [Serializable]
    public class ChapterLevelConfig
    {
        public int lvl;
        public List<Chank_Obstucles_n_Resps> chanks = new List<Chank_Obstucles_n_Resps>();
        public List<GlobalEnum.IDs_NPC> npcs = new List<GlobalEnum.IDs_NPC>();
        public int npc_min;
        public int npc_max;
        public bool matrix_of_luck;
        public bool battle_master;
        public ChapterLevelNpcPowerConfig npc_power = new ChapterLevelNpcPowerConfig();
    }

    [Serializable]
    public class ChapterLevelNpcPowerConfig
    {
        public float melee_hp_bonus;
        public float melee_dmg_bonus;
        public float range_hp_bonus;
        public float range_dmg_bonus;
        public float boss_hp_bonus;
    }

}