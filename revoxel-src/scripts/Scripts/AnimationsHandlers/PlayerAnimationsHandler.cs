using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using Zenject;
using System;
using System.Linq;

//[ExecuteInEditMode] //FOR FAST CONFIGURATION IN EDIT
public class PlayerAnimationsHandler : MonoBehaviour
{
    public bool is_debug = false;
    [SerializeField] List<PartAmmunitionPlayer> m_list_all_parts_ammunition;
    [SerializeField] List<PartAmmunitionPlayer> m_list_default_parts_ammunition;
    [SerializeField] internal GameObject m_fake_death_object;
    [SerializeField] internal Animator m_weapon_animator;
    [SerializeField] List<Transform> m_list_all_sectors_with_parts;
    internal List<PartAmmunitionPlayer> m_list_current_equiped_parts = new List<PartAmmunitionPlayer>();
    private InventoryController m_inventory_controller;
    internal PartAmmunitionPlayer m_current_weapon;
    [Header("FOR SKINNED ANIMATIONS")]
    [SerializeField] List<TemplateAnimation> m_list_templates_animations;
    [SerializeField] Animator m_armature_animator;


    private void Awake()
    {
       
    }

    private void OnEnable()
    {
        //FOR FAST CONFIGURATION IN EDIT

        /*
        m_list_all_parts_ammunition.Clear();
        for (int i=0; i<m_list_all_sectors_with_parts.Count; i++)
        {
            foreach (Transform transform in m_list_all_sectors_with_parts[i])
            {
                if (transform.GetComponent<PartAmmunitionPlayer>())
                    m_list_all_parts_ammunition.Add(transform.GetComponent<PartAmmunitionPlayer>());
                foreach (Transform trans in transform)
                {
                    if (trans.GetComponent<PartAmmunitionPlayer>())
                        m_list_all_parts_ammunition.Add(trans.GetComponent<PartAmmunitionPlayer>());
                }
            }
        }
        */
    }

    private bool is_object_active = false;
    private void Update()
    {
        if (is_debug)
        {
            if(gameObject.activeSelf && !is_object_active)
            {
                is_object_active = true;
                m_list_all_parts_ammunition.ForEach(x =>
                {
                    if (x.isActiveAndEnabled)
                    {
                        x.m_my_animator = x.GetComponentInParent<Animator>();
                        x.m_my_animator.Play(x.m_name_run_state);
                    }
                });
            }
        }
    }

    private void OnDisable()
    {
        is_object_active = false;
    }

    internal void InitializeAnimationHandler(Action on_finish = null)
    {
        if(m_inventory_controller == null)
            m_inventory_controller = FindObjectOfType<InventoryController>();
        m_list_current_equiped_parts.Clear();
        for (int i=0; i< m_list_all_parts_ammunition.Count; i++)
        {
            if ((m_inventory_controller.m_currentEqipment.typeBodyInventory.m_id_ammunition_item == m_list_all_parts_ammunition[i].m_id_this_part ||
               m_inventory_controller.m_currentEqipment.typeHeadInventory.m_id_ammunition_item == m_list_all_parts_ammunition[i].m_id_this_part ||
               m_inventory_controller.m_currentEqipment.typeLegsInventory.m_id_ammunition_item == m_list_all_parts_ammunition[i].m_id_this_part ||
               m_inventory_controller.m_currentEqipment.typeWeaponInventory.m_id_ammunition_item == m_list_all_parts_ammunition[i].m_id_this_part) &&
               m_list_all_parts_ammunition[i].m_id_this_part != GlobalEnum.IDsItemsEquipment.empty)
            {
                m_list_all_parts_ammunition[i].gameObject.SetActive(true);
                m_list_current_equiped_parts.Add(m_list_all_parts_ammunition[i]);
                if (m_list_all_parts_ammunition[i].m_type_item == GlobalEnum.ItemType.weapon)
                    m_current_weapon = m_list_all_parts_ammunition[i];
                m_list_all_parts_ammunition[i].m_additionaly_parts_for_show.ForEach(x =>
                {
                    x.is_this_part_additionaly = true;
                    x.gameObject.SetActive(true);
                });
            }
            else
            {
                if(!m_list_all_parts_ammunition[i].is_this_part_additionaly)
                {
                    m_list_all_parts_ammunition[i].gameObject.SetActive(false);
                    m_list_all_parts_ammunition[i].m_additionaly_parts_for_show.ForEach(x =>
                    {
                        x.gameObject.SetActive(false);
                        x.is_this_part_additionaly = false;
                    }
                    );
                }
               
            }
        }
        if (m_list_current_equiped_parts.Count < 4)
        {
            if (m_inventory_controller.m_currentEqipment.typeBodyInventory.m_id_ammunition_item == GlobalEnum.IDsItemsEquipment.empty)
            {
                PartAmmunitionPlayer part = m_list_default_parts_ammunition.Find(x => x.m_type_item == GlobalEnum.ItemType.body);
                if (part)
                {
                    ConfigurePart(part);
                    part.m_additionaly_parts_for_show.ForEach(x => x.gameObject.SetActive(true));
                }
                   
            }
            if (m_inventory_controller.m_currentEqipment.typeHeadInventory.m_id_ammunition_item == GlobalEnum.IDsItemsEquipment.empty)
            {
                PartAmmunitionPlayer part = m_list_default_parts_ammunition.Find(x => x.m_type_item == GlobalEnum.ItemType.head);
                if (part)
                {
                    ConfigurePart(part);
                }
                   
            }
            if (m_inventory_controller.m_currentEqipment.typeWeaponInventory.m_id_ammunition_item == GlobalEnum.IDsItemsEquipment.empty)
            {
                PartAmmunitionPlayer part = m_list_default_parts_ammunition.Find(x => x.m_type_item == GlobalEnum.ItemType.weapon);
                if (part)
                {
                    m_current_weapon = part;
                    ConfigurePart(part);
                }  
            }
            if (m_inventory_controller.m_currentEqipment.typeLegsInventory.m_id_ammunition_item == GlobalEnum.IDsItemsEquipment.empty)
            {
                PartAmmunitionPlayer part = m_list_default_parts_ammunition.Find(x => x.m_type_item == GlobalEnum.ItemType.legs);
                if (part)
                    ConfigurePart(part);
            }
        }

        m_list_current_equiped_parts.ForEach(x =>
        {
            x.m_my_animator = x.GetComponentInParent<Animator>();
        });
        //Debug.Log("PLAYER ANIMATOR READY");
        on_finish?.Invoke();
    }

    private void ConfigurePart(PartAmmunitionPlayer part)
    {
        part.gameObject.SetActive(true);
        m_list_current_equiped_parts.Add(part);
        part.m_my_animator = part.GetComponentInParent<Animator>();
    }

    internal void PlayIdleStates()
    {
        m_list_current_equiped_parts.ForEach(x =>
        {
            x.m_my_animator.Play(x.m_name_idle_state);
        });
    }
    private int counter_parts = 0;
    internal void PlayRunStates()
    {
        counter_parts = 0;
        m_list_current_equiped_parts.ForEach(x =>
        {
            if(x.isActiveAndEnabled)
            {
                StartCoroutine(PlayState(x, x.m_name_run_state));
            }
        });
    }

    internal void PlayIdleStatesSkinned()
    {
        PartAmmunitionPlayer weapon = m_list_current_equiped_parts.FirstOrDefault(x => x.m_type_item == GlobalEnum.ItemType.weapon);
        if (weapon != null)
        {
            TemplateAnimation template = m_list_templates_animations.FirstOrDefault(x => x.m_type_hands == weapon.m_hands_type_animation);
            if (template != null)
            {
                m_armature_animator.Play(template.idle_animation_name);
            }
            else Debug.LogWarning($"weapon {weapon.m_hands_type_animation} not exist");
        }
        else Debug.LogWarning($"no weapon");
    }

    internal void PlayRunStatesSkinned(float speed = 1)
    {
        PartAmmunitionPlayer weapon = m_list_current_equiped_parts.FirstOrDefault(x => x.m_type_item == GlobalEnum.ItemType.weapon);
        if (weapon != null)
        {
            TemplateAnimation template = m_list_templates_animations.FirstOrDefault(x => x.m_type_hands == weapon.m_hands_type_animation);
            if (template != null)
            {
                m_armature_animator.Play(template.run_animation_name);
                m_armature_animator.SetFloat("speed_run", speed);
            }
            else Debug.LogWarning($"weapon {weapon.m_hands_type_animation} not exist");
        }
        else Debug.LogWarning($"no weapon");
    }

    public void PlayShootStateSkinned(float speed = 1, Action on_finish = null)
    {
        PartAmmunitionPlayer weapon = m_list_current_equiped_parts.FirstOrDefault(x => x.m_type_item == GlobalEnum.ItemType.weapon);
        if (weapon != null)
        {
            TemplateAnimation template = m_list_templates_animations.FirstOrDefault(x => x.m_type_hands == weapon.m_hands_type_animation);
            if (template != null)
            {
                m_armature_animator.Play(template.shoot_animation_name);
                m_armature_animator.SetFloat("speed_shooting", speed);
            }
            else Debug.LogWarning($"weapon {weapon.m_hands_type_animation} not exist");
        }
        else Debug.LogWarning($"no weapon");
    }
    
    public void PlayShootIdleStateSkinned(float speed = 1, Action on_finish = null)
    {
        PartAmmunitionPlayer weapon = m_list_current_equiped_parts.FirstOrDefault(x => x.m_type_item == GlobalEnum.ItemType.weapon);
        if (weapon != null)
        {
            TemplateAnimation template = m_list_templates_animations.FirstOrDefault(x => x.m_type_hands == weapon.m_hands_type_animation);
            if (template != null)
            {
                m_armature_animator.Play(template.shoot_idle_animation_name);
                m_armature_animator.SetFloat("speed_shooting", speed);
            }
            else Debug.LogWarning($"weapon {weapon.m_hands_type_animation} not exist");
        }
        else Debug.LogWarning($"no weapon");
    }

    public void AnimationDeath()
    {
        PartAmmunitionPlayer weapon = m_list_current_equiped_parts.FirstOrDefault(x => x.m_type_item == GlobalEnum.ItemType.weapon);
        if (weapon != null)
        {
            TemplateAnimation template = m_list_templates_animations.FirstOrDefault(x => x.m_type_hands == weapon.m_hands_type_animation);
            if (template != null)
            {
                m_armature_animator.Play(template.death_animation_name);
            }
            else Debug.LogWarning($"weapon {weapon.m_hands_type_animation} not exist");
        }
        else Debug.LogWarning($"no weapon");
    }

    IEnumerator PlayState(PartAmmunitionPlayer part, string name_state)
    {
        yield return new WaitForSeconds(0.1f);
        while (!part.m_my_animator.GetCurrentAnimatorStateInfo(0).IsName(name_state) && part.isActiveAndEnabled)
        {
            part.m_my_animator.StopPlayback();
            part.m_my_animator.Play(name_state);
            yield return null;
        }
        counter_parts += 1;
        if (counter_parts == 4)
        {
            m_list_current_equiped_parts.ForEach(x =>
            {
                if(x.isActiveAndEnabled)
                x.m_my_animator.PlayInFixedTime(x.m_name_run_state, 0, 0);
            });
            yield return null;
        }
        yield return null;
    }

    internal void EnableVisualCharacter(bool value)
    {
        m_list_current_equiped_parts.ForEach(x => x.gameObject.SetActive(value));
    }

    internal PartAmmunitionPlayer GetCurrentPartOfType(GlobalEnum.ItemType type)
    {
        return m_list_current_equiped_parts.Find(x => x.m_type_item == type);
    }

    [Serializable]
    public class TemplateAnimation
    {
        public GlobalEnum.AnimationTypeWeapon m_type_hands;
        public string idle_animation_name = "";
        public string run_animation_name = "";
        public string shoot_animation_name = "";
        public string shoot_idle_animation_name = "";
        public string death_animation_name = "";
    }
}
