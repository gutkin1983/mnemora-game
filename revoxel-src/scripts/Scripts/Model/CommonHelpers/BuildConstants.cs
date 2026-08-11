using System;
using System.IO;
using UnityEngine;


    public static class BuildConstants
    {
        //public static readonly string VersionName = "1.0.1";
        //public static readonly int BundleVersionNumber = 74;
        private static string _buildDate;

        public static string BuildDate
        {
            get
            {
                if (string.IsNullOrEmpty(_buildDate))
                {
                    _buildDate = Resources.Load<TextAsset>("Configs/Dev/BuildVariables")?.text;
                    if (string.IsNullOrEmpty(_buildDate))
                    {
                        _buildDate = "unknownBuildDate";
                    }
                }
                return _buildDate;
            }
        }

        public static string GetFullVersionString()
        {
            return string.Format("v{0}({1})", Application.version, /*BundleVersionNumber,*/ BuildDate);
        }

        public static void UpdateBuildtimeConstants()
        {
            var path = Path.GetFullPath(@"Assets/MainProject/Resources/Configs/Dev/BuildVariables.txt").Replace('\\', '/');
            var fileInfo = new FileInfo(path);
            fileInfo.Directory.Create();
            File.WriteAllText(path, DateTime.UtcNow.ToString("yyyy-MM-dd_HH:mm"));
        }
    }
