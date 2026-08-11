using System;
using UniRx;

namespace Storage
{
    public interface IStorage
    {
        event Action On_save_completed;
        bool HasProperty(string path);
        void Load<T>(T loadingObject, string path, Action on_complete) where T : IPersistence;
        void Save<T>(T savingObject, string path) where  T : IPersistence;
    }
}