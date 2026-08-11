using System;
using System.Collections;
using UnityEngine;
using Random = UnityEngine.Random;

namespace GameCore.Scripts
{
    public class CameraShake3d : MonoBehaviour
    {
        [SerializeField] private Transform shakeContainer;
        [SerializeField] private Transform shakeDirection;
        
        [SerializeField] private float shakePower = 0.3f;
        [SerializeField] private float inTime = 0.1f;
        [SerializeField] private float outTime = 0.5f;
        
        private Coroutine shakeCoroutine;

        private void Update()
        {
            if (Input.GetKeyDown(KeyCode.U)) Shake();
        }
        
        public void Shake()
        {
            if (shakeCoroutine != null) StopCoroutine(shakeCoroutine);
            shakeCoroutine = StartCoroutine(ShakeZoomOut());
        }
        private IEnumerator ShakeZoomOut()
        {
            var _timer = 0f;
            var _currentDist = shakeContainer.localPosition.magnitude;
            var _inTime = (1f - Mathf.InverseLerp(0f, shakePower, _currentDist)) * inTime;
            
            if (_inTime > 0.001f)
            {
                do
                {
                    shakeContainer.localPosition = Vector3.Lerp(Vector3.zero, shakeDirection.localPosition.normalized*shakePower, _timer / _inTime);
                    _timer += Time.deltaTime;
                    yield return null;
                } while (_timer < _inTime);
            }

            shakeContainer.localPosition = shakeDirection.localPosition.normalized*shakePower;

            _timer = 0f;
            do
            {
                shakeContainer.localPosition = Vector3.Lerp(shakeDirection.localPosition.normalized*shakePower, Vector3.zero, _timer / outTime);
                _timer += Time.deltaTime;
                yield return null;
            } while (_timer < outTime);

            shakeContainer.localPosition = Vector3.zero;
        }
    }
}