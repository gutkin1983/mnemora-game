using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class ReputationLevel : Currency
{
    public override string ToString()
    {
        return $"[Reputation Level Id={Id} Value={Value}]";
    }
}
