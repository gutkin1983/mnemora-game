using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using GameCore.Scripts.Configs.Chapters;
using UnityEngine;
#if UNITY_EDITOR
#if UNITY_5_3_OR_NEWER
using UnityEngine.Networking;
#else
using UnityEngine.Experimental.Networking;
#endif
using UnityEditor;
#endif

#if UNITY_EDITOR
public class CSVImportChapterConfig : Editor
{
    [MenuItem("Tools/SyncGoogleDoc/ChapterConfig")]
    static void Init()
    {
        string url = EditorInputDialog.Show( "Doc URL", "Enter doc URL", "" );
        if(string.IsNullOrEmpty(url)) return;
        
        string assetName = EditorInputDialog.Show( "Asset name", "Enter asset name", "ChapterConfig_" );
        if(string.IsNullOrEmpty(assetName)) return;
        string assetfile = "Assets/GameCore/Configs/ChapterConfigurations/"+assetName+".asset";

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
            ChapterConfig gm = AssetDatabase.LoadAssetAtPath<ChapterConfig>(assetfile);
            if (gm == null)
            {
                gm = new ChapterConfig();
                AssetDatabase.CreateAsset(gm, assetfile);
            }

            ChapterLevelConfigRaw[] array = new ChapterLevelConfigRaw[500];
            //gm.m_levels.CopyTo(array);
            array = CSVSerializer.Deserialize<ChapterLevelConfigRaw>(rows);
            
            List<ChapterLevelConfig> list = new List<ChapterLevelConfig>();
            foreach (var chapterLevelConfigRaw in array)
            {
                var chapterLevelConfig = new ChapterLevelConfig();
                chapterLevelConfig.lvl = chapterLevelConfigRaw.lvl;
                chapterLevelConfig.npc_min = chapterLevelConfigRaw.npc_min;
                chapterLevelConfig.npc_max = chapterLevelConfigRaw.npc_max;
                chapterLevelConfig.matrix_of_luck = chapterLevelConfigRaw.matrix_of_luck == "yes";
                chapterLevelConfig.battle_master = chapterLevelConfigRaw.battle_master == "yes";
                chapterLevelConfig.npc_power.melee_hp_bonus = chapterLevelConfigRaw.melee_hp_bonus;
                chapterLevelConfig.npc_power.melee_dmg_bonus = chapterLevelConfigRaw.melee_dmg_bonus;
                chapterLevelConfig.npc_power.range_hp_bonus = chapterLevelConfigRaw.range_hp_bonus;
                chapterLevelConfig.npc_power.range_dmg_bonus = chapterLevelConfigRaw.range_dmg_bonus;
                chapterLevelConfig.npc_power.boss_hp_bonus = chapterLevelConfigRaw.boss_hp_bonus;

                if (!string.IsNullOrEmpty(chapterLevelConfigRaw.chank_id))
                {
                    foreach (var chank_id in chapterLevelConfigRaw.chank_id
                        .Split(new string[] {"\n", "\r", "\n\r", "\r\n"}, StringSplitOptions.RemoveEmptyEntries))
                    {
                        try
                        {
                            var guid = AssetDatabase.FindAssets(chank_id)[0];
                            var asset = AssetDatabase.LoadAssetAtPath(AssetDatabase.GUIDToAssetPath(guid), typeof(GameObject)) as GameObject;
                            chapterLevelConfig.chanks.Add(asset.GetComponent<Chank_Obstucles_n_Resps>());        
                        }
                        catch (Exception e)
                        {
                            Console.WriteLine("Chank asset with id "+chank_id+" not found");
                            throw;
                        }
                    }
                }
                
                if (!string.IsNullOrEmpty(chapterLevelConfigRaw.npc))
                {
                    foreach (var enemyString in chapterLevelConfigRaw.npc
                        .Split(new string[] {"\n", "\r", "\n\r", "\r\n"}, StringSplitOptions.RemoveEmptyEntries))
                    {
                        chapterLevelConfig.npcs.Add((GlobalEnum.IDs_NPC)Enum.Parse(typeof(GlobalEnum.IDs_NPC), enemyString));
                    }
                }

                list.Add(chapterLevelConfig);
            }

            // gm.m_gopa = CSVSerializer.Deserialize<QuestsConfig.PrestigeLevel>(rows);
            gm.m_chapter_levels = list;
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