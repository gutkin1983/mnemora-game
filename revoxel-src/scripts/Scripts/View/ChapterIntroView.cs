using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using TMPro;

public class ChapterIntroView : MonoBehaviour
{
    [SerializeField] Button m_button_intro_1;
    [SerializeField] Image m_my_image_view;
    [SerializeField] TextMeshProUGUI m_text_name_chapter;
    internal float my_position_on_scroll;
    Vector2 size_image_at_start = new Vector2();
    float size_font_at_start;
    private void Awake()
    {
        if(StaticResourceHanlder.Instance!= null)
        {
            StaticResourceHanlder.Instance.on_unload_resources_main_menu -= UnloadResourceMyView;
            StaticResourceHanlder.Instance.on_unload_resources_main_menu += UnloadResourceMyView;
        }
        LoadResourceMyView();
        size_image_at_start = m_my_image_view.rectTransform.sizeDelta;
        size_font_at_start = m_text_name_chapter.fontSizeMax;
    }
    internal void SetViewEnable(bool value)
    {
        m_button_intro_1.enabled = value;
    }

    internal void ScaleImage(float norm_pos_scroll, Vector2 min_size, int max_chapters, float max_size_font)
    {
        float value = Mathf.Abs(norm_pos_scroll - my_position_on_scroll);
        Vector2 new_size = Vector2.Lerp(size_image_at_start, min_size, value * max_chapters);
        float max_size_text = Mathf.Lerp(size_font_at_start, max_size_font, value * max_chapters);
        m_text_name_chapter.fontSizeMax = max_size_text;
        m_my_image_view.rectTransform.sizeDelta = new_size;
    }

    private Object my_resource_asset;
    private void LoadResourceMyView()
    {
        /*
        my_resource_asset = Resources.Load<Sprite>($"Sprites/UI/MainMenu/{m_my_image_view.name}");
        if (my_resource_asset != null)
            m_my_image_view.sprite = my_resource_asset as Sprite;
        */
    }

    private void UnloadResourceMyView()
    {
        m_my_image_view.sprite = null;
        if (my_resource_asset != null)
        Resources.UnloadAsset(my_resource_asset);
    }
}
