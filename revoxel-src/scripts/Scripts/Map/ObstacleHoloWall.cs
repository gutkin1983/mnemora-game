using System;
using UnityEngine;

namespace GameCore.Scripts.Map
{
#if UNITY_EDITOR
    [ExecuteInEditMode]
#endif
    public class ObstacleHoloWall : MonoBehaviour
    {
        [SerializeField] private Transform plane;
        [SerializeField] private Transform cube;
        [SerializeField] private Transform destination;

        private void Start()
        {
            UpdateView();
        }

        private void UpdateView()
        {
            plane.transform.localPosition = (destination.localPosition / 2f).WithY(0.23f);
            cube.transform.localPosition = (destination.localPosition / 2f).WithY(0.78f);
            
            plane.transform.rotation = Quaternion.LookRotation(destination.position-transform.position);
            plane.transform.Rotate(new Vector3(-90f, 90f, 0f));
            plane.localScale = plane.localScale.WithX(Vector3.Distance(transform.position, destination.position)/10f);
            
            cube.transform.rotation = Quaternion.LookRotation(destination.position-transform.position);
            cube.transform.Rotate(new Vector3(-90f, 90f, 0f));
            cube.localScale = cube.localScale.WithX(Vector3.Distance(transform.position, destination.position)/10f);
        }
    }
}