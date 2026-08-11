using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class RotationInWorldPos : MonoBehaviour
{
    public float speed_rot = 1;

    private void Start()
    {
        StartCoroutine(Rotation());
    }

    internal IEnumerator Rotation()
    {
        while (true)
        {
            float fraction = 0;
            float timer = 0;
            transform.eulerAngles = Vector3.zero;
            while (fraction < 1)
            {
               transform.localPosition = Vector3.zero;
                timer += Time.deltaTime;
                fraction = Mathf.Clamp01(timer / speed_rot);
                transform.eulerAngles = Vector3.Lerp(new Vector3(0, 0, 0), new Vector3(0, 360, 0), fraction);
                yield return null;
            }

            yield return null;
        }
    }
}
