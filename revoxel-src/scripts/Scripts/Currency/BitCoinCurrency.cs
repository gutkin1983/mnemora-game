using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class BitCoinCurrency : Currency
{

    public override string ToString()
    {
        return $"[BitCoinCurrency Id={Id} Value={Value}]";
    }

}
