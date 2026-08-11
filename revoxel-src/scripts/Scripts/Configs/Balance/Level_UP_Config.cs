using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

[CreateAssetMenu(fileName = "Level_UP_Config", menuName = "Scriptable Object/ new Level_UP_Config")]
public class Level_UP_Config : ScriptableObject
{
    public int total_xp;
    public float q_step;
    public float t_step;
    public int on_chapter_xp;
    public float q_per_level;
    public float d_on_chapter_xp;
}
