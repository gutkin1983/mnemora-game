using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class CloseBtn : MonoBehaviour
{

    [SerializeField] internal GameObject m_thisContainer;

    public void CloseThisContainer()
    {

        m_thisContainer.SetActive(false);

    }
}
