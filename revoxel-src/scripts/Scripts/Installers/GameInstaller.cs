using System.Collections;
using System.Collections.Generic;
using GameCore.Scripts.Rewards;
using UnityEngine;
using Zenject;
using Model;
using Storage;
public class GameInstaller : MonoInstaller<GameInstaller>
{
    public override void InstallBindings()
    {
        Container.Bind<SaveManager>().AsSingle();
        Container.Bind<ModelData>().AsSingle();
        Container.Bind<IStorage>().To<Storage.Storage>().AsSingle();
        Container.Bind<DailyQuestsTracker>().AsSingle();
    }
}
