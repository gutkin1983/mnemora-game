using GameCore.Scripts.Rewards;
using UnityEngine;
using Zenject;

public class DailyActivitiesInstaller : MonoInstaller<DailyActivitiesInstaller>
{
    [SerializeField] private DailyRewardsConfig dailyRewardsConfig;
    [SerializeField] private RewardsConfig rewardsConfig;
    [SerializeField] private DailyQuestsConfig dailyQuestsConfig;
    [SerializeField] private DailyQuestRewardsConfig dailyQuestRewardsConfig;
    [SerializeField] private BattlePassRewardsConfig battlePassPaidRewardsConfig;
    [SerializeField] private BattlePassRewardsConfig battlePassFreeRewardsConfig;
    [SerializeField] private OfflineRewardConfig offlineRewardConfig;
    
    public override void InstallBindings()
    {
        Container.Bind<DailyRewardsController>().FromInstance(FindObjectOfType<DailyRewardsController>()).AsSingle();
        Container.Bind<DailyQuestsController>().FromInstance(FindObjectOfType<DailyQuestsController>()).AsSingle();
        Container.Bind<ObtainRewardsController>().FromInstance(FindObjectOfType<ObtainRewardsController>()).AsSingle();
        Container.Bind<BattlePassController>().FromInstance(FindObjectOfType<BattlePassController>()).AsSingle();
        Container.Bind<DailyRewardsConfig>().FromInstance(dailyRewardsConfig).AsSingle();
        Container.Bind<RewardsConfig>().FromInstance(rewardsConfig).AsSingle();
        Container.Bind<DailyQuestsConfig>().FromInstance(dailyQuestsConfig).AsSingle();
        Container.Bind<DailyQuestRewardsConfig>().FromInstance(dailyQuestRewardsConfig).AsSingle();
        Container.Bind<BattlePassRewardsConfig>().WithId("paid").FromInstance(battlePassPaidRewardsConfig);
        Container.Bind<BattlePassRewardsConfig>().WithId("free").FromInstance(battlePassFreeRewardsConfig);
        Container.Bind<OfflineRewardConfig>().FromInstance(offlineRewardConfig).AsSingle();
    }
}