using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using System;
using Zenject;
using Model;
using TMPro;
using I2.Loc;
using System.Linq;

public class GameOverResult : MonoBehaviour
{
    // Start is called before the first frame update
    [SerializeField] GameObject m_my_view;
    [SerializeField] Button m_button_exit;
    [SerializeField] TextMeshProUGUI m_text_value_stage;
    [SerializeField] LocalizationParamsManager m_chapter_term;
    [SerializeField] Localize m_main_text;
    [SerializeField] Image m_win_image;
    [SerializeField] Image m_lose_image;
    [SerializeField] GameObject m_grid_loot_slots;
    [SerializeField] GameObject m_prefab_slot_xp;
    [SerializeField] GameObject m_prefab_slot_bit_coins;
    [SerializeField] GameObject m_prefab_slot_inventory;
    [SerializeField] ListInventoryScrollsConfig m_scrolls_config;
    [SerializeField] ListInventoryItemConfig m_items_config;
    public float delay_slot_appier = 0.5f;

    [Inject] ModelData m_model;

    public bool IsGameOverPopUpSet
    {
        get => m_my_view.activeSelf;
    }

    public void EnableResultScreen(bool value, Action exit_action)
    {
        m_my_view.SetActive(value);
        StartCoroutine(SetLootSector());
        m_button_exit.onClick.RemoveAllListeners();
        m_button_exit.onClick.AddListener(()=> exit_action?.Invoke());
        m_text_value_stage.text = $"{ m_model.DataGame.m_cleansable_data_player.current_level-1}";
        m_chapter_term.SetParameterValue("VALUE", m_model.DataGame.current_chapter.ToString());
        m_main_text.SetTerm("game_over_text_game_over");
        m_win_image.gameObject.SetActive(false);
        m_lose_image.gameObject.SetActive(true);
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.game_over);
    }

    public void EnableResultScreenWin(bool value, Action exit_action)
    {
        m_my_view.SetActive(value);
        StartCoroutine(SetLootSector());
        m_button_exit.onClick.RemoveAllListeners();
        m_button_exit.onClick.AddListener(() => exit_action?.Invoke());
        m_text_value_stage.text = $"{ m_model.DataGame.m_cleansable_data_player.current_level-1}";
        m_chapter_term.SetParameterValue("VALUE", m_model.DataGame.current_chapter.ToString());
        m_main_text.SetTerm("win_text_win");
        m_win_image.gameObject.SetActive(true);
        m_lose_image.gameObject.SetActive(false);
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.game_win);
    }

    private IEnumerator SetLootSector()
    {
        yield return new WaitForSeconds(2f);
        if (m_model.DataGame.m_cleansable_data_player.m_temporary_xp_reputation > 0)
        {
            GameObject gameobj_instance = Instantiate(m_prefab_slot_xp, m_grid_loot_slots.transform);
            LootSlotView slot_instance = gameobj_instance.GetComponent<LootSlotView>();
            string value_text = $"x{m_model.DataGame.m_cleansable_data_player.m_temporary_xp_reputation.ToString()}";
            slot_instance.SetSlot(value_text);
        }
        yield return new WaitForSeconds(delay_slot_appier);
        if (m_model.DataGame.m_cleansable_data_player.m_temporary_bit_coin_reward > 0)
        {
            GameObject gameobj_instance = Instantiate(m_prefab_slot_bit_coins, m_grid_loot_slots.transform);
            LootSlotView slot_instance = gameobj_instance.GetComponent<LootSlotView>();
            string value_text = $"x{m_model.DataGame.m_cleansable_data_player.m_temporary_bit_coin_reward.ToString()}";
            slot_instance.SetSlot(value_text);
        }
        List<LootSlotView> m_current_list_scrolls = new List<LootSlotView>();
        for (int i = 0; i < m_model.DataGame.m_cleansable_data_player.m_temporary_scrolls_reward.Count; i++)
        {
            LootSlotView loot_slot = m_current_list_scrolls.FirstOrDefault(x => x.m_scroll_id == m_model.DataGame.m_cleansable_data_player.m_temporary_scrolls_reward[i]);
            if (loot_slot == null)
            {
                GameObject gameobj_instance = Instantiate(m_prefab_slot_inventory, m_grid_loot_slots.transform);
                LootSlotView slot_instance = gameobj_instance.GetComponent<LootSlotView>();
                slot_instance.m_scroll_id = m_model.DataGame.m_cleansable_data_player.m_temporary_scrolls_reward[i];
                ScrollConfig scr_config = m_scrolls_config.m_list_all_scrolls.FirstOrDefault(x => x.m_id_scrolls_item == m_model.DataGame.m_cleansable_data_player.m_temporary_scrolls_reward[i]);
                if (scr_config != null)
                {
                    slot_instance._count_items += 1;
                    slot_instance.SetSlotInventoryScrolls(scr_config.itemSprite);
                    m_current_list_scrolls.Add(slot_instance);
                }
                yield return new WaitForSeconds(delay_slot_appier);
            }
            else
            {
                loot_slot._count_items += 1;
                loot_slot.UpdateSlotInventoryScrolls();
            }
        }

        for (int i = 0; i < m_model.DataGame.m_cleansable_data_player.m_temporary_items_reward.Count; i++)
        {
            GameObject gameobj_instance = Instantiate(m_prefab_slot_inventory, m_grid_loot_slots.transform);
            LootSlotView slot_instance = gameobj_instance.GetComponent<LootSlotView>();
            ItemConfig scr_config = m_items_config.m_list_all_items.FirstOrDefault(x => x.m_id_ammunition_item == m_model.DataGame.m_cleansable_data_player.m_temporary_items_reward[i]);
            if (scr_config != null)
            {
                slot_instance.SetSlotInventoryAmmunition(scr_config.itemSprite);
            }
        }
    }
}
