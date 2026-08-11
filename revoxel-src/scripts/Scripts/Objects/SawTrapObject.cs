using System;
using System.Collections;
using GameCore.Scripts.Map;
using UnityEngine;

namespace GameCore.Scripts.Objects
{
    public class SawTrapObject : TrapObject
    {
        [SerializeField] private Transform movingObject;
        [SerializeField] private Transform pointA;
        [SerializeField] private Transform pointB;
        [SerializeField] private float damageInstant;
        [SerializeField] private float speed;
        [SerializeField] private bool fromA;
        [SerializeField] private AnimationCurve speedCurve;

        private void OnEnable()
        {
            StartCoroutine(Moving());
        }

        private void OnTriggerEnter(Collider other)
        {
            if (other.gameObject.layer == (int)GlobalEnum.LayersCollsion.Player)
            {
                MainCharacter player = other.gameObject.GetComponent<MainCharacter>();
                int playerHpMax = (player.ReturnModel() as ModelDataCharacter)?.health_summary ?? 0;
                player.GetDamage((int)(playerHpMax * damageInstant), transform, null);
            }
        }
        
        private IEnumerator Moving()
        {
            var distance = Vector3.Distance(pointA.position, pointB.position);
            var normalizedSpeed = speed / distance;
            var normalizedPosition = fromA ? 0f : 1f;
            
            do
            {
                if (normalizedPosition < 0.5f)
                {
                    movingObject.transform.position = pointA.position;
                    while (normalizedPosition < 1f)
                    {
                        normalizedPosition += normalizedSpeed * speedCurve.Evaluate(Mathf.Clamp01(normalizedPosition)) * Time.deltaTime;
                        movingObject.transform.position =
                            Vector3.Lerp(pointA.position, pointB.position, normalizedPosition);
                        yield return null;
                    }
                    normalizedPosition = 1f;
                }
                else
                {
                    movingObject.transform.position = pointB.position;
                    while (normalizedPosition > 0f)
                    {
                        normalizedPosition -= normalizedSpeed * speedCurve.Evaluate(Mathf.Clamp01(normalizedPosition)) * Time.deltaTime;
                        movingObject.transform.position =
                            Vector3.Lerp(pointA.position, pointB.position, normalizedPosition);
                        yield return null;
                    }
                    normalizedPosition = 0f;
                }
            } while (true);
        }
        
    }
}