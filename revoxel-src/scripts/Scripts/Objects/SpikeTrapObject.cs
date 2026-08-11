using System;
using System.Collections;
using GameCore.Scripts.Map;
using UnityEngine;

namespace GameCore.Scripts.Objects
{
    public class SpikeTrapObject : TrapObject
    {
        [SerializeField] private float damageInstant;
        [SerializeField] private float damageStay;
        [SerializeField] private float damageStayPeriod;

        private Coroutine m_coroutine;
        private void OnTriggerEnter(Collider other)
        {
            if (other.gameObject.layer == (int)GlobalEnum.LayersCollsion.Player)
            {
                if (m_coroutine == null)
                {
                    m_coroutine = StartCoroutine(DamagePlayer(other));
                }
            }
        }

        private void OnTriggerExit(Collider other)
        {
            if (other.gameObject.layer == (int)GlobalEnum.LayersCollsion.Player)
            {
                if (m_coroutine != null)
                {
                    StopCoroutine(m_coroutine);
                    m_coroutine = null;
                }
            }
        }

        private IEnumerator DamagePlayer(Collider other)
        {
            MainCharacter player = other.gameObject.GetComponent<MainCharacter>();
            int playerHpMax = (player.ReturnModel() as ModelDataCharacter)?.health_summary ?? 0;
            player.GetDamage((int)(playerHpMax * damageInstant), transform, null);

            do
            {
                yield return new WaitForSeconds(damageStayPeriod);
                player.GetDamage((int)(playerHpMax * damageStay), transform, null);
            } while (true);
        }
    }
}