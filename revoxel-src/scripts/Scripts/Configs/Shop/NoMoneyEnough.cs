using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class NoMoneyEnough : MonoBehaviour
{
    private Transform m_thisGameObject;
    [SerializeField] internal Transform m_nomoney;

    void Update()
    {
        transform.Translate(new Vector2(0, 10 + this.gameObject.transform.position.y) * Time.fixedDeltaTime * 1);
    }
}
