using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public abstract class PersonObjectBase : MonoBehaviour
{
    [SerializeField] internal GlobalEnum.Type_NPC m_NPC_type;

    public abstract string GetID_Person();
}
