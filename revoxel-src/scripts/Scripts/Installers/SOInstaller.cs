using System.Collections;
using System.Collections.Generic;
using GameCore.Scripts.Configs.Balance;
using UnityEngine;
using Zenject;

[CreateAssetMenu(fileName = "SOInstaller", menuName = "Scriptable Object/New SOInstaller")]
public class SOInstaller : ScriptableObjectInstaller
{
    public ChaptersConfig m_chapters_config;
    public ListInventoryItemConfig m_inventory_items_config;
    public ListInventoryScrollsConfig m_inventory_scrolls_config;
    public SkillsBalanceValuesConfig m_SkillsSkillsBalanceValuesConfig;

    public override void InstallBindings()
    {
        Container.BindInstances( m_SkillsSkillsBalanceValuesConfig);
    }
}
