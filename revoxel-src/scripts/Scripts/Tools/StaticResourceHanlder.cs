using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

public class StaticResourceHanlder : MonoBehaviour
{
    public static StaticResourceHanlder Instance{ get; set; }
    public event Action on_unload_resources_main_menu;
    // Start is called before the first frame update
    private void Awake()
    {
        Instance = this;
    }

    public void UnloadResourcesMainMenu()
    {
        on_unload_resources_main_menu?.Invoke();
    }
}
