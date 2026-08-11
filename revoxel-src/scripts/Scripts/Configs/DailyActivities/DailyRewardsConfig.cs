using System;
using System.Collections.Generic;
using UnityEngine;


[CreateAssetMenu(fileName = "DailyRewardsConfig", menuName = "Scriptable Object/ new DailyRewardsConfig")]
public class DailyRewardsConfig : ScriptableObject
{
    public List<DailyRewardParameters> m_daily_rewards;
}

[Serializable]
public class DailyRewardParameters
{
    public int day;
    public GlobalEnum.RewardType reward_1;
    public GlobalEnum.RewardType reward_2;
    public GlobalEnum.RewardType reward_3;
    public GlobalEnum.RewardType reward_4;
    public GlobalEnum.RewardType reward_5;
    public GlobalEnum.RewardType reward_6;
    public int count_1;
    public int count_2;
    public int count_3;
    public int count_4;
    public int count_5;
    public int count_6;
}

