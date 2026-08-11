using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using UniRx;
using UnityEditor;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.Networking;
using UnityEngine.UI;
using Zenject;
#if UNITY_IOS
using Unity.Advertisement.IosSupport;
#endif

public class LoadingController : MonoBehaviour
{
    public bool is_Check_version=true;
    [SerializeField] GameObject m_loading_circle;
    public static LoadingController Instance = null;

    public event Action OnLoadCompleteEvent = null;
    public bool IsLoading { get; private set; } = false;

    public GameObject m_internet_error_popUP;
    public GameObject m_update_error_popUP;
    public GameObject m_canvas_splash;
    public GameObject m_popUps;
    public Button m_button_upgrade;
    bool is_version_update=false;
    public string m_AppStoreURL = "";
    public string m_GoogleStoreURL = "";
    private SaveManager m_save_manager=null;

    [Inject]
    public void Initialize (SaveManager save_manager)
    {
        m_save_manager = save_manager;
    }

    private void CleanGarbage()
    {
        
        if (m_loading_circle != null)
        {
            UnityEngine.Object[] assets = Resources.LoadAll("LoadingCircle", typeof(Texture2D));
            Destroy(m_loading_circle);
            for(int i =0; i< assets.Length; i++)
            {
                Resources.UnloadAsset(assets[i]);
            }
        }
            
            
    }
    IEnumerator Start()
    {
       
        StaticResourceHanlder.Instance.on_unload_resources_main_menu -= CleanGarbage;
        StaticResourceHanlder.Instance.on_unload_resources_main_menu += CleanGarbage;
        Screen.sleepTimeout = SleepTimeout.NeverSleep;
        QualitySettings.vSyncCount = 0;
        bool is_DataLoaded = false;
        yield return new WaitForSeconds(0.5f);
        var m_chapters_config = Resources.Load<ChaptersConfig>("Main_Chapters_Config");
        m_save_manager.LoadData(() => is_DataLoaded = true, m_chapters_config);
        while (!is_DataLoaded)
        {
            yield return null;
        }
        m_save_manager.SaveData();

#if UNITY_IOS
        Application.targetFrameRate = IsLowIosDevice() ? 30 : 60;
  if (ATTrackingStatusBinding.GetAuthorizationTrackingStatus() ==
     ATTrackingStatusBinding.AuthorizationTrackingStatus.NOT_DETERMINED)
        {
            ATTrackingStatusBinding.RequestAuthorizationTracking();
        }
#else
        //Debug.Log($"device_memory: {SystemInfo.systemMemorySize} MB");

        if (SystemInfo.systemMemorySize <= 1000)
            Application.targetFrameRate = 30; 
        else
            Application.targetFrameRate = 60;

#endif

        if (Instance == null)
        {
            Instance = this;
        }
        else
        {
            Destroy(gameObject);
            yield return null;
        }

        IsLoading = true;
     
        DontDestroyOnLoad(gameObject);
        StartCoroutine(LoadCoroutine());
    }

    private IEnumerator LoadCoroutine()
    {
        yield return new WaitForSeconds(1.5f);
        if(Application.internetReachability== NetworkReachability.NotReachable)
        {
            while(Application.internetReachability == NetworkReachability.NotReachable)
            {
                m_popUps.SetActive(true);
                m_internet_error_popUP.SetActive(true);
                yield return null;
            }
        }
        m_popUps.SetActive(false);
        m_internet_error_popUP.SetActive(false);

/* CHECH VERSION
        if(is_Check_version)
        {
            StartCoroutine(CheckVersion());
            while (!is_version_update)
                yield return null;
        }
*/
        m_loadingScreenController.Initialize();
        m_Splash_screen.SetActive(false);
        yield return null;

        m_loadingScreenController.ChangeProgress(.25f);
        AsyncOperation async_scene = SceneManager.LoadSceneAsync(GlobalEnum.Scenes.InitializeScene.ToString(), LoadSceneMode.Additive);
        while (!async_scene.isDone)
        {
            yield return null;
        }
        m_loadingScreenController.ChangeProgress(.75f);
        StartCoroutine(LoadGame());

    }

    private IEnumerator LoadGame(bool is_reloading = false)
    {
        for(int i=0; i< m_list_names_loading_scenes.Count; i++)
        {
            AsyncOperation async_scene = SceneManager.LoadSceneAsync(m_list_names_loading_scenes[i].ToString(), LoadSceneMode.Additive);
            while(!async_scene.isDone)
            {
                yield return null;
            }
            if(m_list_names_loading_scenes[i].ToString() == "MainGame")
            {
                Scene main_scene = SceneManager.GetSceneByName(m_list_names_loading_scenes[i].ToString());
                SceneManager.SetActiveScene(main_scene);
            }
            yield return null;
        }
        bool is_awaking_initialize_finished = false;
        StartCoroutine(FindObjectOfType<MainMenuView>().InitializeModules(this,()=> is_awaking_initialize_finished = true,is_reloading));
        while(!is_awaking_initialize_finished)
        {
            yield return null;
        }            
        yield return new WaitForSeconds(1f);
        m_loadingScreenController.ChangeProgress(1f);
        var time = 0f;
        while (time < .5f)
        {
            time += Time.deltaTime;
            yield return null;
        }
        m_loadingScreenController.EndProgress();
        m_camera.gameObject.SetActive(false);
        m_loadingScreenController.DeInitialize();
        IsLoading = false;
        OnLoadCompleteEvent?.Invoke();
        StartCoroutine(CheckInternet());
        yield return null;
    }

    public void StartReloadScenes()
    {
        StartCoroutine(ReloadGameScenes());
    }

    internal IEnumerator ReloadGameScenes()
    {
        m_camera.gameObject.SetActive(true);
        m_canvas_splash.SetActive(true);
        for (int i = 0; i < m_list_names_loading_scenes.Count; i++)
        {
            Scene scene = SceneManager.GetSceneByName(m_list_names_loading_scenes[i].ToString());
            if(scene.IsValid())
            {
                AsyncOperation async_scene = SceneManager.UnloadSceneAsync(m_list_names_loading_scenes[i].ToString());
                while (!async_scene.isDone)
                {
                    yield return null;
                }
                yield return null;
            }
            yield return null;
        }
        StartCoroutine(LoadGame(true));
    }

    internal IEnumerator UnloadGameScene(string name_scene)
    {
            AsyncOperation async_scene = SceneManager.UnloadSceneAsync(name_scene);
            while (!async_scene.isDone)
            {
                yield return null;
            }
        Resources.UnloadUnusedAssets();
        yield return null;
    }

    IEnumerator CheckInternet()
    {
        while(true)
        {
            yield return new WaitForSeconds(7f);
            if (Application.internetReachability == NetworkReachability.NotReachable)
            {
                while (Application.internetReachability == NetworkReachability.NotReachable)
                {
                    m_canvas_splash.SetActive(true);
                    m_popUps.SetActive(true);
                    m_internet_error_popUP.SetActive(true);
                    
                    yield return null;
                }
            }
            m_popUps.SetActive(false);
            m_internet_error_popUP.SetActive(false);
            yield return null;
            
        }
    }
    /*
    IEnumerator CheckVersion()
    {
        string url = "https://docs.google.com/spreadsheets/d/e/2PACX-1vR2iQHSI8pntJ9-phNcsMpf4hlHolCO6MtsZk82eq6kK4MSMOkEYiiy5VzRKbiiRUblc3jPNfMDTVRw/pub?gid=0&single=true&output=csv";
        yield return null;

        UnityWebRequest www = UnityWebRequest.Get(url);
        yield return www.Send();

        while (www.isDone == false)
        {
            yield return new WaitForEndOfFrame();
        }

        if (www.error != null)
        {
            Debug.Log("UnityWebRequest.error:" + www.error);
            is_version_update = true;
            m_popUps.SetActive(false);
            m_update_error_popUP.SetActive(false);
        }
        else if (www.downloadHandler.text == "" || www.downloadHandler.text.IndexOf("<!DOCTYPE") != -1)
        {
            Debug.Log("Uknown Format:" + www.downloadHandler.text);
            is_version_update = true;
            m_popUps.SetActive(false);
            m_update_error_popUP.SetActive(false);
        }
        else
        {
            List<string[]> rows = CSVSerializer.ParseCSV(www.downloadHandler.text);
            if(rows.Count>0)
            {
                if (rows[1].Length >= 3)
                {
                    string version = rows[1][0];
                    string app_store_url = rows[1][1];
                    string google_store_url = rows[1][2];
                    string is_check_version = rows[1][3];
                    if (m_AppStoreURL == "")
                        m_AppStoreURL = app_store_url;
                    if (m_GoogleStoreURL == "")
                        m_GoogleStoreURL = google_store_url;
                    //Debug.Log(Application.version);
                    //Debug.Log(version[0]);
                    if (Application.version != version && is_check_version != "false")
                    {
                        while (Application.version != version)
                        {
                            is_version_update = false;
                            m_popUps.SetActive(true);
                            m_update_error_popUP.SetActive(true);
                            m_button_upgrade.onClick.RemoveAllListeners();
#if UNITY_ANDROID
                            m_button_upgrade.onClick.AddListener(OpenGoogleStore);
#elif UNITY_IOS
                            m_button_upgrade.onClick.AddListener(OpenAppStore);
#endif
                            yield return null;
                        }
                    }
                    else
                    {
                        is_version_update = true;
                        m_popUps.SetActive(false);
                        m_update_error_popUP.SetActive(false);
                    }
                }
            }
            is_version_update = true;
            m_popUps.SetActive(false);
            m_update_error_popUP.SetActive(false);
            yield return null;
        }
    }
    */
    private void OpenGoogleStore()
    {
        Application.OpenURL(m_GoogleStoreURL);
    }
    private void OpenAppStore()
    {
        Application.OpenURL(m_AppStoreURL);
    }

    public void ChangeActiveScene(string sceneName)
    {
        StartCoroutine(ChangeActiveSceneAsync(sceneName));
    }
        
    public void ChangeLevelScene(string sceneName)
    {
        StartCoroutine(ChangeLevelSceneAsync(sceneName));
    }
    
    private IEnumerator ChangeActiveSceneAsync(string sceneName)
    {
        m_camera.gameObject.SetActive(true);
        SceneManager.LoadScene(sceneName, LoadSceneMode.Additive);
        yield return SceneManager.UnloadSceneAsync(SceneManager.GetActiveScene());
        SceneManager.SetActiveScene(SceneManager.GetSceneByName(sceneName));
        m_camera.gameObject.SetActive(false);
    }
        
    private IEnumerator ChangeLevelSceneAsync(string sceneName)
    {
        m_camera.gameObject.SetActive(true);
        AsyncOperation unload = SceneManager.UnloadSceneAsync(SceneManager.GetActiveScene());
        while (unload != null && !unload.isDone)
        {
            yield return null;
        }

        if (unload == null)
            yield break;

        var load = SceneManager.LoadSceneAsync(sceneName, LoadSceneMode.Additive);
        while (!load.isDone)
        {
            yield return null;
        }
        while (m_splashScreenNextLevel.IsShow)
        {
            yield return null;
        }
        m_splashScreenNextLevel.DeInitialize();
        SceneManager.SetActiveScene(SceneManager.GetSceneByName(sceneName));
        m_camera.gameObject.SetActive(false);
    }

    public IEnumerator NextLevel(string sceneName, Action reset_old_data)
    {
       // yield return new WaitForSeconds(1);
        m_camera.gameObject.SetActive(true);
        m_splashScreenNextLevel.Initialize(reset_old_data);

        StartCoroutine(ChangeLevelSceneAsync(sceneName));
        yield return new WaitForSeconds(2f);
        /*
        Scene old_scene = SceneManager.GetActiveScene();
        SceneManager.LoadScene(old_scene.name,LoadSceneMode.Single);
        */
  
        m_splashScreenNextLevel.DeInitialize();
        m_camera.gameObject.SetActive(false);

    }
    
#if UNITY_IOS
    private bool IsLowIosDevice()
    {
        return
            //iPhones
            UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPhoneSE1Gen ||
            UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPhone5 ||
            UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPhone5S ||
            UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPhone6 ||
            UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPhone6Plus ||
            UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPhone6S ||
            UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPhone6SPlus ||
            //UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPhone7 ||
            // UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPhone7Plus ||
            //UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPhone8 ||
            //UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPhone8Plus ||
            //iPod
            UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPodTouch5Gen ||
            //UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPodTouch6Gen ||
            //UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPodTouch7Gen ||
            //iPad
            UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPadPro1Gen ||
            UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPadPro2Gen ||
            UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPadPro10Inch1Gen ||
            UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPadPro10Inch2Gen ||
            UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPad5Gen ||
            UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPadMini1Gen ||
            UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPadMini2Gen ||
            UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPadMini3Gen ||
            UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPadMini4Gen ||
            UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPadAir1 ||
            UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPadAir2 ||
            UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPad1Gen ||
            UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPad2Gen ||
            UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPad3Gen;
            //UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPad4Gen ||
            //UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPad5Gen ||
            //UnityEngine.iOS.Device.generation == UnityEngine.iOS.DeviceGeneration.iPad6Gen;
    }
#endif
    [SerializeField] private Camera m_camera;
    [SerializeField] List<GlobalEnum.Scenes> m_list_names_loading_scenes;
    [SerializeField] private string m_name_MainGameScene = "MainGame";
    [SerializeField] private string m_name_InventoryScene = "InventoryScene";
    [SerializeField] private bool m_useCustomSplashScreen = true;

    [SerializeField] private LoadingScreenController m_loadingScreenController = null;
    [SerializeField] private SplashScreenNextLevel m_splashScreenNextLevel=null;
    [SerializeField] private GameObject m_Splash_screen = null;
}
