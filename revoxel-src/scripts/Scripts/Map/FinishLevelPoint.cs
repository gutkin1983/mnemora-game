using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Events;
using System;
using TMPro;
using I2.Loc;
using UnityEngine.AI;
public class FinishLevelPoint : MonoBehaviour
{
    // Start is called before the first frame update
    [SerializeField] Animator m_my_animator;
    [SerializeField] BoxCollider m_trigger_next_level;
    [SerializeField] TextMeshPro m_text_stage;
    [SerializeField] Localize m_locilize;
    [SerializeField] GameObject m_invis_wall;
    public event Action OnTriggerExitLevel;
    private NavMeshObstacle m_nav_obstucle_gates;
    private void Awake()
    {
        m_nav_obstucle_gates = GetComponent<NavMeshObstacle>();
        m_nav_obstucle_gates.size = new Vector3(20f, 2.5f, 0.5f);
        m_nav_obstucle_gates.carving = true;
    }
    void Start()
    {
        CloseExitFromLevel();
    }

    // Update is called once per frame
    void Update()
    {
        
    }

    internal void SetTextLevel(string value, bool is_boss,int number_of_level = 0)
    {
        if (is_boss)
            m_locilize.SetTerm(value);
        else
        {
            m_locilize.SetTerm(value);
            if (number_of_level!=0)
            m_text_stage.text += $" {number_of_level}"; 
        }
    }

    internal void OpenExitFromLevel(MainCharacter m_player)
    {
        if (m_player!=null && Vector3.Distance(m_player.transform.position, transform.position) < 25f)
        {
            m_invis_wall.SetActive(false);
            m_my_animator.ResetTrigger("close");
            m_my_animator.SetTrigger("open");
            m_trigger_next_level.enabled = true;
            AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.finish_level_opened);
        }
        else if(m_player != null)
        {
            StartCoroutine(AwaitingPlayer(m_player));
        }
        else
        {
            m_invis_wall.SetActive(false);
            m_my_animator.ResetTrigger("close");
            m_my_animator.SetTrigger("open");
            m_trigger_next_level.enabled = true;
            AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.finish_level_opened);
        }
    }

    IEnumerator AwaitingPlayer(MainCharacter m_player)
    {
        while(Vector3.Distance(m_player.transform.position, transform.position) > 25f)
        {
            yield return null;
        }
        m_invis_wall.SetActive(false);
        m_my_animator.ResetTrigger("close");
        m_my_animator.SetTrigger("open");
        m_trigger_next_level.enabled = true;
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.finish_level_opened);
        yield return null;
    }

    internal void CloseExitFromLevel()
    {
        m_invis_wall.SetActive(true);
        m_my_animator.ResetTrigger("open");
        m_my_animator.SetTrigger("close");
        m_trigger_next_level.enabled = false;
    }
    private void OnTriggerEnter(Collider other)
    {
        if(other.gameObject.GetComponent<MainCharacter>())
        OnTriggerExitLevel?.Invoke();
    }
}
    