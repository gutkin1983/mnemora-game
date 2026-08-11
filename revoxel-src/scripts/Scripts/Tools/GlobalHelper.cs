using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class GlobalHelper : MonoBehaviour
{
    public static GlobalHelper Instance { get; set; }
    private void Awake()
    {
        Instance = this;
    }
    // Start is called before the first frame update
    public float SetScaleDeltaTime
    {
        get => Time.timeScale;
        set
        {
            Time.timeScale = value;
            if(value <= 0)
            {
                AudioManager.Instance.SetPlayerRun(true);
            }
            else AudioManager.Instance.SetPlayerRun(false);
        }
    }

    public float SetScaleFixedTime
    {
        get => Time.fixedDeltaTime;
        set
        {
            Time.fixedDeltaTime = value;
        }
    }
}
