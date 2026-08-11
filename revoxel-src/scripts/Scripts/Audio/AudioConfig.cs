using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

[CreateAssetMenu(fileName = "Audio Config", menuName = "Scriptable Object/New Audio Config")]
public class AudioConfig : ScriptableObject
{
    // Start is called before the first frame update
    [Header("Simple Sounds")]
    public List<Music> music_audio_clips;
    [Header("Simple Sounds")]
    public List<Audio> simple_audio_clips;
    [Header("Weapon Shooting Sounds")]
    public List<WeaponShootAudio> weapon_shooting_clips;
    [Header("Collision from Weapon Shooting Sounds")]
    public List<GetDamageWeaponAudio> get_damage_weapon_clips;
    [Header("Enemy attack sounds")]
    public List<EnemyAttackAudio> enemy_attack_clips;
    [Header("Enemy death sounds")]
    public List<EnemyDeathAudio> enemy_death_clips;

    [Serializable]
    public class Audio
    {
        public GlobalEnum.AudioClips m_ID;
        public AudioClip m_audio_clip;
        public float m_volume=0.6f;  
    }

    [Serializable]
    public class Music
    {
        public GlobalEnum.AudioClips m_ID;
        public AudioClip m_audio_clip;
        public float m_volume = 1f;
    }

    [Serializable]
    public class WeaponShootAudio
    {
        public GlobalEnum.IDsItemsEquipment m_weapon_id;
        public AudioClip m_audio_clip;
        public float m_volume = 0.6f;
    }

    [Serializable]
    public class GetDamageWeaponAudio
    {
        public GlobalEnum.IDsItemsEquipment m_weapon_id;
        public AudioClip m_audio_clip;
        public float m_volume = 0.6f;
    }

    [Serializable]
    public class EnemyAttackAudio
    {
        public GlobalEnum.IDs_NPC enemy_id;
        public AudioClip m_audio_clip;
        public float m_volume = 0.6f;
    }

    [Serializable]
    public class EnemyDeathAudio
    {
        public GlobalEnum.IDs_NPC enemy_id;
        public AudioClip m_audio_clip;
        public float m_volume = 0.6f;
    }
}
