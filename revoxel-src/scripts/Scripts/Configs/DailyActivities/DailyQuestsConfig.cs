using System;
using System.Collections.Generic;
using UnityEngine;


[CreateAssetMenu(fileName = "DailyQuestsConfig", menuName = "Scriptable Object/ new DailyQuestsConfig")]
public class DailyQuestsConfig : ScriptableObject
{
    public List<DailyQuestParameters> m_daily_quests;
}

[Serializable]
public class DailyQuestParameters
{
    public GlobalEnum.DailyQuestType quest;
    public int value;
    public int xp;
    public string name;
    public GlobalEnum.DailyQuestRedirect redirect;
}