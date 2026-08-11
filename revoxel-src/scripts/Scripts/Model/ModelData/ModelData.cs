using System;
using System.Collections.Generic;
using System.Linq;
using Storage;

namespace Model
{
    public class ModelData : IPersistence
    {
        public DataGame DataGame { get; set; } = new DataGame();

        public object Persistence
        {
            get { return DataGame; }
            set
            {
                DataGame = (DataGame) value;
            }
        }

        public Character GetCharacter(GlobalEnum.TypeCharacter character_id)
        {
           Character character = DataGame.m_characters.FirstOrDefault(x => x.m_character_id == character_id);
           return character;
        }

        public IItem GetItem<T>() where T : IItem
        {
            var result = DataGame.Items.Find(item => item.GetType() == typeof(T));
            return result;
        }

        public IItem GetItem(string itemId)
        {
            var result = DataGame.Items.Find(item => item.Id == itemId);
            return result;
        }

        public ChestKey GetChestKey(GlobalEnum.RankType m_rank_chest_key)
        {
            var result = DataGame.m_chest_keys.Find(x => x.m_rank_key == m_rank_chest_key);
            return result;
        }

        public void AddChestKey(GlobalEnum.RankType m_rank_chest_key, int value)
        {
            var chest_key = DataGame.m_chest_keys.Find(x => x.m_rank_key == m_rank_chest_key);
            if(chest_key!=null)
            {
                chest_key.m_count += value;
            }
            else
            {
                ChestKey key = new ChestKey
                {
                    m_count = value,
                    m_rank_key = m_rank_chest_key
                };
                DataGame.m_chest_keys.Add(key);
            }
        }

        public void RemoveChestKey(GlobalEnum.RankType m_rank_chest_key, int value)
        {
            var chest_key = DataGame.m_chest_keys.Find(x => x.m_rank_key == m_rank_chest_key);
            if (chest_key != null)
            {
                chest_key.m_count -= value;
                if (chest_key.m_count <= 0)
                {
                    chest_key.m_count = 0;
                    DataGame.m_chest_keys.Remove(chest_key);
                }
            }
        }

        public void AddItem<T>(T addItem) where T : IItem
        {
            var item = DataGame.Items.Find(i => i.Id == addItem.Id);
            if (item == null)
                DataGame.Items.Add(addItem);
            else
                item.Value += addItem.Value;
        }

        public ChapterInfo GetChapterInfo(int chapter)
        {
            ChapterInfo chapter_info = DataGame.m_list_chapters_info.FirstOrDefault(x => x.m_chapter == chapter);
            return chapter_info;
        }

        public void BattlePassPurchased()
        {
            GetItem<HardCurrency>().Value += 500;
            DataGame.m_battle_pass_data.purchased = true;
        }
    }
}