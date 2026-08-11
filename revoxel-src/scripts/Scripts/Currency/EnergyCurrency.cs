using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class EnergyCurrency : Currency
{
    public override string ToString()
    {
        return $"[EnergyCurrency Id={Id} Value={Value}]";
    }
}
