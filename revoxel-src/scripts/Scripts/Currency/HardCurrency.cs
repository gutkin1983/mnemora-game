using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class HardCurrency : Currency
{
    public override string ToString()
    {
        return $"[HardCurrency Id={Id} Value={Value}]";
    }
}
