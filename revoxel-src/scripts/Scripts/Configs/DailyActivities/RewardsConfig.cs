using System;
using System.Collections.Generic;
using UnityEngine;


[CreateAssetMenu(fileName = "RewardsConfig", menuName = "Scriptable Object/ new RewardsConfig")]
public class RewardsConfig : ScriptableObject
{
    public List<RewardsIconParameters> m_rewards_icons;
    public List<BattlePassChestIconParameters> m_chests_icons;
    public List<RewardsRankIconsParameters> m_rank_icons;
    public List<GlobalEnum.IDsScrollsEquipment> m_daily_reward_random_blueprints;
    public List<GlobalEnum.IDsItemsEquipment> m_daily_reward_random_equipment;
    public int m_daily_days;
}

[Serializable]
public class RewardsIconParameters
{
    public GlobalEnum.RewardType type;
    public Sprite sprite;
    public Sprite backgroundSprite;
    public BattlePassIconParameters battlePassFreeIconParameters;
    public BattlePassIconParameters battlePassPaidIconParameters;
}

[Serializable]
public class BattlePassChestIconParameters
{
    public GlobalEnum.BattlePassRewardChestIcon type;
    public BattlePassIconParameters freeIconParameters;
    public BattlePassIconParameters paidIconParameters;
}

[Serializable]
public class BattlePassIconParameters
{
    public Sprite sprite;
    public Rect rect;
}

[Serializable]
public class RewardsRankIconsParameters
{
    public GlobalEnum.RankType rankType;
    public Sprite backgroundSprite;
}