using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using Zenject;

public class GameCoreInstaller : MonoInstaller<GameCoreInstaller>
{
    public override void InstallBindings()
    {
        Container.Bind<GameMechanicController>().FromInstance(FindObjectOfType<GameMechanicController>()).AsSingle();
        Container.Bind<CharactersBalanceCalculations>().FromInstance(FindObjectOfType<CharactersBalanceCalculations>()).AsSingle();
        Container.Bind<RouleteAbilitites>().FromInstance(FindObjectOfType<RouleteAbilitites>()).AsSingle();
        Container.Bind<TempLevelCharPanel>().FromInstance(FindObjectOfType<TempLevelCharPanel>()).AsSingle();
        Container.Bind<MainMenuView>().FromInstance(FindObjectOfType<MainMenuView>()).AsSingle();
        Container.Bind<AdsManager>().FromInstance(FindObjectOfType<AdsManager>()).AsSingle();
        Container.Bind<TutorialController>().FromInstance(FindObjectOfType<TutorialController>()).AsSingle();
        Container.Bind<IAPManager>().FromInstance(FindObjectOfType<IAPManager>()).AsSingle();
    }
}
