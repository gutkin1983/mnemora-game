using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using GameCore.Scripts.Configs.Balance;
using System.Runtime.CompilerServices;
using Zenject;

public class SO_CONFIGS : MonoBehaviour 
{
    public ListInventoryItemConfig m_inventory_items_config;
    public ListInventoryScrollsConfig m_inventory_scrolls_config;
    public SkillsBalanceValuesConfig m_SkillsSkillsBalanceValuesConfig;

    public static SO_CONFIGS Instance;

    [Inject]
    private void Initialize()
    {
        Instance = this;
    }
    private void Awake()
    {
        DontDestroyOnLoad(this);
    }
}
