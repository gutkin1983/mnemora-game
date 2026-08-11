    using System;
    using System.Collections.Generic;
    using System.IO;
    using System.Linq;
    using UnityEngine;
    using Zenject;
    using UnityEditor;
    using Model;
    using Storage;

public class SaveManager
{
    public const string USER_KEY = "User";
    private IStorage _storage;
    private ModelData m_model_data;
    ChaptersConfig m_chapters_config;

    public SaveManager(IStorage storage, ModelData model)
    {
        _storage = storage;
        m_model_data = model;
    }

    public void SaveData()
    {
        _storage.Save(m_model_data, GetSaveFilePath());
    }
    public void LoadData(Action on_complete, ChaptersConfig chaptersConf = null)
    {
        if(chaptersConf != null) 
            m_chapters_config = chaptersConf;

        if (_storage.HasProperty(GetSaveFilePath()))
        {
            LoadSavingData(on_complete);
        }
        else
        {
            CreateDefaultModel(on_complete);
        }
    }


    public void CreateDefaultModel(Action on_complete = null)
    {
        var BitCoinCurrency = new BitCoinCurrency
        {
            Value = 0,
            Id = "BitCoin",
        };

        var Reputation_level = new ReputationLevel
        {
            Value = 1,
            Id = "ReputationLevel"
        };

        var temporary_level_character = new TemporaryLevelCharacter
        {
            Value = 1,
            Id = "TempLevelChar"
        };
        var temporary_bit_coins = new TemporaryBitCoins
        {
            Value = 0,
            Id = "TempBitCoins"
        };
        var energy_currency = new EnergyCurrency
        {
            Value = 20,
            Id = "EnergyCurrency"
        };
        var hard_currency = new HardCurrency
        {
            Value = 50,
            Id = "HardCurrency"
        };
        Character character = new Character
        {
            m_character_id = GlobalEnum.TypeCharacter.character_main,
            m_level_character = 1
        };
        ModelItemAmmunition default_weapon = new ModelItemAmmunition
        {
            m_my_id_string = "default_bow",
            m_id_ammunition_item = GlobalEnum.IDsItemsEquipment.char_main_weapon_bow,
            m_level_item = 1,
            m_item_type_ammunition = GlobalEnum.ItemType.weapon,
            m_rank = GlobalEnum.RankType.common
        };
        ModelItemAmmunition default_head = new ModelItemAmmunition
        {
            m_my_id_string = "default_head_mask",
            m_id_ammunition_item = GlobalEnum.IDsItemsEquipment.char_main_head_mask,
            m_level_item = 1,
            m_item_type_ammunition = GlobalEnum.ItemType.head,
            m_rank = GlobalEnum.RankType.common
        };

        ModelItemAmmunition default_legs = new ModelItemAmmunition
        {
            m_my_id_string = "default_black_boots",
            m_id_ammunition_item = GlobalEnum.IDsItemsEquipment.char_main_legs_blackboots,
            m_level_item = 1,
            m_item_type_ammunition = GlobalEnum.ItemType.legs,
            m_rank = GlobalEnum.RankType.common
        };

        ModelItemAmmunition default_body = new ModelItemAmmunition
        {
            m_my_id_string = "default_jacket",
            m_id_ammunition_item = GlobalEnum.IDsItemsEquipment.char_main_body_jacket,
            m_level_item = 1,
            m_item_type_ammunition = GlobalEnum.ItemType.body,
            m_rank = GlobalEnum.RankType.common
        };
        var chapters_info_list = new List<ChapterInfo>();
        for (int i = 0; i < m_chapters_config.m_chapters.Count; i++)
        {
            ChapterInfo chapter_info = new ChapterInfo
            {
                m_chapter = i + 1,
                m_top_level = 1,
                m_max_level = m_chapters_config.m_chapters[i].m_chapter_config.m_chapter_levels.Count
            };
            chapters_info_list.Add(chapter_info);
        }
        var user_items_equiped = new List<ModelItemAmmunition> { default_weapon, default_body, default_legs };
        var userItems = new List<IItem> { BitCoinCurrency, Reputation_level, temporary_level_character, temporary_bit_coins, energy_currency, hard_currency };
        var characters = new List<Character> { character };
        m_model_data.DataGame = new DataGame
        {
            Id = "default",
            Items = userItems,
            m_characters = characters,
            m_equiped_items_inventory = user_items_equiped,
            m_list_chapters_info = chapters_info_list
        };
        _storage.On_save_completed += () =>
        {
            LoadSavingData(on_complete);
        };
        _storage.Save(m_model_data, GetSaveFilePath());
    }
    internal void GenerateChaptersInfo()
    {
        var chapters_info_list = new List<ChapterInfo>();
        for (int i = 0; i < m_chapters_config.m_chapters.Count; i++)
        {
            ChapterInfo chapter_info = new ChapterInfo
            {
                m_chapter = i + 1,
                m_top_level = 1,
                m_max_level = m_chapters_config.m_chapters[i].m_chapter_config.m_chapter_levels.Count
            };
            chapters_info_list.Add(chapter_info);
        }
        m_model_data.DataGame.m_list_chapters_info = chapters_info_list;
        SaveData();
    }
    private void LoadSavingData(Action on_complete)
    {
        _storage.Load(m_model_data, GetSaveFilePath(), on_complete);
    }

    private string GetSaveFilePath()
    {
        var saveFileFullpath = Path.GetFullPath(Path.Combine(UnityEngine.Application.persistentDataPath, GlobalConstants.SaveFileLocalFolderName, "SaveFile.bin")).Replace('\\', '/');
        return saveFileFullpath;
    }

#if UNITY_EDITOR
    [MenuItem("File Saving/Open Folder with save data")]
    public static void OpenFolderWithSaveData()
    {
        EditorUtility.RevealInFinder(Path.GetFullPath(Path.Combine(UnityEngine.Application.persistentDataPath, GlobalConstants.SaveFileLocalFolderName)).Replace('\\', '/'));
    }
    [MenuItem("File Saving/Delete all save data")]
    public static void DeleteSaings()
    {
        var saveFileFullpath = Path.GetFullPath(Path.Combine(UnityEngine.Application.persistentDataPath, GlobalConstants.SaveFileLocalFolderName, "SaveFile.bin")).Replace('\\', '/');
        Storage.Storage.DeleteSaveFile(saveFileFullpath);
        PlayerPrefs.DeleteAll();
    }
#endif
}
