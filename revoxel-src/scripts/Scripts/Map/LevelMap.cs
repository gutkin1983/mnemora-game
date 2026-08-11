using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

public class LevelMap : MonoBehaviour
{
    // Start is called before the first frame update
    [Header("VISUAL_SETTINGS")]
    [SerializeField] Material m_material_for_shadows;
    [SerializeField] Color m_color_gradient_1;
    [SerializeField] Color m_color_gradient_2;
    [SerializeField] Color m_color_gradient_3;
    [SerializeField] Color m_sky_box_color_camera;
    [Header("LOGIC_COMPONENTS")]
    [SerializeField] GameObject m_prefab_shadow_caster;
    [SerializeField] Transform m_point_for_caster;
    [SerializeField] internal Transform m_flying_layer;
    [SerializeField] internal RespCharacterPoint m_resp_character_point;
    [SerializeField] internal FinishLevelPoint m_finish_level_point;
    [SerializeField] internal Transform m_start_point_camera;
    [SerializeField] internal Transform m_parent_3D_chank;
    [SerializeField] internal Transform m_parent_2D_chank;
    [SerializeField] internal List<Transform> m_list_corners_map;
    [SerializeField] internal Transform ground_surface;
    [SerializeField] internal RespEnemyPoint m_resp_uniq_npc;

    internal List<RespEnemyPoint> m_my_list_resp_enemy;
    internal Chank_Obstucles_n_Resps m_my_3D_environment;
    internal Level2DEnvironment m_my_2D_environment;
    internal GlobalEnum.TypeLevel m_type_level;
    [Header("Temporarily")]
    [SerializeField] Material m_material_for_reflections;
    [SerializeField] internal MeshRenderer m_ground;
    [SerializeField] GameObject Reflections_instance;
    [SerializeField] GameObject Shadows_instance;
    [SerializeField] GameObject Shadows_instance_without_npc;
    [SerializeField] internal MirrorCameraScript m_mirror_cam_script;

    public event Action on_fnish_init_level;

    private void Awake()
    {
      
       
    }
    void Start()
    {
    
    }

    internal void InitLevel(bool is_shadow = false, bool is_shadow_without_npc = false, int number_of_level = 1, LevelMap next_level_map = null)
    {
        if(m_prefab_shadow_caster!=null)
        Instantiate(m_prefab_shadow_caster, m_point_for_caster);
        RenderSettings.ambientSkyColor = m_color_gradient_1;
        RenderSettings.ambientEquatorColor = m_color_gradient_2;
        RenderSettings.ambientGroundColor = m_color_gradient_3;
        Camera.main.backgroundColor = m_sky_box_color_camera;
        m_my_list_resp_enemy = new List<RespEnemyPoint>();
        foreach (Transform child in m_my_3D_environment.m_parent_resps_enemies)
        {
            RespEnemyPoint resp = child.GetComponent<RespEnemyPoint>();
            if (resp && child.gameObject.activeSelf)
            {
                if(m_my_3D_environment.is_chank_short)
                {
                    Vector3 new_pos = new Vector3(resp.transform.position.x, resp.transform.position.y, resp.transform.position.z - m_my_3D_environment.offset_z_for_short_chank);
                    resp.transform.position = new_pos;
                }
                m_my_list_resp_enemy.Add(resp);
            }  
        }
        if (m_my_3D_environment.is_chank_short)
        {
            Vector3 new_pos = new Vector3(m_finish_level_point.transform.position.x, m_finish_level_point.transform.position.y, m_finish_level_point.transform.position.z - m_my_3D_environment.offset_z_for_short_chank);
            m_finish_level_point.transform.position = new_pos;
            Vector3 new_pos_uniq_resp = new Vector3(m_resp_uniq_npc.transform.position.x, m_resp_uniq_npc.transform.position.y, m_resp_uniq_npc.transform.position.z - m_my_3D_environment.offset_z_for_short_chank);
            m_resp_uniq_npc.transform.position = new_pos_uniq_resp;
        }
        on_fnish_init_level?.Invoke();
        Shadows_instance.SetActive(true);
        m_ground.material = m_material_for_shadows;
        Reflections_instance.SetActive(false);
        Shadows_instance_without_npc.SetActive(false);
        /*
        if(!is_shadow && m_mirror_cam_script != null && m_mirror_cam_script.isActiveAndEnabled)
        {
            Reflections_instance.SetActive(true);
            m_ground.material = m_material_for_reflections;
            m_mirror_cam_script.SingleStart();
            Shadows_instance.SetActive(false);
            Shadows_instance_without_npc.SetActive(false);
        }
        else
        {
            if(!is_shadow_without_npc)
            {
                Shadows_instance.SetActive(true);
                m_ground.material = m_material_for_shadows;
                Reflections_instance.SetActive(false);
                Shadows_instance_without_npc.SetActive(false);
            }
            else
            {
                Shadows_instance_without_npc.SetActive(true);
                m_ground.material = m_material_for_shadows;
                Shadows_instance.SetActive(false);
                Reflections_instance.SetActive(false);
            }
        }
        */
        if (next_level_map!=null && next_level_map.m_type_level == GlobalEnum.TypeLevel.boss)
        {
            m_finish_level_point.SetTextLevel("level_finish_boss", true);
        }
        else if(next_level_map != null)
        {
            m_finish_level_point.SetTextLevel("game_over_text_stage", false, number_of_level + 1);
        }
        else m_finish_level_point.SetTextLevel("level_finish_final_level", false);
    }

    internal Vector3 GetRandomPointOnMap()
    {
        Vector3 empty_destination = Vector3.zero;
        if (m_list_corners_map.Count > 0)
        {
            Vector3 corner_1 = m_list_corners_map[0].position;
            Vector3 corner_2 = m_list_corners_map[1].position;
            Vector3 corner_3 = m_list_corners_map[2].position;
            Vector3 corner_4 = m_list_corners_map[3].position;
            Vector3 random_position = new Vector3(UnityEngine.Random.Range(corner_1.x, corner_4.x), 0, UnityEngine.Random.Range(corner_1.z, corner_2.z));

            empty_destination = random_position;
            empty_destination.y = 0;
        }
        return empty_destination;
    }

    internal Vector3 GetRandomPointOnMapInRadius(Transform center_object,float radius)
    {
        Vector3 empty_destination = Vector3.zero;
        if (m_list_corners_map.Count > 0)
        {
            Vector3 corner_1 = m_list_corners_map[0].position;
            Vector3 corner_2 = m_list_corners_map[1].position;
            Vector3 corner_4 = m_list_corners_map[3].position;
            float _x = 0;
            float _z = 0;
            float angleRadians = 0;
            Vector3 point_position;

            float random_angle = UnityEngine.Random.Range(0, 360);
            angleRadians = random_angle * Mathf.PI / 180.0f;
            _x = radius * Mathf.Cos(angleRadians);
            _z= radius * Mathf.Sin(angleRadians);
            point_position =  new Vector3(_x, 0, _z);
            point_position += center_object.position;

            if (point_position.x < corner_1.x)
                point_position.x = corner_1.x;
            else if(point_position.x > corner_4.x)
                point_position.x = corner_4.x;
            if (point_position.z < corner_1.z)
                point_position.z = corner_1.z;
            else if (point_position.z > corner_2.z)
                point_position.z = corner_2.z;

            empty_destination = point_position;
            empty_destination.y = 0;
        }
        return empty_destination;
    }

    internal float GetMaxZ()
    {
        return m_list_corners_map[1].position.z;
    }
    internal float GetMinZ()
    {
        return m_list_corners_map[0].position.z;
    }
    internal float GetMaxX()
    {
        return m_list_corners_map[3].position.x;
    }
    internal float GetMinX()
    {
        return m_list_corners_map[0].position.x;
    }
    // Update is called once per frame
    void Update()
    {
        
    }
}
