using UnityEngine;

namespace GameCore.Scripts.Rewards
{
    public class WheelOfSuccessController : MonoBehaviour
    {
        [SerializeField] private Canvas canvas;
        [SerializeField] private WheelOfSuccess wheel_of_success;
        
        public void InitializeWheelOfSuccessModule(Camera worldCamera)
        {
            wheel_of_success.InitializeWheelOfSuccessModule(worldCamera);
        }

        public void OpenPopup()
        {
            wheel_of_success.ConfigureWheel();
        }
    }
}