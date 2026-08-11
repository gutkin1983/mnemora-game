using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

[CreateAssetMenu(fileName = "SoftCurrencyInflation", menuName = "Scriptable Object/ new SoftCurrencyInflation")]
public class SoftCurrencyInflution_Config :ScriptableObject
{
    public int base_value = 180;
    public int d_inflation = 54;
    public int m_inapp_5h = 5;
    public int m_inapp_24h = 24;
    public int m_inapp_72h = 72;
    public float m_wheel_of_luck_small = 0.5f;
    public float m_wheel_of_luck_medium = 1f;
    public float m_wheel_of_luck_large = 2f;
    public int m_lucky_pack = 4;
}
