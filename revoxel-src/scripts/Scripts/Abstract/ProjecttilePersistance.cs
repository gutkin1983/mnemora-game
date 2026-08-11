using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class ProjecttilePersistance
{
    internal int m_my_damage;
    internal int m_damage_summary_non_bosses;
    internal int m_damage_summary_melee;
    internal int m_damage_summary_range;
    internal int m_damage_summary_flying;
    internal int m_damage_summary_turret;
    internal int m_damage_summary_grenader;
    internal float m_my_speed_fly;
    internal GlobalEnum.TypeFlyingHud type_damage;
    internal float m_radius_explosion;
    internal PersonBase m_master_prtile;
    internal PersonBase m_my_target;
    internal bool m_can_multihit;
    internal float m_no_move_time;
    internal bool m_critical_death;
}
