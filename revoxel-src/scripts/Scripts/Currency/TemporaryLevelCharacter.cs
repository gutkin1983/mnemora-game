using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class TemporaryLevelCharacter : Currency
{
    public override string ToString()
    {
        return $"[Temporary Level Character Id={Id} Value={Value}]";
    }
}
