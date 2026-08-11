using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;
using UnityEditor;

//[ExecuteInEditMode]  //FOR FAST CONFIGURATION IN EDIT
public class PartAmmunitionPlayer : MonoBehaviour
{
    public GlobalEnum.IDsItemsEquipment m_id_this_part;
    public GlobalEnum.ItemType m_type_item;
    public GlobalEnum.AnimationTypeWeapon m_hands_type_animation;
    public string m_name_idle_state;
    public string m_name_run_state;
    public string m_name_shoot_state;
    public string m_name_shoot_idle_state;
    public Animator m_my_animator;
    [Header("FOR SKINNED ANIMATIONS")]
    public List<PartAmmunitionPlayer> m_additionaly_parts_for_show;
    public bool is_this_part_additionaly = false;

    internal void InitPart()
    {

        if(Enum.TryParse(this.name, out m_id_this_part))
        {
            Debug.Log("SUCCES");
        }
        else
        {
            Debug.Log($"FAILED {this.name}");
        }
    }

    private void OnEnable()
    {
        //InitPart(); // FOR FAST CONFIGURATION IN EDIT
    }
}
