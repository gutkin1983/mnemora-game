using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using GameCore.Scripts.Rewards;
using Model;
using UnityEngine;
using Zenject;
using Random = UnityEngine.Random;


public class ObtainRewardsController : MonoBehaviour
{
    [Inject] private ModelData m_model;
    [Inject] private SaveManager m_save_loader;
    [Inject] private InventoryController m_inventory_controller;
    [Inject] private DailyRewardsConfig m_daily_rewards_config;
    [Inject] private RewardsConfig m_rewards_config;
    private ListInventoryItemConfig m_items_config;
    private ListInventoryScrollsConfig m_scrolls_config;
    [Inject] private AdsManager m_ads_manager;

    [SerializeField] private Canvas canvas;
    [SerializeField] private ObtainRewardsPopup obtain_rewards_popup;
    [SerializeField] private GameObject rewardItemViewPrefab;
    [SerializeField] private GameObject rewardItemEffectPrefab;

    private List<RewardValue> m_reward_values;
    private List<RewardItemView> m_reward_item_views = new List<RewardItemView>();
    private List<GameObject> m_reward_item_effects = new List<GameObject>();

    private Action onFinish;

    [Inject]
    private void Initialize()
    {
        m_scrolls_config = SO_CONFIGS.Instance.m_inventory_scrolls_config;
        m_items_config = SO_CONFIGS.Instance.m_inventory_items_config;

    }
    public void InitializeObtainRewardsModule(Camera worldCamera)
    {
        canvas.worldCamera = worldCamera;
        obtain_rewards_popup.closeArea.onClick.AddListener(ClosePopup);
    }

    public void OpenPopup(List<RewardValue> rewardValues, Action onFinish = null)
    {
        canvas.gameObject.SetActive(true);
        m_reward_values = UnfoldRewards(rewardValues);
        m_reward_values = FoldRewards(m_reward_values);
        CreateItemViews(m_reward_values);
        this.onFinish = onFinish;
    }

    public void ClosePopup()
    {
        ObtainRewards(m_reward_values);
        canvas.gameObject.SetActive(false);
        onFinish?.Invoke();
    }

    public void ApplyItemView(RewardItemView rewardItemView, RewardValue rewardValue)
    {
        switch (rewardValue.type)
        {
            case GlobalEnum.RewardType.blueprints:
                rewardItemView.icon.sprite = m_scrolls_config.m_list_all_scrolls
                    .Find(sc => sc.m_id_scrolls_item == rewardValue.scrollId).itemSprite;
                break;
            case GlobalEnum.RewardType.equipment:
                rewardItemView.icon.sprite = m_items_config.m_list_all_items
                    .Find(ic => ic.m_id_ammunition_item == rewardValue.equipmentId).itemSprite;
                rewardItemView.value_container.SetActive(false);
                rewardItemView.cell.sprite = m_rewards_config.m_rank_icons.Find(rip => rip.rankType == rewardValue.rank)
                    .backgroundSprite;
                break;
            default:
                var rewardConfig = m_rewards_config.m_rewards_icons
                    .Find(rip => rip.type == rewardValue.type);
                rewardItemView.icon.sprite = rewardConfig.sprite;
                if (rewardConfig.backgroundSprite != null) rewardItemView.cell.sprite = rewardConfig.backgroundSprite;
                break;
        }

        if (rewardValue.value == 1 || rewardValue.valueMin == 1 && rewardValue.valueMax == 1)
        {
            rewardItemView.value_container.SetActive(false);
        }
        else if (rewardValue.value != 0)
        {
            rewardItemView.value_container.SetActive(true);
            rewardItemView.value_text.text = $"X{rewardValue.value}";
        }
        else if (rewardValue.valueMin != 0 && rewardValue.valueMax != 0)
        {
            rewardItemView.value_container.SetActive(true);
            rewardItemView.value_text.text = $"X{ShortValue(rewardValue.valueMin)}-{ShortValue(rewardValue.valueMax)}";
        }
    }

    private void CreateItemViews(List<RewardValue> rewardValues)
    {
        foreach (var rewardItemView in m_reward_item_views)
        {
            Destroy(rewardItemView.gameObject);
        }
        m_reward_item_views.Clear();
        
        foreach (var effect in m_reward_item_effects)
        {
            Destroy(effect);
        }
        m_reward_item_effects.Clear();
        
        foreach (var rewardValue in rewardValues)
        {
            var rewardItemView = Instantiate(rewardItemViewPrefab, obtain_rewards_popup.itemsContainer)
                .GetComponent<RewardItemView>();
            ApplyItemView(rewardItemView, rewardValue);
            m_reward_item_views.Add(rewardItemView);

            var effect = Instantiate(rewardItemEffectPrefab, obtain_rewards_popup.effectsContainer);
            m_reward_item_effects.Add(effect);
        }
    }

    private void ObtainRewards(List<RewardValue> rewardValues)
    {
        for (int i = 0; i < rewardValues.Count; i++)
        {
            switch (rewardValues[i].type)
            {
                case GlobalEnum.RewardType.bitcoins:
                    m_model.GetItem<BitCoinCurrency>().Value += rewardValues[i].value;
                    break;
                case GlobalEnum.RewardType.gems:
                    m_model.GetItem<HardCurrency>().Value += rewardValues[i].value;
                    break;
                case GlobalEnum.RewardType.energy:
                    m_model.GetItem<EnergyCurrency>().Value += rewardValues[i].value;
                    break;
                case GlobalEnum.RewardType.common_key:
                    m_model.AddChestKey(GlobalEnum.RankType.common, rewardValues[i].value);
                    break;
                case GlobalEnum.RewardType.rare_key:
                    m_model.AddChestKey(GlobalEnum.RankType.rare, rewardValues[i].value);
                    break;
                case GlobalEnum.RewardType.great_key:
                    m_model.AddChestKey(GlobalEnum.RankType.great, rewardValues[i].value);
                    break;
                case GlobalEnum.RewardType.epic_key:
                    m_model.AddChestKey(GlobalEnum.RankType.epic, rewardValues[i].value);
                    break;
                case GlobalEnum.RewardType.blueprints:
                    for (var n = 0; n < rewardValues[i].value; n++)
                    {
                        m_inventory_controller.AddScrollsItem(rewardValues[i].scrollId);
                    }
                    break;
                case GlobalEnum.RewardType.equipment:
                    for (var n = 0; n < rewardValues[i].value; n++)
                    {
                        m_inventory_controller.AddAmunitionItem(rewardValues[i].equipmentId, rewardValues[i].rank, 1);
                    }
                    break;
            }
        }
        
        m_save_loader.SaveData();
    }

    private List<RewardValue> UnfoldRewards(List<RewardValue> rewardValues)
    {
        var result = new List<RewardValue>();
        
        for (int i = 0; i < rewardValues.Count; i++)
        {
            SolveRandom(rewardValues[i]);
            switch (rewardValues[i].type)
            {
                case GlobalEnum.RewardType.random_blueprints:
                    for (int n = 0; n < rewardValues[i].value; n++)
                    {
                        result.Add(new RewardValue(GlobalEnum.RewardType.blueprints, 1, _scrollId:
                            m_rewards_config.m_daily_reward_random_blueprints[
                                Random.Range(0, m_rewards_config.m_daily_reward_random_blueprints.Count)]));
                    }
                    break;
                case GlobalEnum.RewardType.random_common_equipment:
                    for (int n = 0; n < rewardValues[i].value; n++)
                    {
                        result.Add(new RewardValue(GlobalEnum.RewardType.equipment, 1, _equipmentId:
                            m_rewards_config.m_daily_reward_random_equipment[
                                Random.Range(0, m_rewards_config.m_daily_reward_random_equipment.Count)],
                            _rank: GlobalEnum.RankType.common));
                    }
                    break;
                case GlobalEnum.RewardType.random_rare_equipment:
                    for (int n = 0; n < rewardValues[i].value; n++)
                    {
                        result.Add(new RewardValue(GlobalEnum.RewardType.equipment, 1, _equipmentId:
                            m_rewards_config.m_daily_reward_random_equipment[
                                Random.Range(0, m_rewards_config.m_daily_reward_random_equipment.Count)],
                            _rank: GlobalEnum.RankType.rare));
                    }
                    break;
                case GlobalEnum.RewardType.random_great_equipment:
                    for (int n = 0; n < rewardValues[i].value; n++)
                    {
                        result.Add(new RewardValue(GlobalEnum.RewardType.equipment, 1, _equipmentId:
                            m_rewards_config.m_daily_reward_random_equipment[
                                Random.Range(0, m_rewards_config.m_daily_reward_random_equipment.Count)],
                            _rank: GlobalEnum.RankType.great));
                    }
                    break;
                case GlobalEnum.RewardType.random_epic_equipment:
                    for (int n = 0; n < rewardValues[i].value; n++)
                    {
                        result.Add(new RewardValue(GlobalEnum.RewardType.equipment, 1, _equipmentId:
                            m_rewards_config.m_daily_reward_random_equipment[
                                Random.Range(0, m_rewards_config.m_daily_reward_random_equipment.Count)],
                            _rank: GlobalEnum.RankType.epic));
                    }
                    break;
                case GlobalEnum.RewardType.knowledge_book:
                    result.Add(new RewardValue(GlobalEnum.RewardType.blueprints, rewardValues[i].value, _scrollId:
                        GlobalEnum.IDsScrollsEquipment.scrollKnowledgeBook));
                    break;
                default:
                    result.Add(rewardValues[i]);
                    break;
            }
        }

        return result;
    }

    private void SolveRandom(RewardValue rewardValue)
    {
        if (rewardValue.value == 0 && rewardValue.valueMin > 0 && rewardValue.valueMax > 0)
        {
            int step = 1;
            if (rewardValue.valueMax >= 100) step = 10;
            if (rewardValue.valueMax >= 1000) step = 100;

            rewardValue.value = Random.Range(rewardValue.valueMin / step, rewardValue.valueMax / step) * step;
        }
    }

    private List<RewardValue> FoldRewards(List<RewardValue> rewardValues)
    {
        var result = new List<RewardValue>();
        RewardValue findRewardValue;
        
        for (int i = 0; i < rewardValues.Count; i++)
        {
            switch (rewardValues[i].type)
            {
                case GlobalEnum.RewardType.bitcoins:
                case GlobalEnum.RewardType.gems:
                case GlobalEnum.RewardType.energy:
                    findRewardValue = result.FirstOrDefault(rv => rv.type == rewardValues[i].type);
                    if (findRewardValue != null)
                    {
                        findRewardValue.value += rewardValues[i].value;
                    }
                    else
                    {
                        result.Add(rewardValues[i]);
                    }
                    break;
                case GlobalEnum.RewardType.blueprints:
                    findRewardValue = result.FirstOrDefault(
                        rv => rv.type == GlobalEnum.RewardType.blueprints && rv.scrollId == rewardValues[i].scrollId);
                    if (findRewardValue != null)
                    {
                        findRewardValue.value += rewardValues[i].value;
                    }
                    else
                    {
                        result.Add(rewardValues[i]);
                    }
                    break;
                default:
                    result.Add(rewardValues[i]);
                    break;
            }
        }

        return result;
    }
    
    private string ShortValue(int value)
    {
        if (value > 999)
        {
            return $"{((float) value / 1000).ToString(CultureInfo.InvariantCulture)}K";
        }
        else
        {
            return value.ToString();
        }
    }
}
