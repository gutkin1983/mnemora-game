using System.Collections;
using System.Collections.Generic;
using UnityEngine;



////// THIS IS A PLUG FOR PIECE OF SHIT ANALYTIC BY NAME "GAMEANALYTIC" WHEN YOU CUT IT OFF FROM PROJECT
namespace GameAnalyticsSDK
{
    public enum GAAdAction { FailedShow, RewardReceived };
    public enum GAAdType { RewardedVideo };

    public enum GAResourceFlowType { Source };

    public enum GAProgressionStatus { Start, Complete, Fail };
 
    public static class GameAnalytics
    {
        public static void NewAdEvent(GAAdAction action, GAAdType gaaType,string str1,string str2)
        {

        }
        public static void NewProgressionEvent(GAProgressionStatus action,string str1, string str2)
        {

        }
        public static void NewResourceEvent(GAResourceFlowType status, string str1, float fl2, string str2 = "", string str3 = "")
        {

        }
        public static void NewBusinessEventGooglePlay(string str1, int int1, string str2 = "", string str3 = "", string str4 = "", string str5 = "", string str6 = "")
        {

        }

  
    }
}

