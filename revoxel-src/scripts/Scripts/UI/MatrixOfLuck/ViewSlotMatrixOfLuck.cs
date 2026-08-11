using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using TMPro;

public class ViewSlotMatrixOfLuck : MonoBehaviour
{
    [SerializeField] internal Image m_my_main_image;
    [SerializeField] TextMeshProUGUI m_text_value_count;
    [SerializeField] GameObject m_frame_target;
    public GlobalEnum.TypeItemMatrixOfLuck m_type_reward;
    internal GlobalEnum.ActiveAbilities m_ability = GlobalEnum.ActiveAbilities.empty;
    internal int count_reward = 0;
    Color color_enable;
    private void Awake()
    {
        color_enable = new Color();
        color_enable = m_my_main_image.color;
    }
    public void SetView(Sprite _sprite = null, string value = "", GlobalEnum.TypeItemMatrixOfLuck _type_reward = GlobalEnum.TypeItemMatrixOfLuck.bitcoin)
    {
        if(_sprite!=null)
        m_my_main_image.sprite = _sprite;
        m_text_value_count.text = $"{value}";
        m_type_reward = _type_reward;
    }

    public void EnableFrame(bool value)
    {
       // m_frame_target.SetActive(value);
        if (value)
            m_my_main_image.color = color_enable;
        else m_my_main_image.color = Color.gray;
    }

}
