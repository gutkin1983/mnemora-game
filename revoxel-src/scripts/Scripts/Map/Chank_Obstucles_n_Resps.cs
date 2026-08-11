using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class Chank_Obstucles_n_Resps : MonoBehaviour
{
    [SerializeField] internal Transform m_parent_resps_enemies;
    public GlobalEnum.TypeLevel m_type_stage_chank;
    public GlobalEnum.TypeProportionsChank_3D m_type_proportions_chank;
    [Header("CUSTOMIZATION")]
    public bool is_chank_short = false;
    public float offset_z_for_short_chank = 21.02f;
    [Header("FOR LOCKED LEVEL")]
    public bool is_chank_locked_level = false;
    public int level_for_this_chank = 0;
    [Header("FOR TUTORIAL LEVEL")]
    public bool is_chank_for_tutor = false;
}
