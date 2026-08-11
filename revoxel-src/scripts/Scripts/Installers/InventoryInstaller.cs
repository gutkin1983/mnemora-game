using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using Zenject;

public class InventoryInstaller : MonoInstaller<InventoryInstaller>
{
    public override void InstallBindings()
    {
        Container.Bind<InventoryController>().FromInstance(FindObjectOfType<InventoryController>()).AsSingle();
        Container.Bind<InvetoryBag>().FromInstance(FindObjectOfType<InvetoryBag>()).AsSingle();
        Container.Bind<CurrentEqipment>().FromInstance(FindObjectOfType<CurrentEqipment>()).AsSingle();
        Container.Bind<CurEqipItem>().FromInstance(FindObjectOfType<CurEqipItem>()).AsSingle();
    }
}