using System.Collections;
using UnityEngine;

namespace GameCore.Scripts.Objects
{
    public class Part : MonoBehaviour
    {

        public IEnumerator Disappear(float time)
        {
            var material = GetComponent<MeshRenderer>().material;
            var timer = 0f;
            do
            {
                material.color = material.color.WithA(1f - timer / time);
                timer += Time.deltaTime;
                yield return null;
            } while (timer < time);
            
            gameObject.SetActive(false);
        }
    }
}