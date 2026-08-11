using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;
using GameCore.Scripts.Configs.Chapters;

[CreateAssetMenu(fileName = "Chapters Config", menuName = "Scriptable Object/ new ChaptersConfig")]
public class ChaptersConfig : ScriptableObject
{
    [Header("Configs")]
    public ResourceEnemiesPrefabs m_all_enemies_prefabs;

    public List<Chapter> m_chapters;

    [Serializable]
    public class Chapter
    {
        public int cost_energy_for_entrance = 5;
        public ChapterConfig m_chapter_config;

        [Header("Views")]
        public LevelMap m_level_map_short;
        public LevelMap m_level_map_long;
        public List<GlobalEnum.Assets2D> m_list_2D_chanks;
    }
}
