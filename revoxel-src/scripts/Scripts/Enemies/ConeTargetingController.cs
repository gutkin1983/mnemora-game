using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;
using Zenject;

//[ExecuteInEditMode]
public class ConeTargetingController : MonoBehaviour
{
    public enum TypeFilling
    {
        conus,
        rect,
        circle
    }
    public TypeFilling m_type_filling = TypeFilling.conus;
    [SerializeField] LineRenderer m_line_render_1;
    [SerializeField] LineRenderer m_line_render_2;
    [SerializeField] GameObject m_mesh_mask_cone;
    [SerializeField] GameObject m_filling_circle;
    [SerializeField] GameObject cubic;
    [Header("FOR LINE RENDERS")]
    [SerializeField] float widht_line_start = 5;
    [SerializeField] float widht_line_end = 5;
    [SerializeField] float offset_lines_x = 0;
    [SerializeField] float offset_lines_y = 0;
    [SerializeField] float offset_lines_z = 0;
    [SerializeField] float offset_lines_z_start = 0;
    [Header("FOR CIRCEL")]
    [SerializeField] Vector3 m_finish_scale_filling_circle;
    [Header("FOR RECT")]
    [SerializeField] float rect_point_finish_y = 0;
    [Header("GENERAL SETTINGS")]
    [SerializeField] List<ListsMaterials> m_list_stencil_;
    public Vector3 point_1 = new Vector3(0, 1, 0);
    public Vector3 point_2 = new Vector3(-1, 0, 0);
    public Vector3 point_3 = new Vector3(1, 0, 0);
    public Vector3 point_4 = new Vector3(1, 0, 0);

    private Vector3 m_start_pos_point_2;
    private Vector3 m_start_pos_point_3;
    private Vector3 m_start_pos_point_4;
    private Mesh m;
    private MeshFilter mf;
    private Vector3 m_first_corner_mask;
    private Vector3 m_second_corner_mask;
    private Vector3 m_start_corner_mask;
    private Vector3 m_start_scale_filling_circle;
    bool is_init = false;

    public bool is_in_edit = false;
    private GameMechanicController m_mechanic_controller;

    [Inject]
    private void Initialize(GameMechanicController mech_contr)
    {
        m_mechanic_controller = mech_contr;
    }

    void Start()
    {
       
        if (is_in_edit)
        {
            InitCone();
        }
    }

    internal void InitCone()
    {
        if (m_mechanic_controller == null)
        {
            m_mechanic_controller = FindObjectOfType<GameMechanicController>();
        }
        for (int i = 0; i < m_list_stencil_.Count; i++)
        {
            int id = m_mechanic_controller.RegisterIdStencilBuffer();
           m_list_stencil_[i].m_list_group_stencil_mats.ForEach(x => x.material.SetInt("_StencilReferenceID", id));
        }

        mf = m_mesh_mask_cone.GetComponent<MeshFilter>();
        m = new Mesh();
        mf.mesh = m;
        DrawTriangle();
        m_start_pos_point_2 = point_2;
        m_start_pos_point_3 = point_3;
        m_start_pos_point_4 = point_4;
        is_init = true;
        if(m_filling_circle!=null)
        m_start_scale_filling_circle = m_filling_circle.transform.localScale;
        if(m_type_filling== TypeFilling.circle)
        {
            point_1.y = 50;
            point_2.x = -50;
            point_3.x = 50;
            m_line_render_1.enabled = false;
            m_line_render_2.enabled = false;
        }
        else if(m_type_filling == TypeFilling.rect)
        {
            point_1 = new Vector3(23,0,0);
            point_2 = new Vector3(-23, 0, 0);
            point_3 = new Vector3(23, 0, 0);
            point_4 = new Vector3(-23, 0, 0);
            m_line_render_1.enabled = false;
            m_line_render_2.enabled = false;
        }
    }

    // Start is called before the first frame update
    
    void DrawTriangle()
    {
        //We need two arrays one to hold the vertices and one to hold the triangles
        Vector3[] VerteicesArray = new Vector3[4];
        int[] trianglesArray = new int[6];
        //lets add 3 vertices in the 3d space
        VerteicesArray[0] = point_1;
        VerteicesArray[1] = point_2;
        VerteicesArray[2] = point_3;
        VerteicesArray[3] = point_4;
        //define the order in which the vertices in the VerteicesArray shoudl be used to draw the triangle
        trianglesArray[0] = 0;
        trianglesArray[1] = 1;
        trianglesArray[2] = 2;
        trianglesArray[3] = 2;
        trianglesArray[4] = 1;
        trianglesArray[5] = 3;
        //add these two triangles to the mesh
        m.vertices = VerteicesArray;
        m.triangles = trianglesArray;
        Matrix4x4 localToWorld = transform.localToWorldMatrix;
      
        m_first_corner_mask = localToWorld.MultiplyPoint3x4(m.vertices[1]);
        m_second_corner_mask = localToWorld.MultiplyPoint3x4(m.vertices[2]);
        m_start_corner_mask = localToWorld.MultiplyPoint3x4(m.vertices[0]);

        cubic.transform.position = m_start_corner_mask;
        Vector3 dir_1 = m_first_corner_mask - m_line_render_1.transform.position;
        Vector3 dir_2 = m_second_corner_mask - m_line_render_2.transform.position;
        m_line_render_1.SetPosition(0, m_line_render_1.transform.position + dir_1 * offset_lines_z_start);
        m_line_render_2.SetPosition(0, m_line_render_2.transform.position + dir_2 * offset_lines_z_start);
        m_line_render_1.SetPosition(1, m_first_corner_mask + dir_1 * offset_lines_z);
        m_line_render_2.SetPosition(1, m_second_corner_mask + dir_2 * offset_lines_z);

        m_line_render_1.SetWidth(widht_line_start, widht_line_end);
        m_line_render_2.SetWidth(widht_line_start, widht_line_end);
    }
    private void LateUpdate()
    {
        if(is_init)
        DrawTriangle();
    }

    internal IEnumerator StartReduction(Action on_finish = null)
    {
        point_2 = m_start_pos_point_2;
        point_3 = m_start_pos_point_3;
        float fraction = 0;
        float timer = 0;
        Vector3 end_pos_point_1 = new Vector3(0, point_2.y, point_2.z);
        Vector3 end_pos_point_2 = new Vector3(0, point_3.y, point_3.z);
        Vector3 str_point_2 = point_2;
        Vector3 str_point_3 = point_3;
        while (fraction<1)
        {
            timer += Time.deltaTime;
            fraction = Mathf.Clamp01(timer/2);

            point_2 = Vector3.Lerp(str_point_2, end_pos_point_1, fraction);
            point_3 = Vector3.Lerp(str_point_3, end_pos_point_2, fraction);
            yield return null;
        }
        on_finish?.Invoke();
        yield return null;
    }

    internal IEnumerator FillingMask(float time, Action on_finish = null)
    {
        float fraction = 0;
        float timer = 0;
        m_filling_circle.transform.localScale = m_start_scale_filling_circle;
        while (fraction < 1)
        {
            timer += Time.deltaTime;
            fraction = Mathf.Clamp01(timer / time);
            m_filling_circle.transform.localScale = Vector3.Lerp(m_start_scale_filling_circle, m_finish_scale_filling_circle,fraction);
            yield return null;
        }
        on_finish?.Invoke();
        yield return null;
    }

    internal IEnumerator FillingRectMask(float time, Action on_finish = null,
        Action on_trigger_1 = null, float timer_trigger_1 = 0,
        Action on_trigger_2 = null, float timer_trigger_2 = 0)
    {
        float fraction = 0;
        float timer = 0;
        point_3.y = 0;
        point_4.y = 0;
        while (fraction < 1)
        {
            timer += Time.deltaTime;
            fraction = Mathf.Clamp01(timer / time);
            point_3.y = Mathf.Lerp(point_3.y, rect_point_finish_y, fraction);
            point_4.y = Mathf.Lerp(point_4.y, rect_point_finish_y, fraction);
            if (timer >= timer_trigger_1 && timer_trigger_1 > 0)
            {
                timer_trigger_1 = 0;
                on_trigger_1?.Invoke();
            }
            if (timer >= timer_trigger_2 && timer_trigger_2 > 0)
            {
                timer_trigger_2 = 0;
                on_trigger_2?.Invoke();
            }


            yield return null;
        }
        on_finish?.Invoke();
        yield return null;
    }
}

[Serializable]
public class ListsMaterials
{
    public List<MeshRenderer> m_list_group_stencil_mats;
}
