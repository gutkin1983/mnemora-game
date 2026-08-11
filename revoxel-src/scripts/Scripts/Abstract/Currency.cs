using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UniRx;
using System;
using Newtonsoft.Json;

public abstract class Currency : IItem
{
    [JsonIgnore]
    public DoubleReactiveProperty ReactiveValue { get; } = new DoubleReactiveProperty();
    public string Id { get; set; }
    private int m_value;
    public int Value
    {
        get => m_value;
        set
        {
            m_value = value;
            ReactiveValue.Value = value;
        }
    }
}
