using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;

public abstract class PatternAnimators : MonoBehaviour
{
    // Start is called before the first frame update
    public enum CurrentState
    {
        Empty,
        Run,
        Shoot,
        Idle,
        Special,
        Special_2
    }
    protected CurrentState m_current_state_animation;
    public abstract void AnimationRun();

    public abstract void AnimationShoot(float speed = 1, Action on_finish = null, bool forced = false);

    public abstract void AnimationIdle();

    public abstract void AnimationDeath(Action on_finish = null, bool reverse = false);

    public abstract void AnimationSpecial_1();

    public abstract void AnimationSpecial_2();

    public abstract void InitAnimationHandlers(Action on_finish);

    public abstract void PauseAnimations(int value);

    public virtual void AnimationRun(float speed)
    {

    }

}
