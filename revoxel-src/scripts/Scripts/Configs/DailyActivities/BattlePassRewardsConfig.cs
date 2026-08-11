using System;
using System.Collections.Generic;
using UnityEngine;


[CreateAssetMenu(fileName = "BattlePassRewardsConfig", menuName = "Scriptable Object/ new BattlePassRewardsConfig")]
public class BattlePassRewardsConfig : ScriptableObject
{
    public List<BattlePassRewardParameters> m_battle_pass_rewards;
}

[Serializable]
public class BattlePassRewardParameters
{
    public int lvl;
    public int exp;
    public int lvl_upgrade_cost;
    public GlobalEnum.BattlePassRewardChestIcon ui_chest;
    public GlobalEnum.RewardType reward_1;
    public GlobalEnum.RewardType reward_2;
    public GlobalEnum.RewardType reward_3;
    public GlobalEnum.RewardType reward_4;
    public GlobalEnum.RewardType reward_5;
    public GlobalEnum.RewardType reward_6;
    public int value_min_1;
    public int value_min_2;
    public int value_min_3;
    public int value_min_4;
    public int value_min_5;
    public int value_min_6;
    public int value_max_1;
    public int value_max_2;
    public int value_max_3;
    public int value_max_4;
    public int value_max_5;
    public int value_max_6;
}