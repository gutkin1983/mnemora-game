using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using Zenject;
using System;

public class NpcObject : PersonObjectBase
{
    [SerializeField] internal GlobalEnum.IDs_NPC m_name_npc;
    [SerializeField] List<Animator> m_list_animators;
    bool is_logic_was_start = false;
    private GameMechanicController m_mechanic_controller;
    private MainCharacter m_player;
    private bool is_npc_appear = false;
    private bool is_npc_init = false;
    public event Action on_finish_my_logic;
    public override string GetID_Person()
    {
        return m_name_npc.ToString();
    }
    private void Start()
    {
        
    }
    private void Update()
    {
        if(!is_npc_appear && is_npc_init)
        {
            if (Vector3.Distance(m_player.transform.position, transform.position) < 15f)
            {
                m_list_animators.ForEach(x => x.gameObject.SetActive(true));
                is_npc_appear = true;
            }
        }
    }

    internal void ConfigureNPC(GameMechanicController mech_cntr, MainCharacter player)
    {
        m_mechanic_controller = mech_cntr;
        m_player = player;
        is_npc_init = true;
        transform.position = new Vector3(transform.position.x, 0, transform.position.z);
        m_list_animators[1].gameObject.SetActive(false);
    }

    private void OnTriggerEnter(Collider other)
    {
        if (!is_logic_was_start)
        {
            MainCharacter player = other.gameObject.GetComponent<MainCharacter>();
            if (player)
            {
                player.is_movement_stop = true;
                on_finish_my_logic += ()=> player.is_movement_stop = false;
                is_logic_was_start = true;
                StartCoroutine(StartingLogic());
            }
        }
    }

    IEnumerator StartingLogic()
    {
        yield return new WaitForSeconds(0.1f);
        StartLogic();
    }

    public void StartLogic()
    {
        HealMatrix[] matrixs = FindObjectsOfType<HealMatrix>();
        switch (m_name_npc)
        {
            case GlobalEnum.IDs_NPC.angel_matrix_heal:
              
                for(int i=0; i< matrixs.Length;i++)
                {
                    if(matrixs[i].m_type_matrix== type_matrix.heal_matrix)
                    {
                        HealMatrix matrix_heal_screen = matrixs[i];
                        if (matrix_heal_screen != null)
                            matrix_heal_screen.StartLogic(OnFinishLogic);
                        else OnFinishLogic();
                    }
                }
               
                break;
            case GlobalEnum.IDs_NPC.angel_battle_master:

                matrixs = FindObjectsOfType<HealMatrix>();
                for (int i = 0; i < matrixs.Length; i++)
                {
                    if (matrixs[i].m_type_matrix == type_matrix.battle_master)
                    {
                        HealMatrix matrix_heal_screen = matrixs[i];
                        if (matrix_heal_screen != null)
                            matrix_heal_screen.StartLogic(OnFinishLogic);
                        else OnFinishLogic();
                    }
                }

                break;
            case GlobalEnum.IDs_NPC.assistant_matrix_of_luck:
                MatrixOfLuck matrix_luck_screen = FindObjectOfType<MatrixOfLuck>();
                if (matrix_luck_screen != null)
                {
                    matrix_luck_screen.ConfigureWheel(OnFinishLogic);
                }
                else OnFinishLogic();
                break;
        }
    }

    private void OnFinishLogic()
    {
        on_finish_my_logic?.Invoke();
        m_mechanic_controller.RequestOnDestroyNPC(this);
    }
}
