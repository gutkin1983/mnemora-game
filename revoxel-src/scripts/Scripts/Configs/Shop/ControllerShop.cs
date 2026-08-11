using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using System;
using System.Linq;
using Zenject;
using Model;
using I2.Loc;
using TMPro;
using UnityEngine.Events;
using static ShelfShopEnum;
using GameCore.Scripts.Rewards;
using Random = UnityEngine.Random;

public class ControllerShop : MonoBehaviour
{
    [Header("UI")]
    [SerializeField] internal List<Canvas> m_list_canvases_shop;
    public UnityAction m_checkWalletAction;
    [SerializeField] internal RectTransform m_canvas;
    [SerializeField] internal Transform m_ImageNoMoney;

    public ScrollRect scrollRect;
    public RectTransform m_contentPanel;

    [SerializeField] Image notification_free_chest;
    [SerializeField] internal Image m_ImageCostChestCommon;
    [SerializeField] internal Image m_ImageCostChestGreat;
    [SerializeField] internal Image m_ImageCostChestRare;
    [SerializeField] internal Image m_ImageCostChestEpic;

    [SerializeField] internal TMP_Text m_TextCostChestCommon;
    [SerializeField] internal TMP_Text m_TextCostChestGreat;
    [SerializeField] internal TMP_Text m_TextCostChestRare;
    [SerializeField] internal TMP_Text m_TextCostChestEpic;

    [SerializeField] internal TMP_Text m_text_price_gems_1;
    [SerializeField] internal TMP_Text m_text_price_gems_2;
    [SerializeField] internal TMP_Text m_text_price_gems_3;

    [SerializeField] internal TMP_Text m_text_price_gems_4;
    [SerializeField] internal TMP_Text m_text_price_gems_5;
    [SerializeField] internal TMP_Text m_text_price_gems_6;

    [SerializeField] internal TMP_Text m_text_price_softcur_1;
    [SerializeField] internal TMP_Text m_text_price_softcur_2;
    [SerializeField] internal TMP_Text m_text_price_softcur_3;
    [SerializeField] internal TMP_Text m_TextNotificationCount;
    [SerializeField] internal GameObject m_objNotification;

    [SerializeField] internal TMP_Text m_text_price_newbie_pack;
    [SerializeField] internal TMP_Text m_text_price_hack_pack;
    [SerializeField] internal TextMeshProUGUI m_text_fake_price_newbie_pack;
    [SerializeField] internal TextMeshProUGUI m_text_fake_price_hack_pack;

    [SerializeField] internal LocalizationParamsManager m_text_timer;

    [SerializeField] internal Sprite m_Crystal;
    [SerializeField] internal Sprite m_keyCommon;
    [SerializeField] internal Sprite m_keyGreat;
    [SerializeField] internal Sprite m_keyRare;
    [SerializeField] internal Sprite m_keyEpic;
    [SerializeField] internal Sprite m_sprite_timerPlay;
    [SerializeField] internal Sprite m_sprite_yellowButtonOff;
    [SerializeField] internal Sprite m_sprite_yellowButtonOn;
    [SerializeField] internal Sprite m_sprite_greenInappButton;
    [SerializeField] internal Sprite m_sprite_yellowInappButton;

    [SerializeField] internal Image m_image_ButtonCommonChest;

    [SerializeField] internal RectTransform item;
    [SerializeField] internal RectTransform item2;
    [SerializeField] internal RectTransform item3;
    [SerializeField] internal RectTransform item4;
    [SerializeField] internal RectTransform item5;

    [SerializeField] internal Image m_spinner;

    [SerializeField] internal ListInventoryItemConfig m_items_resources;
    [SerializeField] internal Button m_newbiePackButton;
    [SerializeField] internal Button m_hackPackButton;

    [SerializeField] internal Button m_advertisingButton;

    [Header("PopUp")]

    [SerializeField] internal GameObject ChestPopUp;
    [SerializeField] internal GameObject SpinerPopUp;

    [SerializeField] internal Image m_Image_frameitem;
    [SerializeField] internal Image m_Image_iconitem;
    [SerializeField] internal Localize m_textDescriptionItem;

    [SerializeField] internal Localize m_text_health_or_atack;
    [SerializeField] internal TextMeshProUGUI m_text_health_or_atack_number;

    [SerializeField] internal TextMeshProUGUI m_text_health_number;
    [SerializeField] internal TextMeshProUGUI m_text_atack_number;
    [SerializeField] internal TextMeshProUGUI m_text_health;
    [SerializeField] internal TextMeshProUGUI m_text_atack;
    [SerializeField] internal Localize m_name_item;
    [SerializeField] internal TextMeshProUGUI m_rank_item;
    [SerializeField] internal Button m_openAgainButton;
    [SerializeField] internal Image m_openAgainImage;

    [SerializeField] internal TextMeshProUGUI m_TMP_openAgain;
    [SerializeField] internal Image m_ImageOpenAgain;
    [SerializeField] internal Sprite m_ButtonYellowOFF;
    [SerializeField] internal Sprite m_ButtonYellowON;
    [SerializeField] internal Button m_BackPopUpButton;

    [SerializeField] private Sprite m_SpriteOpenAgainYellow;
    [SerializeField] private Sprite m_SpriteOpenAgainGrey;

    SpriteState spr_state = new SpriteState();



    [Header("PopUpFX")]
    [SerializeField] internal GameObject m_ChestCommonFX;
    [SerializeField] internal GameObject m_ChestGreatFX;
    [SerializeField] internal GameObject m_ChestRareFX;
    [SerializeField] internal GameObject m_ChestEpicFX;

    [SerializeField] internal GameObject m_CommonUnlockFX;
    [SerializeField] internal GameObject m_GreatUnlockFX;
    [SerializeField] internal GameObject m_RareUnlockFX;
    [SerializeField] internal GameObject m_EpicUnlockFX;
    [SerializeField] internal GameObject m_CellCommonFX;
    [SerializeField] internal GameObject m_CellGreatFX;
    [SerializeField] internal GameObject m_CellRareFX;
    [SerializeField] internal GameObject m_CellEpicFX;


    [SerializeField] internal Animator m_anim_Chest1;
    [SerializeField] internal Animator m_anim_Chest2;
    [SerializeField] internal Animator m_anim_Chest3;
    [SerializeField] internal Animator m_anim_Chest4;

    [Header("Lists&Configs")]
    [SerializeField] internal ShopConfig shopConfig;
    [SerializeField] internal ChestsConfig chestsConfig;

    [Header("Zenject")]
    private SaveManager m_saveManger;
    private ModelData m_model;
    private CharactersBalanceCalculations m_character_balance;
    private InventoryController m_inventory_controller;
    private IAPManager m_iap_manager;
    private GameMechanicController m_game_mechanic;
    private AdsManager m_ads_manager;
    private DailyQuestsTracker m_daily_quests_tracker;
    [Header("Variables")]
    bool m_timer_is_over;
    bool m_is_enough;
    TimeSpan m_currentTime;
    DateTime m_startTime;
    TimeSpan m_oneDay = new TimeSpan(24, 0, 0);
    public event Action on_open_free_placement;
    public event Action on_close_free_placement;
    
    [Inject]
    private void Initialize(SaveManager saveManager, ModelData modelData, CharactersBalanceCalculations charactersBalance,
        InventoryController inventory, GameMechanicController mech_controller, AdsManager ads_manager, DailyQuestsTracker daily_quests_tracker)
    {
        m_inventory_controller = inventory;
        m_saveManger = saveManager;
        m_model = modelData;
        m_character_balance = charactersBalance;
        m_game_mechanic = mech_controller;
        m_ads_manager = ads_manager;
        m_daily_quests_tracker = daily_quests_tracker;
    }

    internal void InitializeShopModule(Camera m_my_camera_canvases, IAPManager iap_manager)
    {
        NewBiePackSector();
        m_iap_manager = iap_manager;
        m_list_canvases_shop.ForEach(x => x.worldCamera = m_my_camera_canvases);
        m_checkWalletAction -= CheckWallet;
        m_checkWalletAction += CheckWallet;
        SetSpriteCost(GlobalEnum.RankType.common, ShopShelf.commonsChest);
        SetSpriteCost(GlobalEnum.RankType.great, ShopShelf.greatChest);
        SetSpriteCost(GlobalEnum.RankType.rare, ShopShelf.rareChest);
        SetSpriteCost(GlobalEnum.RankType.epic, ShopShelf.epicChest);

        m_text_health.gameObject.SetActive(false);
        m_text_atack.gameObject.SetActive(false);

        ChestPopUp.SetActive(false);
        float heigh1 = item.rect.height;
        float heigh2 = item2.rect.height;
        float heigh3 = item3.rect.height;
        float heigh4 = item4.rect.height;
        float heigh5 = item5.rect.height;

        float itemSpace = 50;

        float CanvasHeight = m_canvas.rect.height;
        float canvas_heigh = m_canvas.GetComponent<CanvasScaler>().referenceResolution.y;
        float Heigh = heigh1 + heigh2 + heigh3 + heigh4 + heigh5 + itemSpace;
        float Container = Heigh;// - CanvasHeight;
        Container = -Mathf.Abs(Container);
        //Debug.Log(Container.ToString() + "Container");
        // m_contentPanel.offsetMin = new Vector2(m_contentPanel.offsetMin.x, Container);
        //m_contentPanel.offsetMin = new Vector2(m_contentPanel.offsetMin.x, -5765);
        m_newbiePackButton.onClick.AddListener(m_checkWalletAction);
        m_hackPackButton.onClick.AddListener(m_checkWalletAction);
        m_BackPopUpButton.onClick.AddListener(m_checkWalletAction);
        SetPrices();

        SetOpenAgainButtonYellow();
        SoftCurTexts();

        InitTimerBool();
        CheckIsEnough();
        StartCoroutine(TimerHours());
       // InitAnim();
       
       NotificationManager.Instance.ControllerShop = this;
    }

    private void InitTimerBool()
    {
        if (m_model.DataGame.m_counter_goted_coins_AD == 0)
        {
            m_is_enough = true;
        }
        else
        {
            m_is_enough = false;
        }
    }
  private void InitAnim()
    {
      //  if (Input.GetKey(KeyCode.A))
      //  {

    //        m_anim_Chest1.SetBool("isMoving", false);
      //  }
      //  else
      //  {
      //      m_anim_Chest1.SetBool("isMoving", false);
      //  }

    }
    private void Start()
    {
        m_anim_Chest1.SetBool("isMoving", true);
     //   Debug.Log("DEBUG");
    }
    

    private void SetOpenAgainButtonYellow()
    {
     //  spr_state = m_openAgainButton.spriteState;
     //  spr_state.pressedSprite = m_SpriteOpenAgainYellow;
     //  m_openAgainButton.spriteState = spr_state;

        m_openAgainImage.sprite = m_SpriteOpenAgainYellow;
    }

    private void SetOpenAgainButtonGrey()
    {
     //  spr_state = m_openAgainButton.spriteState;
     //  spr_state.pressedSprite = m_SpriteOpenAgainGrey;
     //  m_openAgainButton.spriteState = spr_state;

        m_openAgainImage.sprite = m_SpriteOpenAgainGrey;
    }
        private void SetPrices()
    {
        string[] prices = m_iap_manager.GetShopPrices();
        m_text_price_gems_1.text = prices[0];
        m_text_price_gems_2.text = prices[1];
        m_text_price_gems_3.text = prices[2];

        m_text_price_gems_4.text = prices[3];
        m_text_price_gems_5.text = prices[4];
        m_text_price_gems_6.text = prices[5];
     
        m_text_price_newbie_pack.text = prices[6];
        
        m_text_price_hack_pack.text = prices[7];
        OldCost(m_text_price_newbie_pack.text.ToString());

        m_text_fake_price_newbie_pack.text = OldCost(m_text_price_newbie_pack.text.ToString());
        m_text_fake_price_hack_pack.text = OldCost(m_text_price_hack_pack.text.ToString());
       
       // m_text_price_newbie_pack.text = OldCost(m_text_price_newbie_pack.text.ToString());
        //m_text_price_hack_pack.text = OldCost(m_text_price_hack_pack.text.ToString());

    }

    public string OldCost(string costOld)//string costOld
    {
        //string[] StoreCost = { "$10.15", "10.15 US$", "100, 15 €", "¥ 100, 15" };
        var mass = costOld.ToCharArray();

        double distinctionBoostPack = 1.81;
        double distinctionStarterPack = 1.29;
        double distinctionHackPack = 1.11;
        double PreCost;
        double FinalCost;
        string currencyType;
        string result = "";
        List<string> cost = new List<string>();
        List<string> another = new List<string>();
        int check = 0;
        bool comma = false;

        for (int i = 0; i < mass.Length; i++)
        {
            switch (mass[i])
            {
                case '0': if (check == 0) { check = 1; } cost.Add(mass[i].ToString()); break;
                case '1': if (check == 0) { check = 1; } cost.Add(mass[i].ToString()); break;
                case '2': if (check == 0) { check = 1; } cost.Add(mass[i].ToString()); break;
                case '3': if (check == 0) { check = 1; } cost.Add(mass[i].ToString()); break;
                case '4': if (check == 0) { check = 1; } cost.Add(mass[i].ToString()); break;
                case '5': if (check == 0) { check = 1; } cost.Add(mass[i].ToString()); break;
                case '6': if (check == 0) { check = 1; } cost.Add(mass[i].ToString()); break;
                case '7': if (check == 0) { check = 1; } cost.Add(mass[i].ToString()); break;
                case '8': if (check == 0) { check = 1; } cost.Add(mass[i].ToString()); break;
                case '9': if (check == 0) { check = 1; } cost.Add(mass[i].ToString()); break;
                case '.': if (check == 0) { check = 1; } cost.Add(mass[i].ToString()); break;
                case ',': if (check == 0) { check = 1; } comma = true; cost.Add("."); break;
                default:
                    if (check == 0) { check = 2; }
                    another.Add(mass[i].ToString());
                    break;
            }
        }
        currencyType = String.Join("", another.ToArray());


        string new_value = String.Join("", cost.ToArray());
#if UNITY_EDITOR_WIN
        new_value = new_value.Replace('.',',');
#endif
        if(double.TryParse(new_value, out PreCost))
        {
        }
        else
        {
            new_value = new_value.Replace('.', ',');
            if (double.TryParse(new_value, out PreCost))
            {
            }
            else
            {
                Debug.LogError($" CANT PARSE STRING {new_value} TO DOUBLE");
                PreCost = 1;
            }
        }
     
        FinalCost = PreCost * distinctionBoostPack;
        FinalCost = Math.Round(FinalCost, 2);

        switch (check)
        {
            case 1: result = FinalCost.ToString() + currencyType; break;
            case 2: result = currencyType + FinalCost.ToString(); break;
            case 0: result = "WHF ?"; break;
        }
        if (comma == true) result = result.Replace('.', ',');

        return result;
    }

    void Update()
    {
        //InitAnim();
    }

    public TimeSpan TimeUntilFreeChest()
    {
        var _timePassed = DateTime.UtcNow - m_model.DataGame.last_time_getting_common_chest;
        if (_timePassed > m_oneDay)
        {
            return TimeSpan.Zero;
        }
        return m_oneDay - _timePassed;
    }

    private IEnumerator TimerHours()
    {
        while(true)
        {
            m_startTime = m_model.DataGame.last_time_getting_common_chest;
            m_currentTime = DateTime.UtcNow - m_startTime;
            TimeSpan timeplus = DateTime.UtcNow - m_model.DataGame.last_time_getting_common_chest;
            TimeSpan span = m_oneDay - timeplus;
            m_text_timer.SetParameterValue("VALUE1", span.Hours.ToString());
            m_text_timer.SetParameterValue("VALUE2", span.Minutes.ToString());
            if (m_currentTime >= m_oneDay)
            {
                m_timer_is_over = true;
            }
            if (m_timer_is_over == true)
            {
                m_text_timer.gameObject.SetActive(false);
                m_ImageCostChestCommon.sprite = m_sprite_timerPlay;
                m_TextCostChestCommon.text = ("FREE");
                m_advertisingButton.GetComponent<Image>().sprite = m_sprite_greenInappButton;
                // m_TextCostChestCommon.gameObject.GetComponent<Localize>().SetTerm("lucky_chest_button_get");
                m_image_ButtonCommonChest.sprite = m_sprite_greenInappButton;
                notification_free_chest.enabled = true;
                on_open_free_placement?.Invoke();
            }
            else
            {
                m_text_timer.gameObject.SetActive(true);
                m_image_ButtonCommonChest.sprite = m_sprite_yellowInappButton;
                notification_free_chest.enabled = false;
                CheckNotificationGoShop();
                // m_advertisingButton.GetComponent<Image>().sprite = m_sprite_yellowInappButton;
            }
            SoftCoinsAdvantageProcessingAD();
            yield return new WaitForSeconds(5);
        }
      
    }
    private void SoftCurTexts()
    {
        ModelCurrencyBalance model_currency = m_character_balance.GetModelCurrencyBalance();
        int m_bit_coins = model_currency.m_inapp_24h_count;
        m_text_price_softcur_1.text = model_currency.m_inapp_5h_count.ToString();
        m_text_price_softcur_2.text = model_currency.m_inapp_24h_count.ToString();
        m_text_price_softcur_3.text = model_currency.m_inapp_72h_count.ToString();
    }

    public void NewBiePackSector()
    {
        SnapTo(item);
    }
    public void HackPackSector()
    {
        SnapTo(item2);
    }
    public void ChestsSector()
    {
        SnapTo(item3);
    }
    public void HardCurrencySector()
    {
        SnapTo(item4);
    }
    public void BitCoinsSector()
    {
        SnapTo(item5);
    }

    private void CheckWallet()
    {
        if (m_model.GetChestKey(GlobalEnum.RankType.common) == null || m_model.GetChestKey(GlobalEnum.RankType.common) != null && m_model.GetChestKey(GlobalEnum.RankType.common).m_count == 0)
        {
            ConfigCostsShop shopPrice = shopConfig.m_list_shop_costs_config.FirstOrDefault(x => x.m_shelf_name == ShopShelf.commonsChest);
            m_ImageCostChestCommon.sprite = m_Crystal;
            m_TextCostChestCommon.text = ($"x{shopPrice.m_hardCurrency_value.ToString()}");
        }
        else
        {
            m_ImageCostChestCommon.sprite = m_keyCommon;
            m_TextCostChestCommon.text = ($"x{1}/{m_model.GetChestKey(GlobalEnum.RankType.common).m_count}");
        }
        if (m_model.GetChestKey(GlobalEnum.RankType.great) == null || m_model.GetChestKey(GlobalEnum.RankType.great) != null && m_model.GetChestKey(GlobalEnum.RankType.great).m_count == 0)
        {
            ConfigCostsShop shopPrice = shopConfig.m_list_shop_costs_config.FirstOrDefault(x => x.m_shelf_name == ShopShelf.greatChest);
            m_ImageCostChestGreat.sprite = m_Crystal;
            m_TextCostChestGreat.text = ($"x{shopPrice.m_hardCurrency_value.ToString()}");
        }
        else
        {
            m_ImageCostChestGreat.sprite = m_keyGreat;
            m_TextCostChestGreat.text = ($"x{1}/{m_model.GetChestKey(GlobalEnum.RankType.great).m_count}");
        }
        if (m_model.GetChestKey(GlobalEnum.RankType.rare) == null || m_model.GetChestKey(GlobalEnum.RankType.rare) != null && m_model.GetChestKey(GlobalEnum.RankType.rare).m_count == 0)
        {
            ConfigCostsShop shopPrice = shopConfig.m_list_shop_costs_config.FirstOrDefault(x => x.m_shelf_name == ShopShelf.rareChest);
            m_ImageCostChestRare.sprite = m_Crystal;
            m_TextCostChestRare.text = ($"x{shopPrice.m_hardCurrency_value.ToString()}");
        }
        else
        {
            m_ImageCostChestRare.sprite = m_keyRare;
            m_TextCostChestRare.text = ($"x{1}/{m_model.GetChestKey(GlobalEnum.RankType.rare).m_count}");
        }
        if (m_model.GetChestKey(GlobalEnum.RankType.epic) == null || m_model.GetChestKey(GlobalEnum.RankType.epic) != null && m_model.GetChestKey(GlobalEnum.RankType.epic).m_count == 0)
        {
            ConfigCostsShop shopPrice = shopConfig.m_list_shop_costs_config.FirstOrDefault(x => x.m_shelf_name == ShopShelf.epicChest);
            m_ImageCostChestEpic.sprite = m_Crystal;
            m_TextCostChestEpic.text = ($"x{shopPrice.m_hardCurrency_value.ToString()}");
        }
        else
        {
            m_ImageCostChestEpic.sprite = m_keyEpic;
            m_TextCostChestEpic.text = ($"x{1}/{m_model.GetChestKey(GlobalEnum.RankType.epic).m_count}");
        }
    }

    internal void SetSpriteCost(GlobalEnum.RankType rank, ShopShelf shopShelf)
    {
        ConfigCostsShop shopPrice = shopConfig.m_list_shop_costs_config.FirstOrDefault(x => x.m_shelf_name == shopShelf);

        if (m_model.GetChestKey(rank) != null && m_model.GetChestKey(rank).m_count > 0)
        {
            if (rank == GlobalEnum.RankType.common)
            {
                m_ImageCostChestCommon.sprite = m_keyCommon;
                m_TextCostChestCommon.text = ($"x{1}");
            }
            if (rank == GlobalEnum.RankType.great)
            {
                m_ImageCostChestGreat.sprite = m_keyGreat;
                m_TextCostChestGreat.text = ($"x{1}");
            }
            if (rank == GlobalEnum.RankType.rare)
            {
                m_ImageCostChestRare.sprite = m_keyRare;
                m_TextCostChestRare.text = ($"x{1}");
            }
            if (rank == GlobalEnum.RankType.epic)
            {
                m_ImageCostChestEpic.sprite = m_keyEpic;
                m_TextCostChestEpic.text = ($"x{1}");
            }
        }
        else
        {
            if (rank == GlobalEnum.RankType.common)
            {
                m_ImageCostChestCommon.sprite = m_Crystal;
                m_TextCostChestCommon.text = ($"x{shopPrice.m_hardCurrency_value.ToString()}");
            }
            else if (rank == GlobalEnum.RankType.great)
            {
                m_ImageCostChestGreat.sprite = m_Crystal;
                m_TextCostChestGreat.text = ($"x{shopPrice.m_hardCurrency_value.ToString()}");
            }
            else if (rank == GlobalEnum.RankType.rare)
            {
                m_ImageCostChestRare.sprite = m_Crystal;
                m_TextCostChestRare.text = ($"x{shopPrice.m_hardCurrency_value.ToString()}");
            }
            else if (rank == GlobalEnum.RankType.epic)
            {
                m_ImageCostChestEpic.sprite = m_Crystal;
                m_TextCostChestEpic.text = ($"x{shopPrice.m_hardCurrency_value.ToString()}");
            }
        }
    }

    public void CloseChestPopUp()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        SetOpenAgainButtonYellow();

        //m_openAgainButton.image.sprite = m_ButtonYellowON;
        m_openAgainImage.sprite = m_ButtonYellowON;
        ChestPopUp.SetActive(false);
        m_text_health.gameObject.SetActive(false);
        m_text_atack.gameObject.SetActive(false);

        m_text_health_or_atack.gameObject.SetActive(false);
        m_text_health_or_atack_number.gameObject.SetActive(false);

        m_openAgainButton.onClick.RemoveAllListeners();
        CheckWallet();
        TurmOffPopUpFX();

        SetOffChestAnims();
    }
    public void SetOffChestAnims()
    {
        m_anim_Chest1.SetBool("isMoving", false);
        m_anim_Chest2.SetBool("isMoving", false);
        m_anim_Chest3.SetBool("isMoving", false);
        m_anim_Chest4.SetBool("isMoving", false);
    }
    public void SnapTo(RectTransform target)
    {
        Canvas.ForceUpdateCanvases();
        m_contentPanel.anchoredPosition =
    (Vector2)scrollRect.transform.InverseTransformPoint(m_contentPanel.position)
    - (Vector2)scrollRect.transform.InverseTransformPoint(m_contentPanel.position.x, Mathf.Lerp(m_contentPanel.position.y, target.position.y, 0.9f), m_contentPanel.position.z);
    }

    public void RareChest()
    {
        ReceivePurchase(ShopShelf.rareChest);
    }
    public void HackPack()
    {
        ReceivePack(ShopShelf.hackPack);
    }

    public void NewBieOpenWithRealMoney()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_iap_manager.BuyNewbiePack();
    }

    public void HackOpenWithRealMoney()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_iap_manager.BuyHackPack();
    }

    public void NewblePack()
    {
        ReceivePack(ShopShelf.newbiePack);
    }
    public void Gems1WithRealMoney()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_iap_manager.BuyCurrencyPack1();
    }
    public void Gems2WithRealMoney()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_iap_manager.BuyCurrencyPack2();
    }
    public void Gems3WithRealMoney()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_iap_manager.BuyCurrencyPack3();
    }
    public void Gems4WithRealMoney()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_iap_manager.BuyCurrencyPack4();
    }
    public void Gems5WithRealMoney()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_iap_manager.BuyCurrencyPack5();
    }
    public void Gems6WithRealMoney()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_iap_manager.BuyCurrencyPack6();
    }
    public void HardCoins1()
    {
        ReceivePack(ShopShelf.hardCurrency1);
    }
    public void HardCoins2()
    {
        ReceivePack(ShopShelf.hardCurrency2);
    }
    public void HardCoins3()
    {
        ReceivePack(ShopShelf.hardCurrency3);
    }

    public void HardCoins4()
    {
        ReceivePack(ShopShelf.hardCurrency4);
    }
    public void HardCoins5()
    {
        ReceivePack(ShopShelf.hardCurrency5);
    }
    public void HardCoins6()
    {
        ReceivePack(ShopShelf.hardCurrency6);
    }

    public void SoftCoins1()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        m_ads_manager.ShowAdWithRewardCallback(RewardCoinsPack1, "reward_video");
    }

   public void SoftCoinsAdvantageProcessingAD()
   {
        if (m_is_enough == true)
        {
            m_advertisingButton.GetComponent<Image>().sprite = m_sprite_yellowButtonOff;
            m_advertisingButton.interactable = false;
            m_objNotification.SetActive(false);
            CheckNotificationGoShop();
        }
        else
        {
            m_advertisingButton.GetComponent<Image>().sprite = m_sprite_yellowButtonOn;
            m_advertisingButton.interactable = true;
            m_objNotification.SetActive(true);
            on_open_free_placement?.Invoke();
            m_TextNotificationCount.text = m_model.DataGame.m_counter_goted_coins_AD.ToString();
        }
        TimeSpan dif = DateTime.Now.Subtract(m_model.DataGame.last_time_resolute_counter_coins_AD);
        if (dif.Days >= 1)
        {
            m_is_enough = false;
        }
    }

    void CheckNotificationGoShop()
    {
        if (!m_objNotification.activeSelf && !m_text_timer.gameObject.activeSelf)
            on_close_free_placement?.Invoke();
    }

    public void CheckIsEnough()
    {
        TimeSpan dif = DateTime.Now.Subtract(m_model.DataGame.last_time_resolute_counter_coins_AD);
        if (dif.Days >= 1)
        {
            m_model.DataGame.m_counter_goted_coins_AD = 3;
            m_is_enough = false;
        }
        if (m_is_enough == false)
        {
            m_model.DataGame.m_counter_goted_coins_AD = 3;
        }
    }

    public void SoftCoins2()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        ConfigCostsShop shopPrice = shopConfig.m_list_shop_costs_config.FirstOrDefault(x => x.m_shelf_name == ShopShelf.softCurrency2);
        int hard = m_model.GetItem<HardCurrency>().Value;

        if (shopPrice != null && hard >= shopPrice.m_hardCurrency_value)
        {
            m_model.GetItem<HardCurrency>().Value -= shopPrice.m_hardCurrency_value;
            ModelCurrencyBalance model_currency = m_character_balance.GetModelCurrencyBalance();
            int m_bit_coins = model_currency.m_inapp_24h_count;
            m_model.GetItem<BitCoinCurrency>().Value += m_bit_coins;
            m_saveManger.SaveData();

            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["purchase_type"] = "soft_currency_medium";
            AnalyticManager.Instance.CustomEvent("spend_gems", parametres, AnalyticsType.All);
            GameAnalyticsSDK.GameAnalytics.NewResourceEvent(GameAnalyticsSDK.GAResourceFlowType.Source, "soft_currency", (float)m_bit_coins, "soft_currency", "soft_currency_medium");
        }
        else
        {
            StartCoroutine(NoMoneyCoroutine());
        }
    }
    public void SoftCoins3()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        ConfigCostsShop shopPrice = shopConfig.m_list_shop_costs_config.FirstOrDefault(x => x.m_shelf_name == ShopShelf.softCurrency3);
        int hard = m_model.GetItem<HardCurrency>().Value;

        if (shopPrice != null && hard >= shopPrice.m_hardCurrency_value)
        {
            m_model.GetItem<HardCurrency>().Value -= shopPrice.m_hardCurrency_value;
            ModelCurrencyBalance model_currency = m_character_balance.GetModelCurrencyBalance();
            int m_bit_coins = model_currency.m_inapp_72h_count;
            m_model.GetItem<BitCoinCurrency>().Value += m_bit_coins;
            m_saveManger.SaveData();

            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["purchase_type"] = "soft_currency_large";
            AnalyticManager.Instance.CustomEvent("spend_gems", parametres, AnalyticsType.All);
            GameAnalyticsSDK.GameAnalytics.NewResourceEvent(GameAnalyticsSDK.GAResourceFlowType.Source, "soft_currency", (float)m_bit_coins, "soft_currency", "soft_currency_large");
        }
        else
        {
            StartCoroutine(NoMoneyCoroutine());
        }
    }

    private void RewardCoinsPack1(AdsManager.AdShowResult showResult)
    {
        switch (showResult)
        {
            case AdsManager.AdShowResult.Failed:
                Dictionary<string, object> parametres = new Dictionary<string, object>();
                parametres["placement"] = "soft_currency";
                parametres["status"] = "failed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "soft_currency");
                break;
            case AdsManager.AdShowResult.Skipped:
                Dictionary<string, object> parametres_1 = new Dictionary<string, object>();
                parametres_1["placement"] = "soft_currency";
                parametres_1["status"] = "canceled";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_1, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "soft_currency");
                break;
            case AdsManager.AdShowResult.Finished:
                //  _analyticsManager.SendUfoRewardClaimed(_currentRewardType.ToString(), "ads");
                m_model.DataGame.m_counter_goted_coins_AD -= 1;
               // BuyByHardCoin(ShopShelf.softCurrency1);
                m_saveManger.SaveData();
                if (m_model.DataGame.m_counter_goted_coins_AD == 0)
                {
                    m_is_enough = true;
                    m_model.DataGame.last_time_resolute_counter_coins_AD = DateTime.UtcNow;
                    m_saveManger.SaveData();
                }

                ModelCurrencyBalance model_currency = m_character_balance.GetModelCurrencyBalance();
                int m_bit_coins = model_currency.m_inapp_5h_count;
                m_model.GetItem<BitCoinCurrency>().Value += m_bit_coins;

                //ReceivePack(ShopShelf.softCurrency1);
                Dictionary<string, object> parametres_2 = new Dictionary<string, object>();
                parametres_2["placement"] = "soft_currency";
                parametres_2["status"] = "viewed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_2, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.RewardReceived, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "soft_currency");

                break;
        }
    }
        private void RewardChestPackCommon(AdsManager.AdShowResult showResult)
    {
        switch (showResult)
        {
            case AdsManager.AdShowResult.Failed:
                Dictionary<string, object> parametres = new Dictionary<string, object>();
                parametres["placement"] = "common_chest";
                parametres["status"] = "failed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "common_chest");
                break;
            case AdsManager.AdShowResult.Skipped:
                Dictionary<string, object> parametres_1 = new Dictionary<string, object>();
                parametres_1["placement"] = "common_chest";
                parametres_1["status"] = "canceled";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_1, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.FailedShow, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "common_chest");
                break;
            case AdsManager.AdShowResult.Finished:
                Dictionary<string, object> parametres_2 = new Dictionary<string, object>();
                parametres_2["placement"] = "common_chest";
                parametres_2["status"] = "viewed";
                AnalyticManager.Instance.CustomEvent("RVA", parametres_2, AnalyticsType.All);
                GameAnalyticsSDK.GameAnalytics.NewAdEvent(GameAnalyticsSDK.GAAdAction.RewardReceived, GameAnalyticsSDK.GAAdType.RewardedVideo, "MoPub", "common_chest");
                m_timer_is_over = false;
                m_saveManger.SaveData();
                ChestPack(ShopShelf.commonsChest);
                break;
        }
    }

    private void BuyByHardCoin(ShopShelf shopShelf)
    {
        ConfigCostsShop shopPrice = shopConfig.m_list_shop_costs_config.FirstOrDefault(x => x.m_shelf_name == shopShelf);
        int hard = m_model.GetItem<HardCurrency>().Value;

        if (shopPrice != null && hard >= shopPrice.m_hardCurrency_value)
        {
            m_model.GetItem<HardCurrency>().Value -= shopPrice.m_hardCurrency_value;
            ReceivePack(shopShelf);
            m_saveManger.SaveData();
        }
        else
        {
            StartCoroutine(NoMoneyCoroutine());
        }
    }

    public void ReceivePack(ShopShelf shopShelf)
    {
        ConfigShop shopPurchase = shopConfig.m_list_shop_config.FirstOrDefault(x => x.m_shelf_name == shopShelf);

        m_model.AddChestKey(GlobalEnum.RankType.common, shopPurchase.m_key_common);
        m_model.AddChestKey(GlobalEnum.RankType.great, shopPurchase.m_key_great);
        m_model.AddChestKey(GlobalEnum.RankType.rare, shopPurchase.m_key_rare);
        m_model.AddChestKey(GlobalEnum.RankType.epic, shopPurchase.m_key_epic);
        m_model.GetItem<HardCurrency>().Value += shopPurchase.m_hard_currency_cost;
        m_model.GetItem<BitCoinCurrency>().Value += shopPurchase.m_bitCoin_cost;

        m_saveManger.SaveData();
    }
    public void ReceivePurchase(ShopShelf shopShelf)
    {
        ConfigShop shopPurchase = shopConfig.m_list_shop_config.FirstOrDefault(x => x.m_shelf_name == shopShelf);
        ConfigCostsShop shopSale = shopConfig.m_list_shop_costs_config.FirstOrDefault(x => x.m_shelf_name == shopShelf);

        int hard = m_model.GetItem<HardCurrency>().Value;

        if (shopSale != null)
        {
            if (hard >= shopSale.m_hardCurrency_value)
            {
                m_model.GetItem<HardCurrency>().Value -= shopSale.m_hardCurrency_value;
                CheckCosts(shopShelf);
            }
        }
        if (m_model.GetChestKey(GlobalEnum.RankType.rare) != null && m_model.GetChestKey(GlobalEnum.RankType.rare).m_count > 0)
        {
            m_model.RemoveChestKey(GlobalEnum.RankType.rare, 1);
        }
        m_saveManger.SaveData();
    }
    public void CheckCosts(ShopShelf shopShelf)
    {
        ConfigShop shopPurchase = shopConfig.m_list_shop_config.FirstOrDefault(x => x.m_shelf_name == shopShelf);
        ConfigCostsShop shopSale = shopConfig.m_list_shop_costs_config.FirstOrDefault(x => x.m_shelf_name == shopShelf);

        if (shopPurchase.m_bitCoin_cost != 0)
        {
            m_model.GetItem<BitCoinCurrency>().Value += shopPurchase.m_bitCoin_cost;
        }
        if (shopPurchase.m_hard_currency_cost != 0)
        {
            m_model.GetItem<HardCurrency>().Value += shopPurchase.m_hard_currency_cost;
        }
        if (shopPurchase.m_key_common != 0)
        {
            // m_model.GetItem<ChestKey>().Value += shopPurchase.m_hard_currency_cost;
        }
        if (shopPurchase.m_hard_currency_cost != 0)
        {
            m_model.GetItem<HardCurrency>().Value += shopPurchase.m_hard_currency_cost;
        }
    }
    private void GetItem(ItemSlotAmmunition itemSlot)
    {
        ChestKey chestKey = m_model.GetChestKey(GlobalEnum.RankType.common);
        m_rank_item.text = itemSlot.m_rank.ToString();

        if (itemSlot.m_item_type_ammunition == GlobalEnum.ItemType.weapon)
        {
            ModelWeapon modelWeaponCurrent = m_character_balance.GetModelWeapon(itemSlot);
            m_textDescriptionItem.SetTerm(m_character_balance.GetModelWeapon(itemSlot).term_description_weapon);
            m_text_atack.gameObject.SetActive(true);
            m_text_atack_number.gameObject.SetActive(true);
            m_text_atack_number.text = ($"+{modelWeaponCurrent.damage_weapon.ToString()}");

            m_name_item.SetTerm(m_character_balance.GetModelWeapon(itemSlot).term_name_weapon);

            m_text_health_or_atack.gameObject.SetActive(true);
            m_text_health_or_atack.SetTerm("character_text_attack");
            m_text_health_or_atack_number.text = ($"+{modelWeaponCurrent.damage_weapon.ToString()}");

            m_name_item.SetTerm(m_character_balance.GetModelWeapon(itemSlot).term_name_weapon);
        }
        else
        {
            ModelArmor modelArmorCurrent = m_character_balance.GetModelArmor(itemSlot);
            m_textDescriptionItem.SetTerm(m_character_balance.GetModelArmor(itemSlot).term_description_armor);

            m_name_item.SetTerm(m_character_balance.GetModelArmor(itemSlot).term_name_armor);

            m_text_health_or_atack.gameObject.SetActive(true);
            m_text_health_or_atack.SetTerm("character_text_health");
            m_text_health_or_atack_number.text = ($"+{modelArmorCurrent.hp_armor.ToString()}");
            m_name_item.SetTerm(m_character_balance.GetModelArmor(itemSlot).term_name_armor);
        }
    }

    public void ChestPackCommon()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        ConfigCostsShop shopPurchase = shopConfig.m_list_shop_costs_config.FirstOrDefault(x => x.m_shelf_name == ShopShelf.commonsChest);
        ChestKey common_key = m_model.GetChestKey(GlobalEnum.RankType.common);
        if (m_timer_is_over == true && common_key == null)
        {
            m_ads_manager.ShowAdWithRewardCallback(RewardChestPackCommon, "reward_video");

                if (m_model.GetChestKey(GlobalEnum.RankType.common) != null && m_model.GetChestKey(GlobalEnum.RankType.common).m_count != 0)
                {
                    m_ImageOpenAgain.sprite = m_keyCommon;
                    m_TMP_openAgain.text = ($"x{1}");
                    m_openAgainButton.onClick.RemoveAllListeners();
                    m_openAgainButton.onClick.AddListener(() =>
                    {
                        CloseChestPopUp();
                        ChestPackCommon();
                    });
            }
                else if (m_model.GetChestKey(GlobalEnum.RankType.common) == null || m_model.GetChestKey(GlobalEnum.RankType.common) != null && m_model.GetChestKey(GlobalEnum.RankType.common).m_count == 0)
                {
                    m_ImageOpenAgain.sprite = m_Crystal;
                    m_TMP_openAgain.text = ($"x{shopPurchase.m_hardCurrency_value.ToString()}");

                    if (m_model.GetItem<HardCurrency>().Value >= shopPurchase.m_hardCurrency_value)
                    {
                        m_openAgainButton.onClick.RemoveAllListeners();
                        m_openAgainButton.onClick.AddListener(() =>
                        {
                            CloseChestPopUp();
                            ChestPackCommon();
                        });
                    }
                    else
                    {
                        TurnOffOpenAgain();
                    }
                }
        }

        else if (m_model.GetChestKey(GlobalEnum.RankType.common) != null && m_model.GetChestKey(GlobalEnum.RankType.common).m_count != 0)
        {
            m_model.RemoveChestKey(GlobalEnum.RankType.common, shopPurchase.m_key_common_value);
            ChestPack(ShopShelf.commonsChest);

            if (m_model.GetChestKey(GlobalEnum.RankType.common) != null && m_model.GetChestKey(GlobalEnum.RankType.common).m_count != 0)
            {
                m_ImageOpenAgain.sprite = m_keyCommon;
                m_TMP_openAgain.text = ($"x{1}");
                m_openAgainButton.onClick.RemoveAllListeners();
                m_openAgainButton.onClick.AddListener(() =>
                {
                    CloseChestPopUp();
                    ChestPackCommon();
                });
            }
            else if (m_model.GetChestKey(GlobalEnum.RankType.common) == null || m_model.GetChestKey(GlobalEnum.RankType.common) != null && m_model.GetChestKey(GlobalEnum.RankType.common).m_count == 0)
            {
                m_ImageOpenAgain.sprite = m_Crystal;
                m_TMP_openAgain.text = ($"x{shopPurchase.m_hardCurrency_value.ToString()}");

                if (m_model.GetItem<HardCurrency>().Value >= shopPurchase.m_hardCurrency_value)
                {
                    m_openAgainButton.onClick.RemoveAllListeners();
                    m_openAgainButton.onClick.AddListener(() =>
                {
                    CloseChestPopUp();
                    ChestPackCommon();
                });
                }
                else
                {
                    TurnOffOpenAgain();
                }
            }
        }
        else if (m_model.GetItem<HardCurrency>().Value >= shopPurchase.m_hardCurrency_value)
        {
            m_ImageOpenAgain.sprite = m_Crystal;
            m_TMP_openAgain.text = ($"x{shopPurchase.m_hardCurrency_value.ToString()}");

            m_model.GetItem<HardCurrency>().Value -= shopPurchase.m_hardCurrency_value;
            ChestPack(ShopShelf.commonsChest);

            if (m_model.GetItem<HardCurrency>().Value >= shopPurchase.m_hardCurrency_value)
            {
                m_openAgainButton.onClick.RemoveAllListeners();
                m_openAgainButton.onClick.AddListener(() =>
            {
                {
                    CloseChestPopUp();
                    ChestPackCommon();
                }
            });
            }
            else
            {
                TurnOffOpenAgain();
            }
        }
        else
        {
            StartCoroutine(NoMoneyCoroutine());
        }
        m_model.DataGame.last_time_getting_common_chest = DateTime.UtcNow;
        m_saveManger.SaveData();
    }



    public void ChestPackGreat()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        ConfigCostsShop shopPurchase = shopConfig.m_list_shop_costs_config.FirstOrDefault(x => x.m_shelf_name == ShopShelf.greatChest);

        if (m_model.GetChestKey(GlobalEnum.RankType.great) != null && m_model.GetChestKey(GlobalEnum.RankType.great).m_count != 0)
        {
            m_model.RemoveChestKey(GlobalEnum.RankType.great, shopPurchase.m_key_great_value);
            ChestPack(ShopShelf.greatChest);

            if (m_model.GetChestKey(GlobalEnum.RankType.great) != null && m_model.GetChestKey(GlobalEnum.RankType.great).m_count != 0)
            {
                m_ImageOpenAgain.sprite = m_keyGreat;
                m_TMP_openAgain.text = ($"x{1}");
                m_openAgainButton.onClick.RemoveAllListeners();
                m_openAgainButton.onClick.AddListener(() =>
                {
                 //   m_model.RemoveChestKey(GlobalEnum.RankType.great, shopPurchase.m_key_great_value);
                    CloseChestPopUp();
                    ChestPackGreat();
                });
            }
            else if (m_model.GetChestKey(GlobalEnum.RankType.great) == null || m_model.GetChestKey(GlobalEnum.RankType.great) != null && m_model.GetChestKey(GlobalEnum.RankType.great).m_count == 0)
            {
                m_ImageOpenAgain.sprite = m_Crystal;
                m_TMP_openAgain.text = ($"x{shopPurchase.m_hardCurrency_value.ToString()}");

                if (m_model.GetItem<HardCurrency>().Value >= shopPurchase.m_hardCurrency_value)
                {
                    m_openAgainButton.onClick.RemoveAllListeners();
                    m_openAgainButton.onClick.AddListener(() =>
                    {
                        CloseChestPopUp();
                        ChestPackGreat();
                    });
                }
                else
                {
                    TurnOffOpenAgain();
                }
            }
        }
        else if (m_model.GetItem<HardCurrency>().Value >= shopPurchase.m_hardCurrency_value)
        {
            m_ImageOpenAgain.sprite = m_Crystal;
            m_TMP_openAgain.text = ($"x{shopPurchase.m_hardCurrency_value.ToString()}");

            m_model.GetItem<HardCurrency>().Value -= shopPurchase.m_hardCurrency_value;
            ChestPack(ShopShelf.greatChest);

            if (m_model.GetItem<HardCurrency>().Value >= shopPurchase.m_hardCurrency_value)
            {
                m_openAgainButton.onClick.RemoveAllListeners();
                m_openAgainButton.onClick.AddListener(() =>
                {
                    {
                        CloseChestPopUp();
                        ChestPackGreat();
                    }
                });
            }
            else
            {
                TurnOffOpenAgain();
            }
        }
        else
        {
            StartCoroutine(NoMoneyCoroutine());
        }
        m_saveManger.SaveData();
    }

    public void ChestPackRare()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        ConfigCostsShop shopPurchase = shopConfig.m_list_shop_costs_config.FirstOrDefault(x => x.m_shelf_name == ShopShelf.rareChest);

        if (m_model.GetChestKey(GlobalEnum.RankType.rare) != null && m_model.GetChestKey(GlobalEnum.RankType.rare).m_count != 0)
        {
            m_model.RemoveChestKey(GlobalEnum.RankType.rare, shopPurchase.m_key_rare_value);
            ChestPack(ShopShelf.rareChest);

            if (m_model.GetChestKey(GlobalEnum.RankType.rare) != null && m_model.GetChestKey(GlobalEnum.RankType.rare).m_count != 0)
            {
                m_ImageOpenAgain.sprite = m_keyRare;
                m_TMP_openAgain.text = ($"x{1}");
                m_openAgainButton.onClick.RemoveAllListeners();
                m_openAgainButton.onClick.AddListener(() =>
                {
                  //  m_model.RemoveChestKey(GlobalEnum.RankType.rare, shopPurchase.m_key_rare_value);
                    CloseChestPopUp();
                    ChestPackRare();
                });
            }
            else if (m_model.GetChestKey(GlobalEnum.RankType.rare) == null || m_model.GetChestKey(GlobalEnum.RankType.rare) != null && m_model.GetChestKey(GlobalEnum.RankType.rare).m_count == 0)
            {
                m_ImageOpenAgain.sprite = m_Crystal;
                m_TMP_openAgain.text = ($"x{shopPurchase.m_hardCurrency_value.ToString()}");

                if (m_model.GetItem<HardCurrency>().Value >= shopPurchase.m_hardCurrency_value)
                {
                    m_openAgainButton.onClick.RemoveAllListeners();
                    m_openAgainButton.onClick.AddListener(() =>
                    {
                        CloseChestPopUp();
                        ChestPackRare();
                    });
                }
                else
                {
                    TurnOffOpenAgain();
                }
            }
        }
        else if (m_model.GetItem<HardCurrency>().Value >= shopPurchase.m_hardCurrency_value)
        {
            m_ImageOpenAgain.sprite = m_Crystal;
            m_TMP_openAgain.text = ($"x{shopPurchase.m_hardCurrency_value.ToString()}");

            m_model.GetItem<HardCurrency>().Value -= shopPurchase.m_hardCurrency_value;
            ChestPack(ShopShelf.rareChest);

            if (m_model.GetItem<HardCurrency>().Value >= shopPurchase.m_hardCurrency_value)
            {
                m_openAgainButton.onClick.RemoveAllListeners();
                m_openAgainButton.onClick.AddListener(() =>
                {
                    {
                        CloseChestPopUp();
                        ChestPackRare();
                    }
                });
            }
            else
            {
                TurnOffOpenAgain();
            }
        }
        else
        {
            StartCoroutine(NoMoneyCoroutine());
        }
        m_saveManger.SaveData();
    }

    public void ChestPackEpic()
    {
        AudioManager.Instance.PlaySound(GlobalEnum.AudioClips.button_click);
        ConfigCostsShop shopPurchase = shopConfig.m_list_shop_costs_config.FirstOrDefault(x => x.m_shelf_name == ShopShelf.epicChest);

        if (m_model.GetChestKey(GlobalEnum.RankType.epic) != null && m_model.GetChestKey(GlobalEnum.RankType.epic).m_count != 0)
        {
            m_model.RemoveChestKey(GlobalEnum.RankType.epic, shopPurchase.m_key_epic_value);
            ChestPack(ShopShelf.epicChest);

            if (m_model.GetChestKey(GlobalEnum.RankType.epic) != null && m_model.GetChestKey(GlobalEnum.RankType.epic).m_count != 0)
            {
                m_ImageOpenAgain.sprite = m_keyEpic;
                m_TMP_openAgain.text = ($"x{1}");
                m_openAgainButton.onClick.RemoveAllListeners();
                m_openAgainButton.onClick.AddListener(() =>
                {
                 //   m_model.RemoveChestKey(GlobalEnum.RankType.epic, shopPurchase.m_key_epic_value);
                    CloseChestPopUp();
                    ChestPackEpic();
                });
            }
            else if (m_model.GetChestKey(GlobalEnum.RankType.epic) == null || m_model.GetChestKey(GlobalEnum.RankType.epic) != null && m_model.GetChestKey(GlobalEnum.RankType.epic).m_count == 0)
            {
                m_ImageOpenAgain.sprite = m_Crystal;
                m_TMP_openAgain.text = ($"x{shopPurchase.m_hardCurrency_value.ToString()}");

                if (m_model.GetItem<HardCurrency>().Value >= shopPurchase.m_hardCurrency_value)
                {
                    m_openAgainButton.onClick.RemoveAllListeners();
                    m_openAgainButton.onClick.AddListener(() =>
                    {
                        CloseChestPopUp();
                        ChestPackEpic();
                    });
                }
                else
                {
                    TurnOffOpenAgain();
                }
            }
        }
        else if (m_model.GetItem<HardCurrency>().Value >= shopPurchase.m_hardCurrency_value)
        {
            m_ImageOpenAgain.sprite = m_Crystal;
            m_TMP_openAgain.text = ($"x{shopPurchase.m_hardCurrency_value.ToString()}");

            m_model.GetItem<HardCurrency>().Value -= shopPurchase.m_hardCurrency_value;
            ChestPack(ShopShelf.epicChest);

            if (m_model.GetItem<HardCurrency>().Value >= shopPurchase.m_hardCurrency_value)
            {
                m_openAgainButton.onClick.RemoveAllListeners();
                m_openAgainButton.onClick.AddListener(() =>
                {
                    {
                        CloseChestPopUp();
                        ChestPackEpic();
                    }
                });
            }
            else
            {
                TurnOffOpenAgain();
            }
        }
        else
        {
            StartCoroutine(NoMoneyCoroutine());
        }
        m_saveManger.SaveData();
    }

    public void ChestPackCall(ShopShelf shopShelf, GlobalEnum.RankType rankType)
    {
        ConfigCostsShop shopPurchase = shopConfig.m_list_shop_costs_config.FirstOrDefault(x => x.m_shelf_name == shopShelf);

        if (m_model.GetChestKey(rankType) != null && m_model.GetChestKey(rankType).m_count != 0)
        {
            m_model.RemoveChestKey(rankType, shopPurchase.m_key_great_value);
            ChestPack(shopShelf);

            if (m_model.GetChestKey(rankType) != null && m_model.GetChestKey(rankType).m_count != 0)
            {
                m_ImageOpenAgain.sprite = m_keyGreat;
                m_TMP_openAgain.text = ($"x{1}");
                m_openAgainButton.onClick.RemoveAllListeners();
                m_openAgainButton.onClick.AddListener(() =>
                {
                 //   m_model.RemoveChestKey(rankType, shopPurchase.m_key_great_value);
                    CloseChestPopUp();
                    ChestPackGreat();
                });
            }
            else if (m_model.GetChestKey(rankType) == null || m_model.GetChestKey(rankType) != null && m_model.GetChestKey(rankType).m_count == 0)
            {
                m_ImageOpenAgain.sprite = m_Crystal;
                m_TMP_openAgain.text = ($"x{shopPurchase.m_hardCurrency_value.ToString()}");
                if (m_model.GetItem<HardCurrency>().Value >= shopPurchase.m_hardCurrency_value)
                {
                    m_openAgainButton.onClick.RemoveAllListeners();
                    m_openAgainButton.onClick.AddListener(() =>
                    {
                        CloseChestPopUp();
                        ChestPackGreat();
                    });
                }
                else
                {
                    TurnOffOpenAgain();
                }
            }
        }
        else if (m_model.GetItem<HardCurrency>().Value >= shopPurchase.m_hardCurrency_value)
        {
            m_ImageOpenAgain.sprite = m_Crystal;
            m_TMP_openAgain.text = ($"x{shopPurchase.m_hardCurrency_value.ToString()}");
            m_model.GetItem<HardCurrency>().Value -= shopPurchase.m_hardCurrency_value;
            ChestPack(shopShelf);
            if (m_model.GetItem<HardCurrency>().Value >= shopPurchase.m_hardCurrency_value)
            {
                m_openAgainButton.onClick.RemoveAllListeners();
                m_openAgainButton.onClick.AddListener(() =>
                {
                    {
                        CloseChestPopUp();
                        ChestPackGreat();
                    }
                });
            }
            else
            {
                TurnOffOpenAgain();
            }
        }
        else
        {
            StartCoroutine(NoMoneyCoroutine());
        }
        m_saveManger.SaveData();
    }

    public void ChestPack(ShopShelf shopShelf)
    {

        m_daily_quests_tracker.TrackQuestAction(GlobalEnum.DailyQuestType.open_chest, 1);
        // ConfigShop shopPurchase = shopConfig.m_list_shop_config.FirstOrDefault(x => x.m_shelf_name == shopShelf);
        if (shopShelf == ShopShelf.commonsChest)
        {
            CreateRandomItem(GlobalEnum.RankType.common);
            StartPopUpChestAnimation(GlobalEnum.RankType.common);
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["purchase_type"] = "chest_common";
            AnalyticManager.Instance.CustomEvent("spend_gems", parametres, AnalyticsType.All);
            GameAnalyticsSDK.GameAnalytics.NewResourceEvent(GameAnalyticsSDK.GAResourceFlowType.Source, "chest_common", 1, "chest_common", "chest_common");
        }
        else if (shopShelf == ShopShelf.greatChest)
        {
            CreateRandomItem(GlobalEnum.RankType.great);
            StartPopUpChestAnimation(GlobalEnum.RankType.great);
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["purchase_type"] = "chest_great";
            AnalyticManager.Instance.CustomEvent("spend_gems", parametres, AnalyticsType.All);
            m_daily_quests_tracker.TrackQuestAction(GlobalEnum.DailyQuestType.open_great_chest, 1);
            GameAnalyticsSDK.GameAnalytics.NewResourceEvent(GameAnalyticsSDK.GAResourceFlowType.Source, "chest_great", 1, "chest_great", "chest_great");
        }
        else if (shopShelf == ShopShelf.rareChest)
        {
            CreateRandomItem(GlobalEnum.RankType.rare);
            StartPopUpChestAnimation(GlobalEnum.RankType.rare);
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["purchase_type"] = "chest_rare";
            AnalyticManager.Instance.CustomEvent("spend_gems", parametres, AnalyticsType.All);
            GameAnalyticsSDK.GameAnalytics.NewResourceEvent(GameAnalyticsSDK.GAResourceFlowType.Source, "chest_rare", 1, "chest_rare", "chest_rare");
        }
        else if (shopShelf == ShopShelf.epicChest)
        {
            CreateRandomItem(GlobalEnum.RankType.epic);
            StartPopUpChestAnimation(GlobalEnum.RankType.epic);
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["purchase_type"] = "chest_epic";
            AnalyticManager.Instance.CustomEvent("spend_gems", parametres, AnalyticsType.All);
            m_daily_quests_tracker.TrackQuestAction(GlobalEnum.DailyQuestType.open_epic_chest, 1);
            GameAnalyticsSDK.GameAnalytics.NewResourceEvent(GameAnalyticsSDK.GAResourceFlowType.Source, "chest_epic", 1, "chest_epic", "chest_epic");
        }
        m_saveManger.SaveData();
        
    }

    public void CreateRandomItem(GlobalEnum.RankType rankType)
    {
        ChestPopUp.SetActive(true);
        ChestConfig _chestConfig = chestsConfig.m_list_ChestsConfig.FirstOrDefault(x => x.m_chestRankType == rankType);

        ItemSlotAmmunition itemSlot = new ItemSlotAmmunition();
        float dropChance1 = _chestConfig.m_DropChanceCommon;
        float dropChance2 = _chestConfig.m_DropChanceGreat;
        float dropChance3 = _chestConfig.m_DropChanceRare;
        float dropChance4 = _chestConfig.m_DropChanceEpic;
        float[] probs = new float[4] { dropChance1, dropChance2, dropChance3, dropChance4 };
        float total = dropChance1 + dropChance2 + dropChance3 + dropChance4;
        float randomPoint = UnityEngine.Random.value * total;
        for (int i = 0; i < probs.Length; i++)
        {
            if (randomPoint < probs[i])
            {
                if (i == 0)
                {
                    itemSlot.m_rank = GlobalEnum.RankType.common;
                    break;
                }
                else if (i == 1)
                {
                    itemSlot.m_rank = GlobalEnum.RankType.great;
                    break;
                }
                else if (i == 2)
                {
                    itemSlot.m_rank = GlobalEnum.RankType.rare;
                    break;
                }
                else if (i == 3)
                {
                    itemSlot.m_rank = GlobalEnum.RankType.epic;
                    break;
                }
            }
            else
            {
                randomPoint -= probs[i];
            }
        }
        RankConfig rank = m_items_resources.m_list_all_rank_configs.FirstOrDefault(x => x.m_id_rank_item == itemSlot.m_rank);
        m_Image_frameitem.sprite = rank.m_sprite_equp_frame;
        m_Image_frameitem.gameObject.SetActive(false);
        ItemConfig item_Config;
        if (!m_model.DataGame.is_tutor_shop_inventory_finished)
            item_Config = m_items_resources.m_list_all_items.FirstOrDefault(x => x.m_id_ammunition_item == _chestConfig.m_id_ammunition_item);
        else
        item_Config = m_items_resources.m_list_all_items[UnityEngine.Random.Range(1, m_items_resources.m_list_all_items.Count)];

        if(item_Config!=null)
        {
            itemSlot.m_id_ammunition_item = item_Config.m_id_ammunition_item;
            itemSlot.m_item_type_ammunition = item_Config.m_item_type_ammunition;
            itemSlot.itemSprite = item_Config.itemSprite;

            var base_deviation = m_character_balance.GetItemBaseDeviation(itemSlot);
            itemSlot.m_base_deviation = Random.Range(-base_deviation, base_deviation + 1);
            itemSlot.m_level_deviation = 0;
        }
        itemSlot.m_level_item = 1;
        m_Image_iconitem.sprite = itemSlot.itemSprite;
        itemSlot.m_my_id_string = m_inventory_controller.WriteNewAmmunitionID_string(itemSlot.m_id_ammunition_item);
        ItemConfig item_conf = m_items_resources.m_list_all_items.FirstOrDefault(x => x.m_id_ammunition_item == itemSlot.m_id_ammunition_item);
        m_inventory_controller.m_inventoryBag.RegisterAmmunitionItem(item_conf, itemSlot.m_rank, itemSlot.m_level_item, itemSlot.m_base_deviation, itemSlot.m_level_deviation);
        GetItem(itemSlot);
        StartPopUpFX(itemSlot.m_rank);
        TurnOffPopUpContent();
        StartCoroutine(FXReadyCoroutine(_chestConfig.m_chestRankType ));

        m_inventory_controller.m_inventoryBag.SortingItems();
    }

    public void TurmOffPopUpFX()
    {
        m_ChestCommonFX.SetActive(false);
        m_CommonUnlockFX.SetActive(false);
        m_CellCommonFX.SetActive(false);

        m_ChestGreatFX.SetActive(false);
        m_GreatUnlockFX.SetActive(false);
        m_CellGreatFX.SetActive(false);

        m_ChestRareFX.SetActive(false);
        m_RareUnlockFX.SetActive(false);
        m_CellRareFX.SetActive(false);

        m_ChestEpicFX.SetActive(false);
        m_EpicUnlockFX.SetActive(false);
        m_CellEpicFX.SetActive(false);
    }

    private void StartPopUpChestAnimation(GlobalEnum.RankType rankType)
    {
        if (rankType == GlobalEnum.RankType.common)
        {
            m_ChestCommonFX.SetActive(true);
            m_anim_Chest1.SetBool("isMoving", true);
            m_CommonUnlockFX.SetActive(true);
        }
        else if (rankType == GlobalEnum.RankType.great)
        {
            m_ChestGreatFX.SetActive(true);
            m_anim_Chest2.SetBool("isMoving", true);
            m_GreatUnlockFX.SetActive(true);
        }
        else if (rankType == GlobalEnum.RankType.rare)
        {
            m_ChestRareFX.SetActive(true);
            m_anim_Chest3.SetBool("isMoving", true);
            m_RareUnlockFX.SetActive(true);
        }
        else if (rankType == GlobalEnum.RankType.epic)
        {
            m_ChestEpicFX.SetActive(true);
            m_anim_Chest4.SetBool("isMoving", true);
            m_EpicUnlockFX.SetActive(true);
        }
    }
        private void StartPopUpFX (GlobalEnum.RankType rankType) 
    {
        if (rankType == GlobalEnum.RankType.common)
        {
            m_CellCommonFX.SetActive(true);
        }
        else if (rankType == GlobalEnum.RankType.great)
        {
            m_CellGreatFX.SetActive(true);
        }
        else if (rankType == GlobalEnum.RankType.rare)
        {
            m_CellRareFX.SetActive(true);
        }
        else if (rankType == GlobalEnum.RankType.epic)
        {
            m_CellEpicFX.SetActive(true);
        }
    }

    private void TurnOffPopUpContent()
    {
        m_Image_iconitem.gameObject.SetActive(false);
        m_textDescriptionItem.gameObject.SetActive(false);
        m_Image_frameitem.gameObject.SetActive(false);
        m_rank_item.gameObject.SetActive(false);
        m_name_item.gameObject.SetActive(false);
        if (m_text_atack.gameObject.activeSelf == true)
        {
            m_text_atack.gameObject.SetActive(false);
            m_text_atack_number.gameObject.SetActive(false);
        }
        if (m_text_health.gameObject.activeSelf == true)
        {
            m_text_health.gameObject.SetActive(false);
            m_text_health_number.gameObject.SetActive(false);
        }
    }
    private void TurnOnPopUpContent()
    {
        m_Image_iconitem.gameObject.SetActive(true);
        m_textDescriptionItem.gameObject.SetActive(true);
        m_Image_frameitem.gameObject.SetActive(true);
        m_rank_item.gameObject.SetActive(true);
        m_name_item.gameObject.SetActive(true);
        m_text_health_or_atack.gameObject.SetActive(true);
        m_text_health_or_atack_number.gameObject.SetActive(true);
    }
    IEnumerator FXReadyCoroutine(GlobalEnum.RankType rankType)
    {
        float seconds = 1;
        if (rankType == GlobalEnum.RankType.common)
        {
            seconds = 1.95f;
        }
        else if (rankType == GlobalEnum.RankType.great)
        {
            seconds = 1.95f;
        }
        else if (rankType == GlobalEnum.RankType.rare)
        {
            seconds = 1.9f;
        }
        else if (rankType == GlobalEnum.RankType.epic)
        {
            seconds = 1.85f;
        }
        yield return new WaitForSeconds(seconds);
        TurnOnPopUpContent();
    }
    private void TurnOffOpenAgain()
    {
        m_openAgainButton.onClick.RemoveAllListeners();

        SetOpenAgainButtonGrey();

        m_openAgainButton.image.sprite = m_SpriteOpenAgainGrey;
    }
    IEnumerator NoMoneyCoroutine()
    {
        m_ImageNoMoney.gameObject.SetActive(true);
        yield return new WaitForSeconds(1);
        m_ImageNoMoney.gameObject.SetActive(false);
        m_ImageNoMoney.localPosition = Vector3.zero;
    }
}