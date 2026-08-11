using System;
using Newtonsoft.Json;
using UniRx;
using UnityEngine;
using System.IO;

namespace Storage
{
    public class Storage : IStorage
    {
        public event Action On_save_completed;

        public bool HasProperty(string path)
        {
            var fileInfo = new FileInfo(path);
            return fileInfo.Exists;
           
        }

        public void Load<T>(T loadingObject, string path, Action on_complete) where T : IPersistence
        {
            try
            {
                var string_value = LoadDataAsString(path);
                var settings = new JsonSerializerSettings
                {
                    TypeNameHandling = TypeNameHandling.Auto,
                    NullValueHandling = NullValueHandling.Ignore,
                    Formatting = Formatting.Indented
                };

                var persistence =
                    JsonConvert.DeserializeObject(string_value, loadingObject.Persistence.GetType(), settings);
                loadingObject.Persistence = persistence;
                on_complete?.Invoke();
            }
            catch (Exception e)
            {
                Debug.LogError(e);
            }
        }

        public void Save<T>(T savingObject, string path) where T : IPersistence
        {
            var stringValue = JsonConvert.SerializeObject(savingObject.Persistence, new JsonSerializerSettings
            {
                TypeNameHandling = TypeNameHandling.Auto,
                NullValueHandling = NullValueHandling.Ignore,
                Formatting = Formatting.Indented
            });
            SaveDataToFile(stringValue, path);
        }

        private void SaveDataToFile(string stringToWrite, string path)
        {
            var tempPath = path + "tmp";
            //TODO: TN> make old save file not deleted but moved to oldPath and then when we load savefile if 
            //we didnt find any try the oldPath before deciding that we have no savefile. this would be corruption proofed implementation
            //var bakPath = path + "bak";

            var fileInfo = new FileInfo(path);
            fileInfo.Directory.Create();
            File.WriteAllText(tempPath, stringToWrite);
            if (fileInfo.Exists)
            {
                fileInfo.Delete();
            }
            File.Move(tempPath, path);
            On_save_completed?.Invoke();
            On_save_completed = null;
            
        }

        public static string LoadDataAsString(string path)
        {
            var fileInfo = new FileInfo(path);
            if (!fileInfo.Exists)
            {
                Debug.LogWarning($"File not found: {path}");
                return null;
            }

            return File.ReadAllText(path);
        }

        public static void DeleteSaveFile(string path)
        {
            var tempPath = path + "tmp";
            //TODO: TN> make old save file not deleted but moved to oldPath and then when we load savefile if 
            //we didnt find any try the oldPath before deciding that we have no savefile. this would be corruption proofed implementation
            //var bakPath = path + "bak";

            var fileInfo = new FileInfo(path);
            fileInfo.Directory.Create();
            File.Delete(path);
        }
    }
}