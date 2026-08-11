using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class StuckingPrjTile : MonoBehaviour
{
    public bool is_without_alphing = true;
    public float time_alpha= 5f;
    public float time_before_alpha = 2f;
    // Start is called before the first frame update
    private IEnumerator Start()
    {
        if(!is_without_alphing)
        {
            float timer = 0;
            float fraction = 0;
            MeshRenderer mesh_render = GetComponent<MeshRenderer>();
            Color alpha = new Color();
            if (mesh_render)
            {
                alpha = mesh_render.material.color;
            }
            yield return new WaitForSeconds(time_before_alpha);
            while (fraction < 1)
            {
                timer += Time.deltaTime;
                fraction = Mathf.Clamp01(timer / time_alpha);
                alpha.a = Mathf.Lerp(alpha.a, 0, fraction);
                if (mesh_render)
                    mesh_render.material.color = alpha;
                yield return null;
            }
        }
        else
        {
            yield return new WaitForSeconds(time_before_alpha + time_alpha);
        }
       
        if (this.isActiveAndEnabled)
            Destroy(this.gameObject);
    }
}
