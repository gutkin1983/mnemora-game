using System;
using System.Collections.Generic;
using System.Linq;
using UnityEngine;

namespace GameCore.Scripts.Tools
{
    public static class LinqExtensions
    {
        public static Vector3 Sum(this IEnumerable<Vector3> vectors)
        {
            var sum = new Vector3();
            foreach (var vector in vectors)
            {
                sum += vector;
            }

            return sum;
        }

        public static IEnumerable<T> Shuffle<T>(this IEnumerable<T> enumerable)
        {
            return enumerable.OrderBy(_ => Guid.NewGuid());
        }

        public static T Random<T>(this IEnumerable<T> enumerable)
        {
            return enumerable.Shuffle().First();
        }
    }
}