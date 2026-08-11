using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using TMPro;
using System;

public abstract class PersonBase : MonoBehaviour
{
    [Header("BASE")]
    [SerializeField] protected HP_BarView m_my_hp_bar_prefab;
    [SerializeField] protected Vector3 offset_hp_bar = Vector3.zero;
    internal int m_HP;
    internal int m_current_max_hp;
    internal int m_summary_damage;
    internal float m_summary_speed;
    internal float atack_speed;
    internal float bullet_speed;
    internal float m_attack_per_second;
    protected GlobalEnum.TypeRangeAttack m_type_range_attack;
    protected Vector3 m_start_pos_HP_bar;
    internal PatternAnimators m_my_animations_handler;
    protected HP_BarView m_my_hp_bar;
    protected AttackHandler m_my_attack_handler;
    protected bool is_person_invincibil;
    protected bool is_person_freeze;
    protected bool is_person_bullet_invincibil;

    protected float percent_decrease_damage_from_front = 0;
    protected float percent_decrease_damage_from_back = 0;
    protected void Awake()
    {
        if (GetComponent<PatternAnimators>()!=null)
        m_my_animations_handler = GetComponent<PatternAnimators>();
    }
    protected void Start()
    {
    }

    public abstract void ChangeDamage(float value);

    public bool IsPersonInvincibil
    {
        get => is_person_invincibil;
        set
        {
            is_person_invincibil = value;
        }
    }
    
    public bool IsPersonBulletInvincibil
    {
        get => is_person_bullet_invincibil;
        set
        {
            is_person_bullet_invincibil = value;
        }
    }

    public int GetPersonDamage()
    {
        if (this is MainCharacter)
        {
            MainCharacter main_char = this as MainCharacter;
            ModelDataCharacter model_layer = main_char.ReturnModel() as ModelDataCharacter;
            return model_layer.damage_person;
        }
        else if (this is Enemy)
        {
            Enemy enemy = this as Enemy;
            ModelDataEnemy enemy_data = enemy.ReturnModel() as ModelDataEnemy;
            return enemy_data.damage_summary;
        }
        else return 1;
    }

    public int GetWeaponDamage()
    {
        if (this is MainCharacter)
        {
            MainCharacter main_char = this as MainCharacter;
            ModelDataCharacter model_layer = main_char.ReturnModel() as ModelDataCharacter;
            return model_layer.damage_weapon;
        }
        else return 1;
    }
    
    public float GetElementalDamageBonus()
    {
        if (this is MainCharacter)
        {
            MainCharacter main_char = this as MainCharacter;
            ModelDataCharacter model_layer = main_char.ReturnModel() as ModelDataCharacter;
            return model_layer.multiplier_elemental_damage;
        }
        else return 0f;
    }
    
    protected void Update()
    {
    }

    public abstract ModelCommon ReturnModel();
    public abstract void AddHealPoint(int heal, float percent_of_hp = 0);

    internal void ChangeHP(int new_value, int summary_hp)
    {
        m_HP = new_value;
        if (m_HP < 0) m_HP = 0;
        int fill = (100 * new_value) / summary_hp;
       // float fill = Mathf.Clamp01((float)new_value / (float)summary_hp);
       if(m_my_hp_bar!=null)
        m_my_hp_bar.SetValueHP(fill, new_value);
       
    }

    internal bool IsRollCritical(float chance)
    {
        float convert_chance = 1 - chance;
        if (UnityEngine.Random.value > convert_chance)
            return true;
        else return false;
    }
    protected List<PatternAttackBase> m_list_add_patterns_attack = new List<PatternAttackBase>();
    internal void AddNewSimpleAttackPattern<T>(Vector3 offset_new_pattern, float angle_shoot = 0, float debuf_damage = 0,
        GlobalEnum.ActiveAbilities conflict_skill = GlobalEnum.ActiveAbilities.empty, float value = 0) where T: PatternAttackBase
    {
        T simple_attack = gameObject.AddComponent<T>();
        if (conflict_skill != GlobalEnum.ActiveAbilities.empty)
            simple_attack.m_my_conflict_skill = conflict_skill;
        simple_attack.ConfigurePatternAttack(offset_new_pattern, angle_shoot, debuf_damage,value);
        m_my_attack_handler.RegisterNewAttackPattern(simple_attack);
        m_list_add_patterns_attack.Add(simple_attack);
    }

    internal void AddNewParabollaAttackPattern(Vector3 offset_new_pattern)
    {
      
    }

    internal void AdjustmentMainAttackPattern(Vector3 new_offset,float damage_debuff = 0)
    {
        m_my_attack_handler.AdjustmentMainPatternAttack(new_offset,damage_debuff);
    }

    internal void AddEffectToAllPatternAttacks(LastingEffect lasting_effect)
    {
        m_my_attack_handler.AddEffectToAllPatternAttacks(lasting_effect);
    }

    
    public virtual void Invincibility(float activeTime, float cooldownTime)
    { }
    public virtual void Shields(float speedMultiplier)
    { }
    public abstract void GetDamage(int damage, Vector3 direction, GlobalEnum.TypeFlyingHud type_flying);
    public abstract void GetDamage(int damage, Transform object_attack,PersonBase master_of_attack, GlobalEnum.TypeFlyingHud type_flying, GlobalEnum.TypeAttack type_attack);


    protected IEnumerator GetPeriodicDamage(int damage_per_time, float time_trigger, float duration,
        GlobalEnum.TypeFlyingHud type_damage, Action on_finish = null)
    {
        float fraction = 0;
        float timer = 0;
        float timer_trigger = 0;
        while (fraction < 1)
        {
            timer += Time.deltaTime;
            fraction = Mathf.Clamp01(timer / duration);
            timer_trigger += Time.deltaTime;
            if (timer_trigger>time_trigger)
            {
                timer_trigger = 0;
                GetDamage(damage_per_time, Vector3.zero, type_damage);
                GetDamage(damage_per_time,null,null, type_damage, GlobalEnum.TypeAttack.simple);
                yield return null;
            }
            yield return null;
        }
        on_finish?.Invoke();
        yield return null;
    }


    internal void FxHandler(GameObject prefab, Vector3 position_instance, GameObject current_instance,
        ParticleSystem part_system, out GameObject instance, out ParticleSystem part_system_comp, Transform parent = null,
        bool is_rotation_identity = true, bool is_local_rot_zero = false)
    {
        if (prefab != null)
        {
            if (current_instance == null)
            {
                current_instance = Instantiate(prefab, position_instance, Quaternion.identity, parent);
                if (parent != null)
                {
                    current_instance.transform.localPosition = Vector3.zero;
                    current_instance.transform.localRotation = Quaternion.Euler(0, 0, 0);
                }

                if (is_rotation_identity && parent == null)
                    current_instance.transform.rotation = Quaternion.identity;
                else
                {
                    if (!is_local_rot_zero)
                        current_instance.transform.rotation = transform.rotation;
                    else
                        current_instance.transform.localRotation = Quaternion.Euler(0, 0, 0);
                }
                part_system = current_instance.GetComponentInChildren<ParticleSystem>();
            }
            else
            {
                if (part_system != null)
                {
                    part_system.Clear();
                    part_system.Play();
                }
                if (parent == null)
                {
                    current_instance.transform.position = position_instance;
                }
            }
            part_system_comp = part_system;
            instance = current_instance;
        }
        else
        {
            part_system_comp = null;
            instance = null;
        }
    }
}
