using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System.Linq;
using UnityEngine.Audio;

public class AudioManager : MonoBehaviour
{
    [SerializeField] AudioMixer MasterAudioMixer;
    [SerializeField] AudioSource m_sound_source;
    [SerializeField] AudioSource m_music_source;
    [SerializeField] AudioSource m_main_player_source;
    [SerializeField] AudioConfig m_config_audio;
    public static AudioManager Instance { get; set; }
    AudioClip current_sound = null;
    float start_volume_music;
    float start_volume_sfx;
    private void Awake()
    {
        Instance = this;
        DontDestroyOnLoad(this.gameObject);
        MasterAudioMixer.GetFloat("MusicVolume", out float currentVolume_music);
        start_volume_music = currentVolume_music;
        MasterAudioMixer.GetFloat("SFXVolume", out float currentVolume_sfx);
        start_volume_sfx = currentVolume_sfx;
        MasterAudioMixer.SetFloat("MusicVolume", -80f);
        MasterAudioMixer.SetFloat("SFXVolume", -80f);
    }

    // Start is called before the first frame update
    void Start()
    {
        
    }

    // Update is called once per frame
    float timer_1 = 0;
    float timer_2 = 0;
    float timer_3 = 0;
    float timer_4 = 0;
    float time_cd = 0.3f;
    void Update()
    {
        if (current_count_sfx_enemies > 1)
        {
            timer_1 += Time.deltaTime;
            if (timer_1 > time_cd)
            {
                current_count_sfx_enemies -= 1;
                timer_1 = 0;
            }
        }
        if (current_count_sfx_weapon > 1)
        {
            timer_2 += Time.deltaTime;
            if (timer_2 > time_cd)
            {
                current_count_sfx_weapon -= 1;
                timer_2 = 0;
            }
        }
        if (current_count_sfx_weapon_shoot > 1)
        {
            timer_3 += Time.deltaTime;
            if (timer_3 > time_cd)
            {
                current_count_sfx_weapon_shoot -= 1;
                timer_3 = 0;
            }
        }
        if (current_count_sfx > 1)
        {
            timer_4 += Time.deltaTime;
            if (timer_4 > time_cd)
            {
                current_count_sfx -= 1;
                timer_4 = 0;
            }
        }
    }
    int current_count_sfx = 0;
    public void PlaySound(GlobalEnum.AudioClips clip, bool is_stoping=false, AudioSource source = null)
    {
      AudioConfig.Audio sound_item = m_config_audio.simple_audio_clips.FirstOrDefault(x => x.m_ID == clip);
        //Debug.Log($"NOT PASS  {clip}");
        if (sound_item != null && current_count_sfx <20)
        {
            if (source == null)
            {
                if (is_stoping)
                {
                    m_sound_source.Stop();
                }

                AudioClip sound = sound_item.m_audio_clip;
                //Debug.Log($" PASS  {clip} {sound.name}");
                m_sound_source.PlayOneShot(sound, sound_item.m_volume);
                current_count_sfx += 1;
                //m_sound_source.volume = sound_item.m_volume;
            }
            else
            {
                if (is_stoping)
                {
                    source.Stop();
                }

                AudioClip sound = sound_item.m_audio_clip;
                //Debug.Log($" PASS  {clip} {sound.name}");
                source.PlayOneShot(sound, sound_item.m_volume);
                current_count_sfx += 1;
                //m_sound_source.volume = sound_item.m_volume;
            }

        }
    }

    public void SetPlayerRun(bool is_pause)
    {
        if (!is_pause && !m_main_player_source.isPlaying)
        {
            m_main_player_source.volume = 1;
            m_main_player_source.Play();
        }

        else if(is_pause)
        {
            m_main_player_source.Stop();
        }

    }

    int current_count_sfx_weapon = 0;
    int current_count_sfx_weapon_shoot = 0;
    public void PlayWeaponShoot(GlobalEnum.IDsItemsEquipment item, GlobalEnum.IDsItemsEquipment default_item, bool is_stoping = false)
    {
        AudioConfig.WeaponShootAudio sound_item = m_config_audio.weapon_shooting_clips.FirstOrDefault(x => x.m_weapon_id == item);
        if (sound_item != null && current_count_sfx_weapon_shoot <= 20)
        {
            if (is_stoping)
            {
                m_sound_source.Stop();
            }
            AudioClip sound = sound_item.m_audio_clip;
            m_sound_source.PlayOneShot(sound, sound_item.m_volume);
            current_count_sfx_weapon_shoot += 1;
            //m_sound_source.volume = sound_item.m_volume;
        }
    }

    public void PlayWeaponCollision(GlobalEnum.IDsItemsEquipment item, GlobalEnum.IDsItemsEquipment default_item, bool is_stoping = false)
    {
        AudioConfig.GetDamageWeaponAudio sound_item = m_config_audio.get_damage_weapon_clips.FirstOrDefault(x => x.m_weapon_id == item);
        if (sound_item != null && current_count_sfx_weapon <= 20)
        {
            if (is_stoping)
            {
                m_sound_source.Stop();
            }
            AudioClip sound = sound_item.m_audio_clip;
            m_sound_source.PlayOneShot(sound, sound_item.m_volume);
            current_count_sfx_weapon += 1;
            //m_sound_source.volume = sound_item.m_volume;
        }
    }
    int current_count_sfx_enemies = 0;
    public void PlayEnemyAttack(GlobalEnum.IDs_NPC npc, GlobalEnum.IDs_NPC default_npc, bool is_stoping = false, AudioSource source = null)
    {
        AudioConfig.EnemyAttackAudio sound_item = m_config_audio.enemy_attack_clips.FirstOrDefault(x => x.enemy_id == npc);
        if(sound_item == null)
        {
            sound_item = m_config_audio.enemy_attack_clips.FirstOrDefault(x => x.enemy_id == default_npc);
        }
        if (sound_item != null && current_count_sfx_enemies <= 30)
        {
            if(source == null)
            {
                if (is_stoping)
                {
                    m_sound_source.Stop();
                }
                AudioClip sound = sound_item.m_audio_clip;
                m_sound_source.PlayOneShot(sound, sound_item.m_volume);
                current_count_sfx_enemies += 1;
            }
            else
            {
                if (is_stoping)
                {
                    source.Stop();
                }
                AudioClip sound = sound_item.m_audio_clip;
                source.PlayOneShot(sound, sound_item.m_volume);
                current_count_sfx_enemies += 1;
            }

            //m_sound_source.volume = sound_item.m_volume;
        }
    }

    public void PlayEnemyDeath(GlobalEnum.IDs_NPC npc, GlobalEnum.IDs_NPC default_npc, bool is_stoping = false)
    {
        AudioConfig.EnemyDeathAudio sound_item = m_config_audio.enemy_death_clips.FirstOrDefault(x => x.enemy_id == npc);
        if (sound_item == null)
        {
            sound_item = sound_item = m_config_audio.enemy_death_clips.FirstOrDefault(x => x.enemy_id == default_npc);
        }
        if (sound_item != null && current_count_sfx_enemies <= 30)
        {
            if (is_stoping)
            {
                m_sound_source.Stop();
            }
           
            AudioClip sound = sound_item.m_audio_clip;
            m_sound_source.PlayOneShot(sound, sound_item.m_volume);
            current_count_sfx_enemies += 1;
            //m_sound_source.volume = sound_item.m_volume;
        }
    }

    

    public void PlayMusic(GlobalEnum.AudioClips clip, bool is_stoping = false, float time_mute = 1)
    {
        StartCoroutine(ChangeMusic(clip,is_stoping,time_mute));
    }

    IEnumerator ChangeMusic(GlobalEnum.AudioClips clip, bool is_stoping = false, float time_mute = 1)
    {
        AudioConfig.Music sound_item = m_config_audio.music_audio_clips.FirstOrDefault(x => x.m_ID == clip);
        if (sound_item != null)
        {
            if (is_stoping)
            {
                SetMuteMusic(true);
            }
          
            yield return new WaitForSeconds(time_mute);
            AudioClip sound = sound_item.m_audio_clip;
            if (m_music_source.clip != sound)
            {
                m_music_source.clip = sound;
                m_music_source.Play();
            }
            SetMuteMusic(false);
            //m_sound_source.volume = sound_item.m_volume;
        }
       
    }

    internal bool _isMuted = false;
    private bool value_music_from_settings = false;
    public void SetMuteMusic(bool mute, bool instant = false)
    {
        if (instant)
        {
            if (mute)
            {
                _isMuted = true;
                MasterAudioMixer.SetFloat("MusicVolume", -80f);
            }
            else
            {
                _isMuted = false;
                MasterAudioMixer.SetFloat("MusicVolume", start_volume_music);
            }
        }
        else
        {
            if (mute && !_isMuted)
            {
                _isMuted = true;
                ChangeFloatFaded(MasterAudioMixer, "MusicVolume", -80f, .85f);
                //MasterAudioMixer.SetFloat("MasterVolume", -80f);
                //MuteSnapshot.TransitionTo(.85f);
            }
            else if (!mute && _isMuted && !value_music_from_settings)
            {
                _isMuted = false;
                ChangeFloatFaded(MasterAudioMixer, "MusicVolume", start_volume_music, 1.0f);
                //DefaultSnapshot.TransitionTo(1.0f);
            }
        }
    }

    internal bool _isMuted_sfx = false;
    private bool value_SFX_from_settings = false;
    public void SetMuteSFX(bool mute, bool instant = false)
    {
        if (instant)
        {
            if (mute)
            {
                _isMuted_sfx = true;
                MasterAudioMixer.SetFloat("SFXVolume", -80f);
            }
            else
            {
                _isMuted_sfx = false;
                MasterAudioMixer.SetFloat("SFXVolume", start_volume_sfx);
            }
        }
        else
        {
            if (mute && !_isMuted_sfx)
            {
                _isMuted_sfx = true;
                ChangeFloatSFXFaded(MasterAudioMixer, "SFXVolume", -80f, .85f);
                //MasterAudioMixer.SetFloat("MasterVolume", -80f);
                //MuteSnapshot.TransitionTo(.85f);
            }
            else if (!mute && _isMuted_sfx && !value_SFX_from_settings)
            {
                _isMuted_sfx = false;
                ChangeFloatSFXFaded(MasterAudioMixer, "SFXVolume", start_volume_sfx, .85f);
                //DefaultSnapshot.TransitionTo(1.0f);
            }
        }
    }

    private Coroutine m_muting_routine = null;
    private void ChangeFloatFaded(AudioMixer mixer, string floatName, float endValue, float transitionSeconds)
    {
        if(m_muting_routine == null)
            m_muting_routine = StartCoroutine(DoChangeFloatFaded(mixer, floatName, endValue, transitionSeconds));
        else
        {
            StopCoroutine(m_muting_routine);
            m_muting_routine = null;
            m_muting_routine = StartCoroutine(DoChangeFloatFaded(mixer, floatName, endValue, transitionSeconds));
        }
    }

    private Coroutine m_muting_sfx_routine = null;
    private void ChangeFloatSFXFaded(AudioMixer mixer, string floatName, float endValue, float transitionSeconds)
    {
        if (m_muting_sfx_routine == null)
            m_muting_sfx_routine = StartCoroutine(DoChangeFloatFaded(mixer, floatName, endValue, transitionSeconds));
        else
        {
            StopCoroutine(m_muting_sfx_routine);
            m_muting_sfx_routine = null;
            m_muting_sfx_routine = StartCoroutine(DoChangeFloatFaded(mixer, floatName, endValue, transitionSeconds));
        }
    }

    private IEnumerator DoChangeFloatFaded(AudioMixer mixer, string floatName, float endValue, float transitionSeconds)
    {
        var duration = transitionSeconds;
        while (transitionSeconds > 0)
        {
            mixer.GetFloat(floatName, out float currentVolume);
            mixer.SetFloat(floatName, Mathf.Lerp(currentVolume, endValue, 1 - (transitionSeconds / duration)));
            transitionSeconds -= Time.fixedDeltaTime;
            yield return null;
        }

        mixer.SetFloat(floatName, endValue);
    }


}
