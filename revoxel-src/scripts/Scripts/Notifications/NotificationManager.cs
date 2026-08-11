
using System;
using System.Collections;
using UnityEngine;
using I2.Loc;
#if UNITY_ANDROID
using UnityEngine.Android;
#endif

public class NotificationManager : MonoBehaviour
{
    private string _channelId = "Channel_1";
    private string _channelName = "Basic Notifications";
    private string _channelDesc = "Basic Notifications";
    public bool GameWorldIsInited { get; set; } = false;
    internal bool is_notification_window_showed;
    public static NotificationManager Instance;
    
    public DailyRewardsController DailyRewardsController { get; set; }
    public ControllerShop ControllerShop { get; set; }

    private bool _is_channel_created = false;
    
    public void InitGameWorldState()
    {
        GameWorldIsInited = true;
    }

    public bool IsInited { get; private set; }

    void Awake()
    {
#if UNITY_ANDROID
        if (!Permission.HasUserAuthorizedPermission("android.permission.POST_NOTIFICATIONS"))
        {
            Permission.RequestUserPermission("android.permission.POST_NOTIFICATIONS");
        }
#endif

        RegisterForNotifications();
        Instance = this;
        if (PlayerPrefs.HasKey("notification"))
        {
            IsInited = true;
            is_notification_window_showed = true;
        }
        else
        {
            is_notification_window_showed = false;
        }
        DontDestroyOnLoad(gameObject);
     
    }

    void OnApplicationFocus(bool hasFocus)
    {
#if UNITY_ANDROID
        if (!Permission.HasUserAuthorizedPermission("android.permission.POST_NOTIFICATIONS"))
        {
            return;
        }
#endif
        if (is_notification_window_showed)
        {
            if (!hasFocus)
            {
                if (IsInited)
                {
                    CreateNotifications();
                }
            }
            else
            {
                DismissAllNotifications();
                CancelAllNotifications();
#if UNITY_IOS
                //Unity.Notifications.iOS.iOSNotificationCenter.ApplicationBadge = 0;
#endif
            }
        }

    }

    void OnDestroy()
    {
        try
        {
            //CreateNotification(); //NOTE: TN> this causes error while calculating the reward due to some environments 
            //have different configs and "OnDestroy" not guaranteed to be called on scene switch. 
            //It can be called later when the loaded configs are for different envirionment,
        }
        catch (Exception e)
        {
            Debug.LogError($"Exception in {nameof(NotificationManager)}: {e.ToString()}");
        }
    }

    private IEnumerator InitNotifications()
    {
        if (!IsInited && !_is_channel_created)
        {
            Init();
        }
        else
        {
            Debug.LogWarning("Trying to init notifications second time durng lifetime of application. Should not happen.");
        }

        while (!IsInited)
        {
            yield return null;
        }
        DismissAllNotifications();
        CancelAllNotifications();
    }

    private void Init()
    {
#if UNITY_ANDROID
            var c = new Unity.Notifications.Android.AndroidNotificationChannel()
            {
                Id = _channelId,
                Name = _channelName,
                Importance = Unity.Notifications.Android.Importance.High,
                Description = _channelDesc,
            };
            Unity.Notifications.Android.AndroidNotificationCenter.RegisterNotificationChannel(c);
            IsInited = true;
            _is_channel_created = true;
#elif UNITY_IOS
        StartCoroutine(RequestAuthorization());
#endif
    }

    private void CancelAllNotifications()
    {
        if (!IsInited)
        {
            return;
        }
        
        if (FindObjectOfType<GameMechanicController>() == null) return;

#if UNITY_ANDROID
            Unity.Notifications.Android.AndroidNotificationCenter.CancelAllScheduledNotifications();
#elif UNITY_IOS
        Unity.Notifications.iOS.iOSNotificationCenter.RemoveAllScheduledNotifications();
#endif
    }

    internal void RegisterForNotifications()
    {
        StartCoroutine(InitNotifications());
        if (!PlayerPrefs.HasKey("notification"))
        {
            PlayerPrefs.SetInt("notification", 1);
            is_notification_window_showed = true;
        }
    }


    private void DismissAllNotifications()
    {
        if (!IsInited)
        {
            return;
        }
        
        if (FindObjectOfType<GameMechanicController>() == null) return;

#if UNITY_ANDROID
            Unity.Notifications.Android.AndroidNotificationCenter.CancelAllDisplayedNotifications();
#elif UNITY_IOS
        Unity.Notifications.iOS.iOSNotificationCenter.RemoveAllDeliveredNotifications();

#endif
    }


#if UNITY_IOS
    private bool _notificationAuthorizationGranted = false;
    IEnumerator RequestAuthorization()
    {
        using (var req = new Unity.Notifications.iOS.AuthorizationRequest(Unity.Notifications.iOS.AuthorizationOption.Alert | Unity.Notifications.iOS.AuthorizationOption.Badge, true))
        {
            while (!req.IsFinished)
            {
                yield return null;
            };

            string res = "\n RequestAuthorization: \n";
            res += "\n finished: " + req.IsFinished;
            res += "\n granted :  " + req.Granted;
            res += "\n error:  " + req.Error;
            res += "\n deviceToken:  " + req.DeviceToken;
            Debug.Log(res);

            _notificationAuthorizationGranted = req.Granted;
        }

        IsInited = true;
    }
#endif
    
    private void CreateNotifications()
    {
        if (FindObjectOfType<GameMechanicController>() == null) return;

        DateTimeOffset notificationTime = new DateTimeOffset();

        if (DailyRewardsController != null)
        {
            //daily reward
            //get local today date time in UTC
            var notificationTimeLocal = DateTime.Today;
            //if now time is more than 10 hours or reward was taken today, send tomorrow at 10
            if (DateTime.Now.TimeOfDay > TimeSpan.FromHours(10) || !DailyRewardsController.FreeRewardAvailable)
            {
                notificationTimeLocal += TimeSpan.FromDays(1) + TimeSpan.FromHours(10);
            }
            //if now time is less than 10 hours and reward was not taken - send today at 10
            else
            {
                notificationTimeLocal += TimeSpan.FromHours(10);
            }
            notificationTime = DateTime.SpecifyKind(notificationTimeLocal, DateTimeKind.Utc);
            string m_notificationText_daily =
                $"{LocalizationManager.GetTranslation("push_notifications_daily_reward")}\U0001F381 \U0001F381 \U0001F381";
            SheduleNotification(notificationTime, m_notificationText_daily);
        }
        
        if (ControllerShop != null)
        {
            //free chest
            //get time of next chest available, minimum 3 hours from now
            var notificationTimeLocal = DateTime.Now;
            if (ControllerShop.TimeUntilFreeChest() < TimeSpan.FromHours(3))
            {
                notificationTimeLocal += TimeSpan.FromHours(3);
            }
            else
            {
                notificationTimeLocal += ControllerShop.TimeUntilFreeChest();
            }
            //if less that 13 hours of day, send at 13 hours
            if (notificationTimeLocal.TimeOfDay < TimeSpan.FromHours(13))
            {
                notificationTimeLocal += TimeSpan.FromHours(13) - notificationTimeLocal.TimeOfDay;
            }
            //if more than 20 hours of day, send tomorrow at 13
            if (notificationTime.TimeOfDay > TimeSpan.FromHours(20))
            {
                notificationTimeLocal += TimeSpan.FromHours(24) - notificationTimeLocal.TimeOfDay + TimeSpan.FromHours(13);
            }
            notificationTime = DateTime.SpecifyKind(notificationTimeLocal, DateTimeKind.Utc);
            string m_notificationText_chest =
                $"{LocalizationManager.GetTranslation("push_notifications_chest_by_ad")}\U0001F381";
            SheduleNotification(notificationTime, m_notificationText_chest);
        }

        //72h
        notificationTime = DateTimeOffset.Now.AddDays(3);
        string m_notificationText_4 =
            $" {LocalizationManager.GetTranslation("push_notifications_72_hours")}\U0001F62D \U0001F622 \U0001F62D";
        SheduleNotification(notificationTime, m_notificationText_4);
        
        
        //168h
        notificationTime = DateTimeOffset.Now.AddDays(7);
        string m_notificationText_5 =
            $"{LocalizationManager.GetTranslation("push_notifications_168_hours")}\U0001f468 \U0001f3fb";
        SheduleNotification(notificationTime, m_notificationText_5);
    }

    private void SheduleNotification(DateTimeOffset notificationTime, string notification_text)
    {

        //string m_notificationText = $"Come here to daddy! \U0001F4B0 Go get it! \U00002665 \U0001F409";
        string m_notificationText = notification_text;
        string notificationTitleText = Application.productName;
        DateTime notification_fixed_time = new DateTime();
        if (notificationTime.DateTime.Hour >= 20)
        {
            notification_fixed_time = new DateTime(notificationTime.DateTime.Year, notificationTime.DateTime.Month, notificationTime.DateTime.Day + 1, 10, 0, 0);
        }
        else if (notificationTime.DateTime.Hour < 10)
        {
            notification_fixed_time = new DateTime(notificationTime.DateTime.Year, notificationTime.DateTime.Month, notificationTime.DateTime.Day, 10, 0, 0);
        }
        else notification_fixed_time = notificationTime.DateTime;


#if UNITY_ANDROID
        var notificationAndroid = new Unity.Notifications.Android.AndroidNotification
            {
                Title = notificationTitleText,
                SmallIcon = "icon_0",
                LargeIcon = "icon_1",
                Text = m_notificationText,
                FireTime = notification_fixed_time,
                RepeatInterval = new TimeSpan(5, 0, 0)
            };

            Unity.Notifications.Android.AndroidNotificationCenter.SendNotification(notificationAndroid, _channelId);
#elif UNITY_IOS
        var timeTrigger = new Unity.Notifications.iOS.iOSNotificationTimeIntervalTrigger()
        {
            TimeInterval = notification_fixed_time - DateTimeOffset.Now,
            Repeats = false
        };

        var notificationIos = new Unity.Notifications.iOS.iOSNotification()
        {
            // You can optionally specify a custom identifier which can later be 
            // used to cancel the notification, if you don't set one, a unique 
            // string will be generated automatically.
            //Identifier = "_notification_01",
            Title = notificationTitleText,
            Body = m_notificationText,
            //Subtitle = "This is a subtitle, something, something important...",
            ShowInForeground = true,
            ForegroundPresentationOption = (Unity.Notifications.iOS.PresentationOption.Alert | Unity.Notifications.iOS.PresentationOption.Sound | Unity.Notifications.iOS.PresentationOption.Badge),
            CategoryIdentifier = _channelId,
            ThreadIdentifier = "thread1",
            Trigger = timeTrigger,
        };

        Unity.Notifications.iOS.iOSNotificationCenter.ScheduleNotification(notificationIos);
#endif
        //Debug.Log($"{notificationTime} {notification_text}");
    }
}
