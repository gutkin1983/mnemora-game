using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using System;
using static ShelfShopEnum;

[CreateAssetMenu(fileName = "ShopConfig", menuName = "CreateShopConfig",order = 4)]
public class ShopConfig : ScriptableObject
{
    public List<ConfigShop> m_list_shop_config;
    public List<ConfigCostsShop> m_list_shop_costs_config;
}

[Serializable]
public class ConfigShop
{
    public ShopShelf m_shelf_name;
    public int m_hard_currency_cost;
    public int m_soft_currency_cost;
    public int m_key_common;
    public int m_key_great;
    public int m_key_rare;
    public int m_key_epic;
    public int m_bitCoin_cost;
    public float m_real_cost;
    public string m_URL_Link;

}
[Serializable]
public class ConfigCostsShop
{
    public ShopShelf m_shelf_name;
    public float m_Real_value;
    public int m_BitCoin_value;
    public int m_softCurrency_value;
    public int m_hardCurrency_value;
    public int m_key_common_value;
    public int m_key_great_value;
    public int m_key_rare_value;
    public int m_key_epic_value;
    public string UI_Link;
}