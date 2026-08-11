using System;
using System.Collections;
using UnityEngine;
using Random = UnityEngine.Random;

namespace GameCore.Scripts
{
    public class CameraShake : MonoBehaviour
    {
        [SerializeField] private ShakeType shakeType;
        [SerializeField] private float shakePower = 0.3f;
        
     
        [SerializeField] private float inTime = 0.1f;
     
        [SerializeField] private float outTime = 0.5f;

       
        [SerializeField] private float totalTime = 0.5f;
      
        [SerializeField] private float singleTime = 0.05f;
        
       
        [SerializeField] private Vector2 direction = Vector2.zero;
            
        private Camera camera;
        private Coroutine shakeCoroutine;
        private float initialCameraSize;
        private Vector3 initialCameraPosition;
        
        public enum ShakeType
        {
            ZoomOut,
            ShakeDirection,
            ShakeRandom,
            ShakeDirectionDiminishing,
            ShakeRandomDiminishing,
        }

        private void Start()
        {
            camera = GetComponent<Camera>();
        }

        private void Update()
        {
            if (Input.GetKeyDown(KeyCode.U)) Shake();
        }
        
        public void Shake()
        {
            if (shakeCoroutine != null) StopCoroutine(shakeCoroutine);
            switch (shakeType)
            {
                case ShakeType.ZoomOut:
                    shakeCoroutine = StartCoroutine(ShakeZoomOut());
                    break;
                case ShakeType.ShakeDirection:
                    shakeCoroutine = StartCoroutine(ShakeDirection());
                    break;
                case ShakeType.ShakeRandom:
                    shakeCoroutine = StartCoroutine(ShakeRandom());
                    break;
                case ShakeType.ShakeDirectionDiminishing:
                    shakeCoroutine = StartCoroutine(ShakeDirectionDiminishing());
                    break;
                case ShakeType.ShakeRandomDiminishing:
                    shakeCoroutine = StartCoroutine(ShakeRandomDiminishing());
                    break;
            }
            
        }
        private IEnumerator ShakeZoomOut()
        {
            if (initialCameraSize == 0f) initialCameraSize = camera.orthographicSize;
            
            var _timer = 0f;
            var _currentSize = camera.orthographicSize;
            var _inTime = (1f - Mathf.InverseLerp(initialCameraSize, initialCameraSize + shakePower, _currentSize)) * inTime;
            
            if (_inTime > 0.001f)
            {
                do
                {
                    camera.orthographicSize = Mathf.Lerp(_currentSize, initialCameraSize + shakePower, _timer / _inTime);
                    _timer += Time.deltaTime;
                    yield return null;
                } while (_timer < _inTime);
            }

            camera.orthographicSize = initialCameraSize + shakePower;

            _timer = 0f;
            do
            {
                camera.orthographicSize = Mathf.Lerp(initialCameraSize + shakePower, initialCameraSize, _timer / outTime);
                _timer += Time.deltaTime;
                yield return null;
            } while (_timer < outTime);

            camera.orthographicSize = initialCameraSize;
        }
        
        private IEnumerator ShakeDirection()
        {
            if (initialCameraPosition == null) initialCameraPosition = camera.transform.localPosition;
            
            var _timer = 0f;
            float mult = 1f;

            _timer = 0f;
            do
            {
                camera.transform.localPosition = initialCameraPosition +
                                                 (Vector3) direction.normalized * Random.Range(0, shakePower) * mult;

                mult *= -1;

                _timer += Time.deltaTime;
                yield return new WaitForSeconds(singleTime);
                _timer += singleTime;
            } while (_timer < totalTime);

            camera.transform.localPosition = initialCameraPosition;
        }
        
        private IEnumerator ShakeRandom()
        {
            if (initialCameraPosition == null) initialCameraPosition = camera.transform.localPosition;
            
            var _timer = 0f;

            _timer = 0f;
            do
            {
                camera.transform.localPosition = initialCameraPosition +
                                                 (Vector3)Random.insideUnitCircle * shakePower;

                _timer += Time.deltaTime;
                yield return new WaitForSeconds(singleTime);
                _timer += singleTime;
            } while (_timer < totalTime);

            camera.transform.localPosition = initialCameraPosition;
        }
        
        private IEnumerator ShakeDirectionDiminishing()
        {
            if (initialCameraPosition == null) initialCameraPosition = camera.transform.localPosition;
            
            var _timer = 0f;
            float mult = 1f;

            _timer = 0f;
            do
            {
                camera.transform.localPosition = initialCameraPosition +
                                                 (Vector3)direction.normalized * Random.Range(0, shakePower) * mult * (1f - _timer/totalTime);

                mult *= -1;
                
                _timer += Time.deltaTime;
                yield return new WaitForSeconds(singleTime);
                _timer += singleTime;
            } while (_timer < totalTime);

            camera.transform.localPosition = initialCameraPosition;
        }
        
        private IEnumerator ShakeRandomDiminishing()
        {
            if (initialCameraPosition == null) initialCameraPosition = camera.transform.localPosition;
            
            var _timer = 0f;

            _timer = 0f;
            do
            {
                camera.transform.localPosition = initialCameraPosition +
                                                 (Vector3)Random.insideUnitCircle * shakePower * (1f - _timer/totalTime);

                _timer += Time.deltaTime;
                yield return new WaitForSeconds(singleTime);
                _timer += singleTime;
            } while (_timer < totalTime);

            camera.transform.localPosition = initialCameraPosition;
        }
    }
}