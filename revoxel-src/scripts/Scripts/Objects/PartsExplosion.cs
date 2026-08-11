using System;
using System.Collections;
using System.Collections.Generic;
using GameCore.Scripts.Objects;
using UnityEngine;
using VoxelImporter;
using Random = UnityEngine.Random;

public class PartsExplosion : MonoBehaviour
{
    // Start is called before the first frame update
    [SerializeField] Transform m_point_explosion;
    [SerializeField] public float time_before_destroying = 5f;
    [SerializeField] public float time_step_destroying = 0.2f;
    [SerializeField] public float time_destroying_time = 2f;
    [SerializeField] public bool is_debug = false;
    [SerializeField] public bool is_explosion_without_rotation = false;
    [SerializeField] public float up_velocity_min = 2f;
    [SerializeField] public float up_velocity_max = 3f;
    [SerializeField] public float direction_velocity_min = 1f;
    [SerializeField] public float direction_velocity_max = 2f;
    [SerializeField] public float power_min = 20f;
    [SerializeField] public float power_max = 30f;
    [SerializeField] public float rotation_min = 5f;
    [SerializeField] public float rotation_max = 8f;
    [SerializeField] public float gravity_multiplier = 5f;
    private List<Vector3> m_list_positions = new List<Vector3>();
    private List<Transform> m_list_voxels = new List<Transform>();
    private List<Rigidbody> m_list_rb_voxel = new List<Rigidbody>();

    void Awake()
    {
        if(is_debug)
        {
            m_list_positions.Clear();
            m_list_voxels.Clear();
            m_list_rb_voxel.Clear();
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
            }
        }
    }
    
    public void Init()
    {
        if (!is_debug)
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
                voxel.gameObject.AddComponent<Part>();
            }
        }
    }

    public void Explosion(Vector3 direction)
    {
        Vector3 explosionPos = m_point_explosion.position;

        for (int i = 0; i < m_list_voxels.Count; i++)
        {
            Rigidbody rb = m_list_voxels[i].GetComponent<Rigidbody>();

            if (rb != null)
            {
                rb.isKinematic = false;
                rb.AddExplosionForce(Random.Range(power_min, power_max), explosionPos+Random.insideUnitSphere*0.5f, 10f, Random.Range(up_velocity_min, up_velocity_max) , ForceMode.Impulse);
                rb.AddForce(direction.normalized*Random.Range(direction_velocity_min, direction_velocity_max), ForceMode.Impulse);
                rb.AddTorque(Random.insideUnitSphere.normalized * Random.Range(rotation_min, rotation_max), ForceMode.Impulse);
            }
        }
        if(!is_debug)
        m_routine_disspier = StartCoroutine(Disappearance());
    }


    private Coroutine m_routine_disspier = null;
    IEnumerator Disappearance()
    {
        yield return new WaitForSeconds(time_before_destroying);
        foreach (Transform voxel in transform)
        {
            StartCoroutine(voxel.GetComponent<Part>().Disappear(time_destroying_time));
            yield return new WaitForSeconds(time_step_destroying);
        }
        m_routine_disspier = null;
        yield return new WaitForSeconds(time_destroying_time);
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

    void FixedUpdate()
    {
        for (int i = 0; i < m_list_rb_voxel.Count; i++)
        {
            m_list_rb_voxel[i].AddForce(Physics.gravity* gravity_multiplier * (m_list_rb_voxel[i].mass * m_list_rb_voxel[i].mass));
        }
    }
}
