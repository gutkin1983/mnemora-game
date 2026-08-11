using System.Collections;
using System.Collections.Generic;
using System.Linq;
using GameCore.Scripts.Tools;
using UnityEngine;

public class VoxelExplosion : MonoBehaviour
{
    // Start is called before the first frame update
    [SerializeField] Transform m_point_explosion;
    [SerializeField] ForceMode m_force_mode;
   
    public Texture2D m_texture;
    public bool is_debug = false;
    public bool is_explosion_without_rotation = true;
    public float up_velocity_multiplier = 3f;
    public float radius = 5.0F;
    public float power = 1000.0F;
    public float gravity_multiplier = 1f;
    public float direction_power_min = 0f;
    public float direction_power_max = 0f;
    public float count_percent_min = 1f;
    public float cound_percent_max = 1f;
    public float scale_min = 0.1f;
    public float scale_max = 0.1f;
    private List<Vector3> m_list_positions = new List<Vector3>();
    private List<Transform> m_list_voxels = new List<Transform>();
    private List<Rigidbody> m_list_rb_voxel = new List<Rigidbody>();

    private MaterialPropertyBlock block;

    [Header("FAKE PHYSIC")]
    public float Power = 10;//This represents the speed/strength during launch, etc., which can be used to simulate different forces
    AnimationCurve m_curve;
    //public float time_life_explosion = 1f;
    public float m_gravity = -10;
    public float m_up_velocity_multiplier = 1f;
    public float time_before_destroying = 1.5f;
    public float time_step_destroying = 0.005f;
    public int m_count_jump = 3;
    public float level_ground = 0.35f;
    public float m_min_decrease_power_on_last_jump = 2f;
    public float m_max_decrease_power_on_last_jump = 3f;
    public float m_radius = 5f;
    [Header("FOR TAKE DAMAGE REVOXEL")]
    public float time_locker = 0.5f;

    void Awake()
    {
        block = new MaterialPropertyBlock();
        if(is_debug)
        {
            foreach (Transform voxel in transform)
            {
                Rigidbody rb = voxel.GetComponent<Rigidbody>();
                if (rb != null)
                {
                    m_list_rb_voxel.Add(rb);
                    rb.freezeRotation = is_explosion_without_rotation;
                }
                m_list_positions.Add(voxel.position);
                m_list_voxels.Add(voxel);

                Renderer mesh_rend = voxel.GetComponent<Renderer>();
                if (mesh_rend != null)
                {
                    // Texture2D texture = mesh_rend.material.mainTexture as Texture2D;
                    mesh_rend.GetPropertyBlock(block);
                    block.SetColor("_Color", m_texture.GetPixel(UnityEngine.Random.Range(1, m_texture.width), UnityEngine.Random.Range(1, m_texture.height)));
                    mesh_rend.SetPropertyBlock(block);
                }
            }
        }
    }

    public void Init( MaterialPropertyBlock block)
    {
        if (!is_debug)
        {
            List<Transform> voxels = new List<Transform>();
            foreach (Transform voxel in transform)
            {
                voxels.Add(voxel);
            }

            voxels = voxels.Shuffle().ToList();
            var count = (int) (voxels.Count * Random.Range(count_percent_min, cound_percent_max));

            for (int i = 0; i < voxels.Count; i++)
            {
                if (i < count)
                {
                    Rigidbody rb = voxels[i].GetComponent<Rigidbody>();
                    if (rb != null)
                    {
                        m_list_rb_voxel.Add(rb);
                        rb.freezeRotation = is_explosion_without_rotation;
                    }
                    m_list_positions.Add(voxels[i].position);
                    m_list_voxels.Add(voxels[i]);

                    voxels[i].localScale = Vector3.one * Random.Range(scale_min, scale_max);

                    MeshRenderer mesh_rend = voxels[i].GetComponent<MeshRenderer>();
                    if (mesh_rend != null)
                    {
                        // Texture2D texture = mesh_rend.material.mainTexture as Texture2D;
                        mesh_rend.GetPropertyBlock(block);
                        block.SetColor("_Color", m_texture.GetPixel(UnityEngine.Random.Range(1, m_texture.width), UnityEngine.Random.Range(1, m_texture.height)));
                        mesh_rend.SetPropertyBlock(block);
                    }
                }
                else
                {
                    voxels[i].gameObject.SetActive(false);
                }
            }
        }
    }

    public void Explosion(Vector3 direction = default)
    {
        Vector3 explosionPos = m_point_explosion.position;
        float power_explosion = UnityEngine.Random.Range(power / 1.2f, power);
        float rnd_value = 0.2f;
        float rnd_x = UnityEngine.Random.Range(-rnd_value, rnd_value);
        float rnd_z = UnityEngine.Random.Range(-rnd_value, rnd_value);
        
        explosionPos -= direction.normalized*1f;
        
        for (int i = 0; i < m_list_voxels.Count; i++)
        {
            Rigidbody rb = m_list_voxels[i].GetComponent<Rigidbody>();

            if (rb != null)
            {
                rb.isKinematic = false;
                float up_vel_random = UnityEngine.Random.Range(0, up_velocity_multiplier);
                rb.AddExplosionForce(power_explosion, explosionPos + new Vector3(rnd_x, 0, rnd_z), radius, up_vel_random, m_force_mode);
                if (direction_power_max > 0f) rb.AddForce(direction.normalized * Random.Range(direction_power_min, direction_power_max), ForceMode.Impulse);
            }
            else
            {
                Voxel voxel_ = m_list_voxels[i].GetComponent<Voxel>();
                if (voxel_ && voxel_.isActiveAndEnabled)
                {
                    voxel_.StartLogic(Power, m_gravity, m_up_velocity_multiplier, false,
                        m_min_decrease_power_on_last_jump, m_max_decrease_power_on_last_jump, m_count_jump,
                        level_ground, m_radius, direction, Random.Range(direction_power_min, direction_power_max));
                }
                //StartCoroutine(Flying(voxel.gameObject));
            }
        }
        if(!is_debug)
        m_routine_disspier = StartCoroutine(Disappearance());
    }


    IEnumerator Flying(GameObject flying_object)
    {

        float fraction = 0;
        float timer = 0;
        Vector3 random_direction = new Vector3(UnityEngine.Random.Range(-1f, 1f), 0, UnityEngine.Random.Range(-1f, 1f));
        while (fraction < 1)
        {

            flying_object.transform.Translate(random_direction * Power * Time.fixedDeltaTime);
            Vector3 pos_y = new Vector3(flying_object.transform.position.x, m_curve.Evaluate(fraction), flying_object.transform.position.z);
            flying_object.transform.position = pos_y;
            fraction = Mathf.Clamp01(timer / 3f);
            timer += Time.deltaTime;
            if (flying_object.transform.position.y < 0.5f)
                fraction = 1f;
            yield return null;
        }
        yield return null;
    }

    private Coroutine m_routine_disspier = null;
    IEnumerator Disappearance()
    {
        yield return new WaitForSeconds(time_before_destroying);
        foreach (Transform voxel in transform)
        {
            voxel.gameObject.SetActive(false);
            yield return new WaitForSeconds(time_step_destroying);
        }
        m_routine_disspier = null;
        yield return null;
        Destroy(gameObject);
    }


    public void Revert()
    {
        if(m_routine_disspier!=null)
            StopCoroutine(m_routine_disspier);
        for (int i = 0; i< m_list_voxels.Count; i++)
        {
            m_list_voxels[i].gameObject.SetActive(true);
            if (m_list_voxels[i].GetComponent<Rigidbody>())
            m_list_voxels[i].GetComponent<Rigidbody>().isKinematic = true;
            m_list_voxels[i].position = m_list_positions[i];
            m_list_voxels[i].rotation = Quaternion.identity;
        }
    }
    // Update is called once per frame
    void Update()
    {
       
    }
    void FixedUpdate()
    {
        for (int i = 0; i < m_list_rb_voxel.Count; i++)
        {
            m_list_rb_voxel[i].AddForce(Physics.gravity* gravity_multiplier * (m_list_rb_voxel[i].mass * m_list_rb_voxel[i].mass));
            
        }
        

    }
}
