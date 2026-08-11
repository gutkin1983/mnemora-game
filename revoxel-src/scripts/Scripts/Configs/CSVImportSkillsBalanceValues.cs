using System.Collections;
using System.Collections.Generic;
using UnityEngine;
#if UNITY_EDITOR
#if UNITY_5_3_OR_NEWER
using GameCore.Scripts.Configs.Balance;
using UnityEngine.Networking;
#else
using UnityEngine.Experimental.Networking;
#endif
using UnityEditor;
#endif

#if UNITY_EDITOR
public class CSVImportSkillsBalanceValues : Editor
{
    [MenuItem("Tools/SyncGoogleDoc/SkillsBalanceValues")]
    static void Init()
    {
        string url = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRUBifZqaSwNOGDvmx7MFgckbFUt7lEi-73kyowvg0OuCNayrStir_x-jdyIVaMC2Bz5Fy48XegTC_Y/pub?gid=827146025&single=true&output=csv";
        string assetfile = "Assets/GameCore/Configs/Balance/_CharacterBalance/SkillsBalanceValues.asset";

        StartCorountine(DownloadAndImport(url, assetfile));
    }

    static IEnumerator DownloadAndImport(string url, string assetfile)
    {
        //WWWForm form = new WWWForm();
        //UnityWebRequest www = UnityWebRequest.Post(url, form);
        UnityWebRequest www = UnityWebRequest.Get(url);
        yield return www.Send();

        while (www.isDone == false)
        {
            yield return new WaitForEndOfFrame();
        }

        if (www.error != null)
        {
            Debug.Log("UnityWebRequest.error:" + www.error);
        }
        else if (www.downloadHandler.text == "" || www.downloadHandler.text.IndexOf("<!DOCTYPE") != -1)
        {
            Debug.Log("Uknown Format:" + www.downloadHandler.text);
        }
        else
        {
            ImportQuestTemp(www.downloadHandler.text, assetfile);
#if DEBUG_LOG || UNITY_EDITOR
            Debug.Log("Imported Asset: " + assetfile);
#endif
        }
    }
    
    static void ImportQuestTemp(string text, string assetfile)
    {
        List<string[]> rows = CSVSerializer.ParseCSV(text);
        if (rows != null)
        {
            SkillsBalanceValuesConfig gm = AssetDatabase.LoadAssetAtPath<SkillsBalanceValuesConfig>(assetfile);
            if (gm == null)
            {
                gm = new SkillsBalanceValuesConfig();
                AssetDatabase.CreateAsset(gm, assetfile);
            }

            SkillBalanceValues[] array = new SkillBalanceValues[500];
            //gm.m_levels.CopyTo(array);
            array = CSVSerializer.Deserialize<SkillBalanceValues>(rows);
            List<SkillBalanceValues> list = new List<SkillBalanceValues>(array);
           // gm.m_gopa = CSVSerializer.Deserialize<QuestsConfig.PrestigeLevel>(rows);
            gm.m_list_skill_values = list;
            EditorUtility.SetDirty(gm);
            AssetDatabase.SaveAssets();
        }
    }

    // coroutine for unity editor

    static void StartCorountine(IEnumerator routine)
    {
        _coroutine.Add(routine);
        if (_coroutine.Count == 1)
            EditorApplication.update += ExecuteCoroutine;
    }
    static List<IEnumerator> _coroutine = new List<IEnumerator>();
    static void ExecuteCoroutine()
    {
        for (int i = 0; i < _coroutine.Count;)
        {
            if (_coroutine[i] == null || !_coroutine[i].MoveNext())
                _coroutine.RemoveAt(i);
            else
                i++;
        }
        if (_coroutine.Count == 0)
            EditorApplication.update -= ExecuteCoroutine;
    }
}
#endif