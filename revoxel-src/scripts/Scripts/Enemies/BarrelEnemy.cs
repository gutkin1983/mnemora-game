using System.Collections;
using System.Linq;
using UnityEngine;

namespace GameCore.Scripts.Enemies
{
    public class BarrelEnemy : MeleeEnemy
    {
        [SerializeField] private BarrelType barrel_type;
        [SerializeField] public float hp_mult;
        [SerializeField] public float damage_mult;
        
        protected override void ConfigureInstanceEnemy()
        {
            base.ConfigureInstanceEnemy();
            LastingEffect effect;

            switch (barrel_type)
            {
                case BarrelType.bolt:
                    effect = new LastingEffect
                    {
                        m_label_effect = GlobalEnum.ProjecttileEffects._barrel_death_bolt,
                        m_value_1 = 4f,
                        m_value_2 = m_my_enemy_data.damage_summary,
                        m_is_on_death = true
                    };
                    break;
                case BarrelType.blaze:
                    effect = new LastingEffect
                    {
                        m_label_effect = GlobalEnum.ProjecttileEffects._barrel_death_blaze,
                        m_value_1 = 4f,
                        m_value_2 = m_my_enemy_data.damage_summary,
                        m_is_on_death = true
                    };
                    break;
                default:
                    effect = new LastingEffect
                    {
                        m_label_effect = GlobalEnum.ProjecttileEffects._barrel_death_poison,
                        m_value_1 = 4f,
                        m_value_2 = m_my_enemy_data.damage_summary,
                        m_is_on_death = true
                    };
                    break;
            }
            
            RegisterEffectLabelBarrel(effect);
        }

        override internal void RegisterEffectLabel(LastingEffect effect)
        {
            return;
        }
        
        private void RegisterEffectLabelBarrel(LastingEffect effect)
        {
            LastingEffect my_effect = new LastingEffect
            {
                m_label_effect = effect.m_label_effect,
                m_value_1 = effect.m_value_1,
                m_value_2 = effect.m_value_2,
                m_value_3 = effect.m_value_3,
                m_value_4 = effect.m_value_4,
                is_this_effect_already_active = effect.is_this_effect_already_active,
                m_fx_effect_1 = effect.m_fx_effect_1,
                m_line_render_1 = effect.m_line_render_1,
                m_is_on_death = effect.m_is_on_death
            };
            if (m_list_labels_effects_on_me.FirstOrDefault(x=> x.m_label_effect == effect.m_label_effect) == null)
            {
                m_list_labels_effects_on_me.Add(my_effect);
                if (my_effect.m_is_on_death)
                {
                    count_effects_after_death += 1;
                }
            }
        }
        
        public override IEnumerator ShootingLogic()
        {
            yield return null;
        }
        
        public override void StartLogic()
        {

        }
        
        private enum BarrelType
        {
            bolt,
            blaze,
            poison
        }
    }
}