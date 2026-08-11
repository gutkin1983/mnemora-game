using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using System;
using UnityEngine.EventSystems;
using System.Linq;
public class ScrollStreets : MonoBehaviour, IBeginDragHandler, IDragHandler, IEndDragHandler
{
    [SerializeField] internal ScrollRect m_scroll;
    [SerializeField] HorizontalLayoutGroup m_horizontal_layout;
    [SerializeField] List<ChapterIntroView> m_list_views_chapters;
    [SerializeField] float min_size_font;
    [SerializeField] Vector2 min_size_chapters;
    public int max_chapters = 2;
    internal Coroutine scrolling_routine =null;
    public event Action on_end_dragg;
    public event Action on_start_dragg;
    internal Dictionary<float, int> chapters_on_scroll = new Dictionary<float, int>();
    List<float> list_keys = new List<float>();

    internal void SetScrollChapter(int chapter)
    {
  
        float widht_step = 0;
        if (max_chapters > 1)
            widht_step = 1 / (float)(max_chapters - 1);

        chapters_on_scroll.Clear();
        list_keys.Clear();
        for (int i = 0; i < max_chapters; i++)
        {

            float _pos = (float)(i) * widht_step;
            chapters_on_scroll.Add(_pos, i + 1);
            list_keys.Add(_pos);
            m_list_views_chapters[i].my_position_on_scroll = _pos;
        }
        if (chapter == 1)
        {
            widht_step = 0;
            chapter= 0;
        }
        else if (chapter == max_chapters)
        {
            widht_step = 1;
        }
        float finish_pos = ((float)(chapter - 1) * widht_step);
        if (finish_pos > 1)
            finish_pos = 1;
        m_scroll.horizontalNormalizedPosition = finish_pos;
    }

    internal void ScalingChapters()
    {
        m_list_views_chapters.ForEach(x => x.ScaleImage(m_scroll.normalizedPosition.x, min_size_chapters,max_chapters, min_size_font));
    }

    internal int FindChapterOnPosScroll(float pos)
    {
        float finish = list_keys.OrderBy(x => Math.Abs(pos - x))
        .ThenByDescending(x => x)
        .First();
        //float b = list.Where(x => x < pos).OrderBy(x => Math.Abs(pos - x)).First();
        //float finish = a.Equals(b) ? a : Math.Min(a, b);

        foreach (KeyValuePair<float, int> chapter in chapters_on_scroll)
        {
            if(Mathf.Approximately(chapter.Key,finish))
                return chapter.Value;
        }
        return 1;
    }

    internal void StopLerpingPosition()
    {
        if (scrolling_routine != null)
        {
            StopCoroutine(scrolling_routine);
            scrolling_routine = null;
        }
            
    }

    internal void InterpolatePosition(int chapter_next, Action on_finish)
    {
        float widht_step = 0;
        if (max_chapters>1)
        widht_step = 1 / (float)(max_chapters-1);
        if (chapter_next == 1)
        {
            widht_step = 0;
            chapter_next = 0;
        }
        else if(chapter_next == max_chapters)
        {
            widht_step = 1;
        }
        float finish_pos = ((float)(chapter_next-1) * widht_step);
        if (finish_pos > 1)
            finish_pos = 1;
        if(scrolling_routine == null && isActiveAndEnabled)
        scrolling_routine = StartCoroutine(SetPositionScroll(finish_pos, on_finish));
    }

    IEnumerator SetPositionScroll(float finish_pos, Action on_finish)
    {
        float timer = 0;
        float fraction = 0;
        float norm_pos = m_scroll.horizontalNormalizedPosition;
        while (fraction<1)
        {
            timer += Time.deltaTime;
            fraction = Mathf.Clamp01(timer / 0.5f);
            float finish_p = Mathf.Lerp(norm_pos, finish_pos, fraction);
            m_scroll.horizontalNormalizedPosition = finish_p;
            yield return null;
        }
        scrolling_routine = null;
        yield return null;
        on_finish?.Invoke();
    }

    public void OnBeginDrag(PointerEventData eventData)
    {
        on_start_dragg?.Invoke();
    }

    public void OnDrag(PointerEventData eventData)
    {
     
    }

    public void OnEndDrag(PointerEventData eventData)
    {
        on_end_dragg?.Invoke();
    }

    private void Update()
    {
        ScalingChapters();
    }
}
