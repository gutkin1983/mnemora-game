using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace GameCore.Scripts.Map
{
    public class ObstacleDestroyable : Obstucle
    {
        [SerializeField] public float hp_mult;
        [SerializeField] private GameObject damage_revoxel;
        [SerializeField] private GameObject death_revoxel;
        [SerializeField] private GameObject death_fx;
        [SerializeField] private Transform shake_container;
        [SerializeField] private float m_shake_power;
        [SerializeField] private List<GameObject> destruction_stages;

        private int current_stage = 0;
        protected int m_hp;
        protected int m_hp_max;
        private Coroutine m_shaking_routine;
        private MaterialPropertyBlock m_material_property_block;

        public void ConfigObstacleDestroyable(int hp_max)
        {
            m_hp_max = hp_max;
            m_hp = hp_max;
        }

        private void Awake()
        {
            m_material_property_block = new MaterialPropertyBlock();
        }

        public void GetDamage(int damage, Vector3 direction)
        {
            m_hp -= damage;
            if (m_hp > 0)
            {
                DamageReaction(direction);
            }
            else
            {
                OnDeath();
            }
        }

        protected void OnDeath()
        {
            AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.skill_death_bomb_damage);
            var revoxelGO = Instantiate(this.death_revoxel, death_revoxel.transform.position, Quaternion.identity);
            revoxelGO.SetActive(true);
            Destroy(revoxelGO, 10f);
            var revoxel = revoxelGO.GetComponent<VoxelExplosion>();
            revoxel.Init(m_material_property_block);
            revoxel.Explosion();
            death_fx.SetActive(true);
            death_fx.transform.SetParent(null, true);
            Destroy(death_fx, 10f);
            Destroy(gameObject);
        }

        protected void DamageReaction(Vector3 direction)
        {
            if ((float) m_hp / m_hp_max < 1f - (float) (current_stage + 1) / destruction_stages.Count)
            {
                DestructionStage();
            }
            DamageReactionShake(direction);
        }

        private void DestructionStage()
        {
            if (current_stage < destruction_stages.Count - 1)
            {
                current_stage++;
                for (int i = 0; i < destruction_stages.Count; i++)
                {
                    destruction_stages[i].SetActive(current_stage==i);
                }
                
                var revoxelGO = Instantiate(this.damage_revoxel, damage_revoxel.transform.position, Quaternion.identity);
                revoxelGO.SetActive(true);
                Destroy(revoxelGO, 10f);
                var revoxel = revoxelGO.GetComponent<VoxelExplosion>();
                revoxel.Init(m_material_property_block);
                revoxel.Explosion();
                
                AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.skill_death_bomb_damage);
            }
        }

        public virtual void DamageReactionShake(Vector3 direction)
        {
            if (m_shaking_routine == null)
                m_shaking_routine = StartCoroutine(ShakingEnemy(direction));
            else
            {
                StopCoroutine(m_shaking_routine);
                m_shaking_routine = null;
                m_shaking_routine = StartCoroutine(ShakingEnemy(direction));
            }
        }

        private IEnumerator ShakingEnemy(Vector3 direction)
        {
            float time_shaking = 0.05f;
            float timer = 0;
            float nav_mesh_multiplier = 1.5f;
            
            shake_container.localPosition = Vector3.zero;
            
            while (timer < time_shaking)
            {
                shake_container.localPosition = Vector3.Lerp(Vector3.zero, direction.normalized*m_shake_power, timer/time_shaking);
                timer += Time.deltaTime;
                yield return null;
            }

            timer = 0;
            shake_container.localPosition = direction.normalized*m_shake_power;
            
            while (timer < time_shaking)
            {
                shake_container.localPosition = Vector3.Lerp(direction.normalized*m_shake_power, Vector3.zero, timer/time_shaking);
                timer += Time.deltaTime;
                yield return null;
            }
            
            shake_container.localPosition = Vector3.zero;

            yield return null;
        }

    }
}