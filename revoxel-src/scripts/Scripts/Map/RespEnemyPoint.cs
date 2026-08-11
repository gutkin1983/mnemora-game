using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class RespEnemyPoint : MonoBehaviour
{
    [SerializeField] internal GlobalEnum.Type_NPC NPC_type;

    [SerializeField] internal bool is_locked_person;
    //[DrawIf("is_locked_person",true)]
    [SerializeField] internal GlobalEnum.IDs_NPC m_person;
    [Header("FOR TUTORIAL")]
    public bool m_is_logic_disable = false;
    // Start is called before the first frame update
    void Start()
    {
        
    }

    // Update is called once per frame
    void Update()
    {
        
    }
}
