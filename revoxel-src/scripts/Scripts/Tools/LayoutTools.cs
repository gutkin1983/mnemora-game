using UnityEngine;
using UnityEngine.UI;

namespace GameCore.Scripts.Tools
{
    public static class LayoutTools
    {
        public static void RebuildLayout(Transform transform)
        {
            RebuildRecursively(transform);
            void RebuildRecursively(Transform t)
            {
                foreach (Transform c in t) RebuildRecursively(c);
                LayoutRebuilder.ForceRebuildLayoutImmediate(t as RectTransform);
            }
        }
    }
}