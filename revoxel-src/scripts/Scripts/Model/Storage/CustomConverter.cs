using System;
using System.Runtime.Serialization;
using Newtonsoft.Json.Converters;
using Zenject;

namespace Storage
{
    public class CustomConverter<T> : CustomCreationConverter<T> where T : ISerializable
    {
        private readonly DiContainer _container;

        public CustomConverter(DiContainer container)
        {
            _container = container;
        }

        public override T Create(Type objectType)
        {
            var result = _container.Resolve(objectType);
            return (T)result;
        }
    }
}