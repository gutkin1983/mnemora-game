using System.Collections;
using System.Collections.Generic;
using UnityEngine;
#if UNITY_EDITOR

using UnityEditor;
#endif

public class ResourceHelper : Editor
{
    // Start is called before the first frame update
    [MenuItem("Tools/SyncGoogleDoc/RegisterEnemies")]
    static void Init()
    {
        ResourceEnemiesPrefabs resource_prefabs_npc = Resources.Load<ResourceEnemiesPrefabs>("Resource_ALL_NPCs");
        Object[] Npc_s = Resources.LoadAll("NPCs", typeof(PersonObjectBase));
        resource_prefabs_npc.m_pull_all_NPC.Clear();
        for(int i=0; i< Npc_s.Length; i++)
        {
            resource_prefabs_npc.m_pull_all_NPC.Add(Npc_s[i] as PersonObjectBase);
        }
        EditorUtility.SetDirty(resource_prefabs_npc);
    }
}
