using System;
using UnityEngine;


[CreateAssetMenu(fileName = "OfflineRewardConfig", menuName = "Scriptable Object/ new OfflineRewardConfig")]
public class OfflineRewardConfig : ScriptableObject
{
    public OfflineRewardParameters m_offline_reward;
}

[Serializable]
public class OfflineRewardParameters
{
    public int time_hours;
    public int energy_value;
    public int soft_currency_value;
    public int hard_currency_value;
}
