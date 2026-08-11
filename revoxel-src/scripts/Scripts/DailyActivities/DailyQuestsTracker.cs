using System;
using System.Linq;
using Model;
using Zenject;

namespace GameCore.Scripts.Rewards
{
    public class DailyQuestsTracker
    {
        [Inject] private ModelData m_model;
        [Inject] private SaveManager m_save_loader;
        public event Action ActionTracked;
            
        public void TrackQuestAction(GlobalEnum.DailyQuestType questType, int value)
        {
            if (questType != GlobalEnum.DailyQuestType.enter_the_game && !m_model.DataGame.is_tutor_shop_inventory_finished) return;
            
            var questProgress =
                m_model.DataGame.m_daily_quests_data.quests_progress.FirstOrDefault(_qp => _qp.type == questType);

            if (questProgress != null)
            {
                questProgress.current_value += value;
            }

            m_save_loader.SaveData();
            ActionTracked?.Invoke();
        }
    }
}