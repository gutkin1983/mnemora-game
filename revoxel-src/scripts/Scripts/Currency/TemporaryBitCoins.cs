using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class TemporaryBitCoins : Currency
{
    public override string ToString()
    {
        return $"[Temporary Bit coins Id={Id} Value={Value}]";
    }
}
