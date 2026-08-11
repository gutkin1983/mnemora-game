using System.IO;
using UnityEngine;
using UnityEditor;
using UnityEditor.Callbacks;
#if UNITY_IOS
using UnityEditor.iOS.Xcode;
#endif

public class PostBuildHelper
{
    const string TrackingDescription =
    "This identifier will be used to deliver personalized ads to you.";

    [PostProcessBuild(999)]
    public static void OnPostprocessBuild(BuildTarget buildTarget, string pathToBuiltProject)
    {
        if (buildTarget == BuildTarget.iOS)
        {
            ModifyPlist(pathToBuiltProject);
            ModifyProject(pathToBuiltProject);
            AddPListValues(pathToBuiltProject);
            ModifyFrameworks(pathToBuiltProject);
        }
    }

    private static void ModifyPlist(string pathToBuiltProject)
    {
#if UNITY_IOS
        string plistPath = pathToBuiltProject + "/Info.plist";
        PlistDocument plist = new PlistDocument();
        plist.ReadFromString(File.ReadAllText(plistPath));

        PlistElementDict rootDict = plist.root;
        
        rootDict.SetBoolean("ITSAppUsesNonExemptEncryption", false);
        rootDict.SetBoolean("EnableObjectiveCExceptions", true);
        rootDict.SetString("GADApplicationIdentifier", "ca-app-pub-9306779210875415~7056186413"); //NOTE: TN> AdMob ID for iOS builds MUST be included here

        rootDict.SetString("NSUserTrackingUsageDescription", "We try to show ads for apps and products that will be most interesting to you based on the apps you use.");
        var plistArray = rootDict.CreateArray("SKAdNetworkItems");
        //Facebook
        PlistAddDictionaryFoAdsNetowrk(plistArray, "v9wttpbfk9.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "n38lu8286q.skadnetwork");
        //UnityAds
        PlistAddDictionaryFoAdsNetowrk(plistArray, "zmvfpc5aq8.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "4FZDC2EVR5.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "v79kvwwj4g.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "mlmmfzh3r3.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "ppxm28t8ap.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "hs6bdukanm.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "44n7hlldy6.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "8s468mfl3y.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "4468km3ulz.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "YCLNXRL5PM.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "prcb7njmu6.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "WZMMZ9FP6W.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "5lm9lj6jb7.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "7UG5ZH24HU.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "KBD757YWX3.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "424M5254LK.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "3sh42y64q3.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "5a6flpkh64.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "9RD848Q2BZ.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "ydx93a7ass.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "cstr6suwn9.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "2U9PT9HC89.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "9T245VHMPL.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "238da6jt44.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "wg4vff78zm.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "M8DBW4SV7C.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "4DZT52R2T5.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "bvpn9ufa9b.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "488r3q3dtq.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "av6w8kgt66.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "t38b2kh725.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "F38H382JLK.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "44jx6755aq.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "3RD42EKR43.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "22mmun2rn5.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "c6k4g5qg8m.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "4PFYVQ9L8R.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "f73kdq92p3.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "lr83yxwka7.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "GLQZH8VGBY.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "TL55SBB4FM.skadnetwork");
        //Google/AdMob
        PlistAddDictionaryFoAdsNetowrk(plistArray, "cstr6suwn9.skadnetwork");
        //IronSource
        PlistAddDictionaryFoAdsNetowrk(plistArray, "su67r6k2v3.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "4pfyvq9l8r.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "cstr6suwn9.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "ludvb6z3bs.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "f38h382jlk.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "v9wttpbfk9.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "n38lu8286q.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "9g2aggbj52.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "nu4557a4je.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "wzmmz9fp6w.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "v4nxqhlyqp.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "22mmun2rn5.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "238da6jt44.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "424m5254lk.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "ecpz2srf59.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "4dzt52r2t5.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "gta9lk7p23.skadnetwork");
        //AppLovin
        PlistAddDictionaryFoAdsNetowrk(plistArray, "ludvb6z3bs.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "4FZDC2EVR5.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "2U9PT9HC89.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "WZMMZ9FP6W.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "t38b2kh725.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "9T245VHMPL.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "7UG5ZH24HU.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "M8DBW4SV7C.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "mlmmfzh3r3.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "TL55SBB4FM.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "KBD757YWX3.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "F38H382JLK.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "YCLNXRL5PM.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "hs6bdukanm.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "av6w8kgt66.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "8s468mfl3y.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "prcb7njmu6.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "4468km3ulz.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "9RD848Q2BZ.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "ydx93a7ass.skadnetwork");
        //AdColony
        PlistAddDictionaryFoAdsNetowrk(plistArray, "4pfyvq9l8r.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "6g9af3uyq4.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "4fzdc2evr5.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "v72qych5uu.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "mlmmfzh3r3.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "c6k4g5qg8m.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "hs6bdukanm.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "prcb7njmu6.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "m8dbw4sv7c.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "yclnxrl5pm.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "4468km3ulz.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "t38b2kh725.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "7ug5zh24hu.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "5lm9lj6jb7.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "9rd848q2bz.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "7rz58n8ntl.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "ejvt5qm6ak.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "9t245vhmpl.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "44jx6755aq.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "tl55sbb4fm.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "2u9pt9hc89.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "8s468mfl3y.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "klf5c3l5u5.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "ppxm28t8ap.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "mtkv5xtk9e.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "3rd42ekr43.skadnetwork");
        //TapJoy
        PlistAddDictionaryFoAdsNetowrk(plistArray, "ecpz2srf59.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "7ug5zh24hu.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "9t245vhmpl.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "prcb7njmu6.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "5lm9lj6jb7.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "578prtvx9j.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "22mmun2rn5.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "uw77j35x4d.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "c6k4g5qg8m.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "hs6bdukanm.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "yclnxrl5pm.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "3sh42y64q3.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "cj5566h2ga.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "klf5c3l5u5.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "8s468mfl3y.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "2u9pt9hc89.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "7rz58n8ntl.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "ppxm28t8ap.skadnetwork");
        //Vungle
        PlistAddDictionaryFoAdsNetowrk(plistArray, "gta9lk7p23.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "ydx93a7ass.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "4fzdc2evr5.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "4pfyvq9l8r.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "v72qych5uu.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "mlmmfzh3r3.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "c6k4g5qg8m.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "yclnxrl5pm.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "5lm9lj6jb7.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "n9x2a789qt.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "tl55sbb4fm.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "2u9pt9hc89.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "8s468mfl3y.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "glqzh8vgby.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "5tjdwbrq8w.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "3rd42ekr43.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "22mmun2rn5.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "7ug5zh24hu.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "9t245vhmpl.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "9yg77x724h.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "n66cz3y3bx.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "prcb7njmu6.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "f38h382jlk.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "m8dbw4sv7c.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "n9x2a789qt.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "ppxm28t8ap.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "prcb7njmu6.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "t38b2kh725.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "wzmmz9fp6w.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "44jx6755aq.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "uw77j35x4d.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "424m5254lk.skadnetwork");
        PlistAddDictionaryFoAdsNetowrk(plistArray, "cstr6suwn9.skadnetwork");
        //MyTarget
        PlistAddDictionaryFoAdsNetowrk(plistArray, "n9x2a789qt.skadnetwork");

        //for future
        //PlistAddDictionaryFoAdsNetowrk(plistArray, "");

        //for future
        //PlistAddDictionaryFoAdsNetowrk(plistArray, "");

        File.WriteAllText(plistPath, plist.WriteToString());
#endif
    }

#if UNITY_IOS
    private static void PlistAddDictionaryFoAdsNetowrk(PlistElementArray plistArray, string adNetworkId)
    {
        var plistDict = plistArray.AddDict();
        plistDict["SKAdNetworkIdentifier"] = new PlistElementString(adNetworkId);
    }
#endif

    public static void ModifyProject(string pathToBuiltProject)
    {
#if UNITY_IOS
        PBXProject project = new PBXProject();
        string sPath = PBXProject.GetPBXProjectPath(pathToBuiltProject);
        project.ReadFromFile(sPath);

        string targetGUID = project.GetUnityMainTargetGuid();

        project.AddFrameworkToProject(targetGUID, "AdSupport.framework", false);
        project.AddFrameworkToProject(targetGUID, "iAd.framework", false);

        var inappResult = project.AddCapability(targetGUID, PBXCapabilityType.InAppPurchase);
        //var pushResult = project.AddCapability(targetGUID, PBXCapabilityType.PushNotifications, null/*pathToBuiltProject+"/Unity-iPhone/idle_smidle.entitlements"*/, true);
        //Debug.Log($"inapp capability added:{inappResult}. push capabiity added:{pushResult}");

        project.WriteToFile(sPath);

        var capManager = new ProjectCapabilityManager(sPath, "Unity-iPhone/idle_smidle.entitlements", "Unity-iPhone");
        capManager.AddPushNotifications(false);
        capManager.AddInAppPurchase();
        capManager.WriteToFile();
#endif
    }

    static void AddPListValues(string pathToXcode)
    {
#if UNITY_IOS
        // Get Plist from Xcode project 
        string plistPath = pathToXcode + "/Info.plist";

        // Read in Plist 
        PlistDocument plistObj = new PlistDocument();
        plistObj.ReadFromString(File.ReadAllText(plistPath));

        // set values from the root obj
        PlistElementDict plistRoot = plistObj.root;

        // Set value in plist
        plistRoot.SetString("NSUserTrackingUsageDescription", TrackingDescription);

        // save
        File.WriteAllText(plistPath, plistObj.WriteToString());

#endif
    }


    private static void ModifyFrameworks(string path)
    {
#if UNITY_IOS
        string projPath = PBXProject.GetPBXProjectPath(path);

        var project = new PBXProject();
        project.ReadFromFile(projPath);

        string mainTargetGuid = project.GetUnityMainTargetGuid();

        foreach (var targetGuid in new[] { mainTargetGuid, project.GetUnityFrameworkTargetGuid() })
        {
            project.SetBuildProperty(targetGuid, "ALWAYS_EMBED_SWIFT_STANDARD_LIBRARIES", "NO");
        }

        project.SetBuildProperty(mainTargetGuid, "ALWAYS_EMBED_SWIFT_STANDARD_LIBRARIES", "YES");

        project.WriteToFile(projPath);
#endif
    }


}
