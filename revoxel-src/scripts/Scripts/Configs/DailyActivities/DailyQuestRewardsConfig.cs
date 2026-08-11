using System;
using System.Collections.Generic;
using UnityEngine;


[CreateAssetMenu(fileName = "DailyQuestsRewardsConfig", menuName = "Scriptable Object/ new DailyQuestsRewardsConfig")]
public class DailyQuestRewardsConfig : ScriptableObject
{
    public List<DailyQuestRewardsParameters> m_daily_quest_rewards;
}

[Serializable]
public class DailyQuestRewardsParameters
{
    public int chest_exp;
    public GlobalEnum.RewardType reward_1;
    public GlobalEnum.RewardType reward_2;
    public int count_1;
    public int count_2;
}