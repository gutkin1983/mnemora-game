using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using Zenject;

public class TutorStep : MonoBehaviour
{
    public int m_number_of_step = 0;
    public float delay = 0;
    public float offset_y = 0;
    public float offset_bounds_x = 0;
    public float offset_bounds_y = 0;
    public bool is_all_cameras = true;
    public Camera m_camera_UI;
    public GlobalEnum.LayersCollsion layer;
    private TutorialController m_tutorial_controller;
    [Inject]
    public void Initialize(TutorialController tut_controller)
    {
        m_tutorial_controller = tut_controller;
        if(m_tutorial_controller!=null)
        m_tutorial_controller.RegisterStep(this);
    }
    // Start is called before the first frame update

    private void Awake()
    {
        
    }
}
