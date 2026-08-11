using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UniRx;

public interface IItem
{
    DoubleReactiveProperty ReactiveValue { get; }
    string Id { get; set; }
    int Value { get; set; }
}
