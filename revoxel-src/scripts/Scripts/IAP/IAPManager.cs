using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Purchasing;
using UnityEngine.Purchasing.Security;
using Zenject;
using Model;
using System.Collections;
using GameCore.Scripts.Rewards;


public class IAPManager : MonoBehaviour, IStoreListener
    {
        private static IStoreController _storeController;          // The Unity Purchasing system.
        private static IExtensionProvider _storeExtensionProvider; // The store-specific Purchasing subsystems.

        private IAppleExtensions m_AppleExtensions;
        private IGooglePlayStoreExtensions m_GooglePlayStoreExtensions;


        // Product identifiers for all products capable of being purchased: 
        // "convenience" general identifiers for use with Purchasing, and their store-specific identifier 
        // counterparts for use with and outside of Unity Purchasing. Define store-specific identifiers 
        // also on each platform's publisher dashboard (iTunes Connect, Google Play Developer Console, etc.)

        // General product identifiers for the consumable, non-consumable, and subscription products.
        // Use these handles in the code to reference which product to purchase. Also use these values 
        // when defining the Product Identifiers on the store. Except, for illustration purposes, the 
        // kProductIDSubscription - it has custom Apple and Google identifiers. We declare their store-
        // specific mapping to Unity Purchasing's AddProduct, below.

        public static string ProductIdCurrency1 = "com.revoxel.game.gems80";
        public static string ProductIdCurrency2 = "com.revoxel.game.gems500";
        public static string ProductIdCurrency3 = "com.revoxel.game.gems1200";
        public static string ProductIdCurrency4 = "com.revoxel.game.gems2500";
        public static string ProductIdCurrency5 = "com.revoxel.game.gems6500";
        public static string ProductIdCurrency6 = "com.revoxel.game.gems14000";
        public static string ProductIdNewbiePack = "com.revoxel.game.packnewbie";
        public static string ProductIdHackPack = "com.revoxel.game.packhack";
        public static string ProductIdBoosterPack = "com.revoxel.game.packboost";
        public static string ProductIdBattlePass = "com.revoxel.game.battlepasspack";


        // public static string ProductIdSubscriptionWeek = "com.idle.clicker.subscription.week";
        // public static string ProductIdSubscriptionMonth = "com.idle.clicker.subscription.month";

        public event Action OnSpecialOfferHasBeenBought;
        public event Action OnStoreProductsLoaded;
        public event Action BattlePassPurchased;

        public static IAPManager Instance { get; private set; }

    private ControllerShop m_shop_result_screen;
    private PopUpBoostPack m_booster_screen;
        
    private ModelData m_model;
    private SaveManager m_save_loader;
    private DailyQuestsTracker m_daily_quests_tracker;

    [Inject]
    private void Initialize(ModelData data, SaveManager save_loader, DailyQuestsTracker daily_quests_tracker)
    {
        m_model = data;
        m_save_loader = save_loader;
        m_daily_quests_tracker = daily_quests_tracker;
    }

    internal void InitIAP_Manager(ControllerShop shop, PopUpBoostPack booster_screen)
    {
        m_shop_result_screen = shop;
        m_booster_screen = booster_screen;
    }
    /*
    private PlayerInfoController _playerInfoController;
    private SpinnerPopupHandler _spinnerPopupHandler;
    private AnalyticsManager _analyticsManager;
    private GridController _gridController;

    [Inject]
    public void Construct(/*PlayerInfoController playerInfoController,
         SpinnerPopupHandler spinnerPopupHandler,
         AnalyticsManager analyticsManager)
    {
        if (Instance != null)
        {
            Debug.LogWarning($"There are two {nameof(IAPManager)} destroy the new one. This is only a workaround and should be fixed in later releases.");
            GameObject.Destroy(this.gameObject);
        }
        else
        {
            Instance = this;
        }
    }
*/
    private void Start()
        {
        var standardPurchasingModule = StandardPurchasingModule.Instance();

#if UNITY_EDITOR
        standardPurchasingModule.useFakeStoreAlways = true;
        standardPurchasingModule.useFakeStoreUIMode = FakeStoreUIMode.StandardUser;
#endif
        if (_storeController == null)
            {
                InitializePurchasing();
            }
           DontDestroyOnLoad(this);
        }
        /*
        public void InitUpdate(PlayerInfoController playerInfoController,
             SpinnerPopupHandler spinnerPopupHandler,
             AnalyticsManager analyticsManager,
             GridController gridController)
        {
            _playerInfoController = playerInfoController;
            _spinnerPopupHandler = spinnerPopupHandler;
            _analyticsManager = analyticsManager;
            _gridController = gridController;

            if (_storeController == null)
            {
                InitializePurchasing();
            }
        }
        */
        public bool IsThisInstanceInitialized { get; private set; } = false;
        public void InitializePurchasing()
        {
            if (IsInitialized())
            {
                return;
            }

            IsThisInstanceInitialized = true;
            // Create a builder, first passing in a suite of Unity provided stores.
            var builder = ConfigurationBuilder.Instance(StandardPurchasingModule.Instance());

            // Add a product to sell / restore by way of its identifier, associating the general identifier
            // with its store-specific identifiers.
            builder.AddProduct(ProductIdCurrency1, ProductType.Consumable);
            builder.AddProduct(ProductIdCurrency2, ProductType.Consumable);
            builder.AddProduct(ProductIdCurrency3, ProductType.Consumable);

            builder.AddProduct(ProductIdCurrency4, ProductType.Consumable);
            builder.AddProduct(ProductIdCurrency5, ProductType.Consumable);
            builder.AddProduct(ProductIdCurrency6, ProductType.Consumable);

            builder.AddProduct(ProductIdNewbiePack, ProductType.Consumable);
            builder.AddProduct(ProductIdHackPack, ProductType.Consumable);
            builder.AddProduct(ProductIdBoosterPack, ProductType.Consumable);
            
            builder.AddProduct(ProductIdBattlePass, ProductType.Consumable);
          // builder.AddProduct(ProductIdSubscriptionWeek, ProductType.Subscription);
          // builder.AddProduct(ProductIdSubscriptionMonth, ProductType.Subscription);

        /*
            builder.AddProduct(ProductIdSpecialOfferBig, ProductType.Consumable);
            builder.AddProduct(ProductIdSpecialOfferSmall, ProductType.Consumable);
            builder.AddProduct(ProductIdGoldenRow, ProductType.Consumable);
            builder.AddProduct(ProductIdGoldenPlatform, ProductType.Consumable);
            builder.AddProduct(ProductIdLuckySpins1, ProductType.Consumable);
            // Continue adding the non-consumable product.

            builder.AddProduct(ProductIdNoAds, ProductType.NonConsumable);
            builder.AddProduct(ProductIdInAppPremium1, ProductType.NonConsumable);
        
            // And finish adding the subscription product. Notice this uses store-specific IDs, illustrating
            // if the Product ID was configured differently between Apple and Google stores. Also note that
            // one uses the general kProductIDSubscription handle inside the game - the store-specific IDs 
            // must only be referenced here. 
            //builder.AddProduct(kProductIDSubscription, ProductType.Subscription, new IDs(){
            //    { kProductNameAppleSubscription, AppleAppStore.Name },
            //    { kProductNameGooglePlaySubscription, GooglePlay.Name },
            //});

            // Kick off the remainder of the set-up with an asynchrounous call, passing the configuration 
            // and this class' instance. Expect a response either in OnInitialized or OnInitializeFailed.
        */
            UnityPurchasing.Initialize(this, builder);
            OnStoreProductsLoaded?.Invoke();
            GetShopPrices();
        }


        public bool IsInitializationEnded { get; private set; } = false;

        public bool IsInitialized()
        {
            return _storeController != null && _storeExtensionProvider != null;
        }
    /*
        public void BuyGoldenRow()
        {
            BuyProductID(ProductIdGoldenRow);
        }

        public void BuyGoldenPlatform()
        {
            BuyProductID(ProductIdGoldenPlatform);
        }

        public void BuyLuckySpins1()
        {
            BuyProductID(ProductIdLuckySpins1);
        }

        public void BuyNoAds()
        {
            BuyProductID(ProductIdNoAds);
        }
    */
      //  public void BuySubscriptionWeek()
      //  {
      //      BuyProductID(ProductIdSubscriptionWeek, true);
      //  }
      //
      //  public void BuySubscriptionMonth()
      //  {
      //      BuyProductID(ProductIdSubscriptionMonth, true);
      //  }

        public void BuyNewbiePack()
        {
            BuyProductID(ProductIdNewbiePack);
        }

        public void BuyHackPack()
        {
            BuyProductID(ProductIdHackPack);
        }

        public void BuyBoosterPack()
        {
            BuyProductID(ProductIdBoosterPack);
        }
        public void BuyCurrencyPack1()
        {
            BuyProductID(ProductIdCurrency1);
        }

        public void BuyCurrencyPack2()
        {
            BuyProductID(ProductIdCurrency2);
        }

        public void BuyCurrencyPack3()
        {
            BuyProductID(ProductIdCurrency3);
        }

        public void BuyCurrencyPack4()
        {
            BuyProductID(ProductIdCurrency4);
        }
      
        public void BuyCurrencyPack5()
        {
            BuyProductID(ProductIdCurrency5);
        }
      
        public void BuyCurrencyPack6()
        {
            BuyProductID(ProductIdCurrency6);
        }

        public void BuyBattlePass()
        {
            BuyProductID(ProductIdBattlePass);
        }

        

       /*
        public void BuySpecialOfferBig()
        {
            BuyProductID(ProductIdSpecialOfferBig);
        }

        public void BuySpecialOfferSmall()
        {
            BuyProductID(ProductIdSpecialOfferSmall);
        }

        public void BuyProductIdInAppPremium1()
        {
            BuyProductID(ProductIdInAppPremium1);
        }

       */
        void BuyProductID(string productId, bool hideLoadingSpinnerAfterDelay = false)
        {
            if (IsInitialized())
            {
                Product product = _storeController.products.WithID(productId);
                if (product != null && product.availableToPurchase)
                {
                    Debug.Log(string.Format("Purchasing product asychronously: '{0}'", product.definition.id));
                // buy the product. Expect a response either through ProcessPurchase or OnPurchaseFailed asynchronously.
                   SpinnerActivate(true);
                    //_spinnerPopupHandler.StartSpinner(hideLoadingSpinnerAfterDelay ? 10 : 0);
                    _storeController.InitiatePurchase(product);
                }
                else
                {
                    Debug.LogError("BuyProductID: FAIL. Not purchasing product, either is not found or is not available for purchase");
                }
            }
            else
            {
                Debug.LogError("BuyProductID FAIL. Not initialized.");
            }
        }

    private void SpinnerActivate(bool value, float value_timer=10)
    {
        if(m_shop_result_screen!=null)
        {
            if (value)
            {
                m_shop_result_screen.SpinerPopUp.SetActive(true);
                m_spinner_coroutine = StartCoroutine(SpinnerAwaiting(value_timer));
            }
            else
            {
                if (m_spinner_coroutine != null)
                    StopCoroutine(m_spinner_coroutine);
                m_shop_result_screen.SpinerPopUp.SetActive(false);
            }
        }
    }

    private Coroutine m_spinner_coroutine = null;
    IEnumerator SpinnerAwaiting(float value)
    {
        float timer = 0;
        while (timer< value)
        {
            timer += Time.deltaTime;
            m_shop_result_screen.m_spinner.rectTransform.localRotation *= Quaternion.Euler(0,0,4);
            yield return null;
        }
        m_shop_result_screen.SpinerPopUp.SetActive(false);
    }
        // Restore purchases previously made by this customer. Some platforms automatically restore purchases, like Google. 
        // Apple currently requires explicit purchase restoration for IAP, conditionally displaying a password prompt.
        public void RestorePurchases()
        {
            // If Purchasing has not yet been set up ...
            if (!IsInitialized())
            {
                // ... report the situation and stop restoring. Consider either waiting longer, or retrying initialization.
                Debug.Log("RestorePurchases FAIL. Not initialized.");
                return;
            }

            // If we are running on an Apple device ... 
            if (Application.platform == RuntimePlatform.IPhonePlayer ||
                Application.platform == RuntimePlatform.OSXPlayer)
            {
            //_spinnerPopupHandler.StartSpinner();
            SpinnerActivate(true);
            // ... begin restoring purchases
            Debug.Log("RestorePurchases started ...");

                // Fetch the Apple store-specific subsystem.
                var apple = _storeExtensionProvider.GetExtension<IAppleExtensions>();
                // Begin the asynchronous process of restoring purchases. Expect a confirmation response in 
                // the Action<bool> below, and ProcessPurchase if there are previously purchased products to restore.
                apple.RestoreTransactions((result) =>
                {
                    // The first phase of restoration. If no more responses are received on ProcessPurchase then 
                    // no purchases are available to be restored.
                    Debug.Log("RestorePurchases continuing: " + result + ". If no further messages, no purchases available to restore.");
                    // _spinnerPopupHandler.StopSpinner();
                    SpinnerActivate(false);
                });
            }
            // Otherwise ...
            else
            {
                // We are not running on an Apple device. No work is necessary to restore purchases.
                Debug.Log("RestorePurchases FAIL. Not supported on this platform. Current = " + Application.platform);
            }
        }


        //  
        // --- IStoreListener
        //

        public void OnInitialized(IStoreController controller, IExtensionProvider extensions)
        {
            // Purchasing has succeeded initializing. Collect our Purchasing references.
            //Debug.Log("OnInitialized: PASS");

            // Overall Purchasing system, configured with products for this application.
            _storeController = controller;
            // Store specific subsystem, for accessing device-specific store features.
            _storeExtensionProvider = extensions;

            m_AppleExtensions = extensions.GetExtension<IAppleExtensions>();
            m_GooglePlayStoreExtensions = extensions.GetExtension<IGooglePlayStoreExtensions>();

            Dictionary<string, string> introductory_info_dict = m_AppleExtensions.GetIntroductoryPriceDictionary();

            //Debug.Log("Available items:");
            foreach (var item in controller.products.all)
            {
                //Debug.Log(string.Join(" - ",
                //    new[]
                //    {
                //        "availableToPurchase:" + item.availableToPurchase,
                //        item.metadata.localizedTitle,
                //        item.metadata.localizedDescription,
                //        item.metadata.isoCurrencyCode,
                //        item.metadata.localizedPrice.ToString(),
                //        item.metadata.localizedPriceString,
                //        item.transactionID,
                //        item.receipt
                //    }));

                // this is the usage of SubscriptionManager class
                if (item.receipt != null)
                {
                    if (item.definition.type == ProductType.Subscription)
                    {
                        if (CheckIfProductIsAvailableForSubscriptionManager(item.receipt))
                        {
                            string intro_json = (introductory_info_dict == null || !introductory_info_dict.ContainsKey(item.definition.storeSpecificId)) ? null : introductory_info_dict[item.definition.storeSpecificId];
                            SubscriptionManager p = new SubscriptionManager(item, intro_json);
                            SubscriptionInfo info = p.getSubscriptionInfo();
                        //Debug.Log("product id is: " + info.getProductId());
                        //Debug.Log("purchase date is: " + info.getPurchaseDate());
                        //Debug.Log("subscription next billing date is: " + info.getExpireDate());
                        //Debug.Log("is subscribed? " + info.isSubscribed().ToString());
                        //Debug.Log("is expired? " + info.isExpired().ToString());
                        //Debug.Log("is cancelled? " + info.isCancelled());
                        //Debug.Log("product is in free trial peroid? " + info.isFreeTrial());
                        //Debug.Log("product is auto renewing? " + info.isAutoRenewing());
                        //Debug.Log("subscription remaining valid time until next billing date is: " + info.getRemainingTime());
                        //Debug.Log("is this product in introductory price period? " + info.isIntroductoryPricePeriod());
                        //Debug.Log("the product introductory localized price is: " + info.getIntroductoryPrice());
                        //Debug.Log("the product introductory price period is: " + info.getIntroductoryPricePeriod());
                        //Debug.Log("the number of product introductory price period cycles is: " + info.getIntroductoryPricePeriodCycles());

                      //  if (String.Equals(info.getProductId(), ProductIdSubscriptionWeek, StringComparison.Ordinal))
                      //  {
                      //      if (info.isSubscribed() == Result.True)
                      //      {
                      //          //m_shop_result_screen.SubscriptionWeek("Week");
                      //          if (info.isFreeTrial() == Result.False)
                      //          {
                      //              SendAnalyticsSunscriptionStatus(info.getExpireDate());
                      //          }
                      //      }
                      //      else
                      //      {
                      //          //m_shop_result_screen.RemoveSubscriptionMonth();
                      //      }
                      //  }
                      //  else if (String.Equals(info.getProductId(), ProductIdSubscriptionMonth, StringComparison.Ordinal)) {
                      //      if (info.isSubscribed() == Result.True)
                      //      {
                      //         // m_shop_result_screen.SubscriptionWeek("Month");
                      //          if (info.isFreeTrial() == Result.False)
                      //          {
                      //              SendAnalyticsSunscriptionStatus(info.getExpireDate());
                      //          }
                      //      }
                      //      else
                      //      {
                      //         // m_shop_result_screen.RemoveSubscriptionMonth();
                      //      }
                      //  }

                        }
                        else
                        {
                            Debug.LogWarning("This product is not available for SubscriptionManager class, only products that are purchase by 1.19+ SDK can use this class. item.receipt: " + item?.receipt);
                        }
                    }
                    else
                    {
                        Debug.Log("the product is not a subscription product: " + item?.definition?.id);
                    }
                }
                else
                {
                    Debug.Log("the product should have a valid receipt: " + item?.definition?.id);
                }
            }

            IsInitializationEnded = true;
        }

        private bool CheckIfProductIsAvailableForSubscriptionManager(string receipt)
        {
            var receipt_wrapper = (Dictionary<string, object>)MiniJson.JsonDecode(receipt);
            if (!receipt_wrapper.ContainsKey("Store") || !receipt_wrapper.ContainsKey("Payload"))
            {
                Debug.Log("The product receipt does not contain enough information");
                return false;
            }
            var store = (string)receipt_wrapper["Store"];
            var payload = (string)receipt_wrapper["Payload"];

            if (payload != null)
            {
                switch (store)
                {
                    case GooglePlay.Name:
                        {
                            var payload_wrapper = (Dictionary<string, object>)MiniJson.JsonDecode(payload);
                            if (!payload_wrapper.ContainsKey("json"))
                            {
                                Debug.Log("The product receipt does not contain enough information, the 'json' field is missing");
                                return false;
                            }
                            var original_json_payload_wrapper = (Dictionary<string, object>)MiniJson.JsonDecode((string)payload_wrapper["json"]);
                            if (original_json_payload_wrapper == null || !original_json_payload_wrapper.ContainsKey("developerPayload"))
                            {
                                Debug.Log("The product receipt does not contain enough information, the 'developerPayload' field is missing");
                                return false;
                            }
                            var developerPayloadJSON = (string)original_json_payload_wrapper["developerPayload"];
                            var developerPayload_wrapper = (Dictionary<string, object>)MiniJson.JsonDecode(developerPayloadJSON);
                            if (developerPayload_wrapper == null || !developerPayload_wrapper.ContainsKey("is_free_trial") || !developerPayload_wrapper.ContainsKey("has_introductory_price_trial"))
                            {
                                Debug.Log("The product receipt does not contain enough information, the product is not purchased using 1.19 or later");
                                return false;
                            }
                            return true;
                        }
                    case AppleAppStore.Name:
                    case AmazonApps.Name:
                    case MacAppStore.Name:
                        {
                            return true;
                        }
                    default:
                        {
                            return false;
                        }
                }
            }
            return false;
        }

        public void OnInitializeFailed(InitializationFailureReason error)
        {
        //_spinnerPopupHandler.StopSpinner();
        SpinnerActivate(false);
        // Purchasing set-up has not succeeded. Check error for reason. Consider sharing this reason with the user.
        Debug.LogError("OnInitializeFailed InitializationFailureReason:" + error);
            IsInitializationEnded = true;
        }


        public PurchaseProcessingResult ProcessPurchase(PurchaseEventArgs args)
        {
            Debug.Log("Process Purchase: " + args.purchasedProduct.definition.id);
            Debug.Log("Receipt: " + args.purchasedProduct.receipt);
        m_daily_quests_tracker.TrackQuestAction(GlobalEnum.DailyQuestType.spend_money, 1);
        //_spinnerPopupHandler.StopSpinner();
        SpinnerActivate(false);
        var product = args.purchasedProduct;
        var meta = product.metadata;
        var definition = product.definition;
        var itemType = definition.type.ToString();
        var itemId = definition.id;
        string receipt = product.receipt;
        var cartType = "shop";
        string currency = product.metadata.isoCurrencyCode;
        int amount = decimal.ToInt32(product.metadata.localizedPrice * 100);

        //NotifyTenjin(args);

        /*
        bool validPurchase = true; // Presume valid for platforms with no R.V.
        string transactionId = "";
    // Unity IAP's validation logic is only included on these platforms.
#if UNITY_ANDROID || UNITY_IOS || UNITY_STANDALONE_OSX
    // Prepare the validator with the secrets we prepared in the Editor
    // obfuscation window.



    var validator = new CrossPlatformValidator(GooglePlayTangle.Data(),
        AppleTangle.Data(), Application.identifier);



        try
        {
            // On Google Play, result has a single product ID.
            // On Apple stores, receipts contain multiple products.
            var result = validator.Validate(args.purchasedProduct.receipt);
            // For informational purposes, we list the receipt(s)
            Debug.Log("Receipt is valid. Contents:");
            DateTime lastPurchaseDate = DateTime.MinValue;
            foreach (IPurchaseReceipt productReceipt in result)
            {
                if (productReceipt == null)
                {
                    Debug.LogWarning("productReceipt == null");
                    continue;
                }
                Debug.Log("productId: " + productReceipt.productID);
                Debug.Log("purchaseDate: " + productReceipt.purchaseDate);
                Debug.Log("transactionID: " + productReceipt.transactionID);
                if (productReceipt.purchaseDate > lastPurchaseDate)
                {
                    lastPurchaseDate = productReceipt.purchaseDate;
                    transactionId = productReceipt.transactionID;
                }
            }
        }
        catch (IAPSecurityException e)
        {
            Debug.Log("Invalid receipt, not unlocking content: " + e);
            validPurchase = false;
        }
#endif

        if (!validPurchase)
        {
            Debug.Log("Invalid/fake purchase, not unlocking content");
            return PurchaseProcessingResult.Complete;
        }
        */
        if (String.Equals(args.purchasedProduct.definition.id, ProductIdCurrency1, StringComparison.Ordinal))
            {
            //Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
            CheckFirstPurchase(ProductIdCurrency1);

            m_shop_result_screen.HardCoins1();
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["purchase_type"] = "hard_currency_80";
            parametres["status"] = "bought";
            parametres["TRANSACTION_ID"] = $"{_storeController.products.WithID(ProductIdCurrency1).transactionID}";
            parametres["CURRENCY"] = $"{_storeController.products.WithID(ProductIdCurrency1).metadata.isoCurrencyCode}";
            parametres["REVENUE"] = $"{_storeController.products.WithID(ProductIdCurrency1).metadata.localizedPrice}";
            parametres["QUANTITY"] = $"{1}";
            parametres["STORE_ID"] = $"{ProductIdCurrency1}";
            parametres["TRANSACTION_ID"] = $"{_storeController.products.WithID(ProductIdCurrency1).transactionID}";
            AnalyticManager.Instance.CustomEvent("af_purchase", parametres, AnalyticsType.All);
#if (UNITY_ANDROID)
            GameAnalyticsSDK.GameAnalytics.NewBusinessEventGooglePlay(parametres["CURRENCY"].ToString(), 1, parametres["purchase_type"].ToString(), parametres["purchase_type"].ToString(),
                "Shop_Screen", parametres["TRANSACTION_ID"].ToString(), "");
#endif

            // iOS - with receipt
#if (UNITY_IOS)
 GameAnalyticsSDK.GameAnalytics.NewBusinessEventIOS (parametres["CURRENCY"].ToString(), (int)parametres["REVENUE"], parametres["purchase_type"].ToString(), parametres["purchase_type"].ToString(),
                "Shop_Screen", parametres["TRANSACTION_ID"].ToString());
#endif
        }
        else if (String.Equals(args.purchasedProduct.definition.id, ProductIdCurrency2, StringComparison.Ordinal))
            {
            //Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
            CheckFirstPurchase(ProductIdCurrency2);
            m_shop_result_screen.HardCoins2();
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["purchase_type"] = "hard_currency_500";
            parametres["status"] = "bought";
            parametres["TRANSACTION_ID"] = $"{_storeController.products.WithID(ProductIdCurrency2).transactionID}";
            parametres["CURRENCY"] = $"{_storeController.products.WithID(ProductIdCurrency2).metadata.isoCurrencyCode}";
            parametres["REVENUE"] = $"{_storeController.products.WithID(ProductIdCurrency2).metadata.localizedPrice}";
            parametres["QUANTITY"] = $"{1}";
            parametres["STORE_ID"] = $"{ProductIdCurrency2}";
            parametres["TRANSACTION_ID"] = $"{_storeController.products.WithID(ProductIdCurrency2).transactionID}";
            AnalyticManager.Instance.CustomEvent("af_purchase", parametres, AnalyticsType.All);
#if (UNITY_ANDROID)
            GameAnalyticsSDK.GameAnalytics.NewBusinessEventGooglePlay(parametres["CURRENCY"].ToString(), 1, parametres["purchase_type"].ToString(), parametres["purchase_type"].ToString(),
                "Shop_Screen", parametres["TRANSACTION_ID"].ToString(), "");
#endif

            // iOS - with receipt
#if (UNITY_IOS)
 GameAnalyticsSDK.GameAnalytics.NewBusinessEventIOS (parametres["CURRENCY"].ToString(), (int)parametres["REVENUE"], parametres["purchase_type"].ToString(), parametres["purchase_type"].ToString(),
                "Shop_Screen", parametres["TRANSACTION_ID"].ToString());
#endif
            /*
            _playerInfoController.AddHardCurrency(180, "iap");
            _playerInfoController.AnimatehardCurrenccyReceivedDefault();
            _analyticsManager.SendIap(args, "4.99", 180);
            */
        }

        else if (String.Equals(args.purchasedProduct.definition.id, ProductIdCurrency3, StringComparison.Ordinal))
            {
                //Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
                m_shop_result_screen.HardCoins3();
            CheckFirstPurchase(ProductIdCurrency3);
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["purchase_type"] = "hard_currency_1200";
            parametres["status"] = "bought";
            parametres["TRANSACTION_ID"] = $"{_storeController.products.WithID(ProductIdCurrency3).transactionID}";
            parametres["CURRENCY"] = $"{_storeController.products.WithID(ProductIdCurrency3).metadata.isoCurrencyCode}";
            parametres["REVENUE"] = $"{_storeController.products.WithID(ProductIdCurrency3).metadata.localizedPrice}";
            parametres["QUANTITY"] = $"{1}";
            parametres["STORE_ID"] = $"{ProductIdCurrency3}";
            parametres["TRANSACTION_ID"] = $"{_storeController.products.WithID(ProductIdCurrency3).transactionID}";
            AnalyticManager.Instance.CustomEvent("af_purchase", parametres, AnalyticsType.All);
#if (UNITY_ANDROID)
            GameAnalyticsSDK.GameAnalytics.NewBusinessEventGooglePlay(parametres["CURRENCY"].ToString(), 1, parametres["purchase_type"].ToString(), parametres["purchase_type"].ToString(),
                "Shop_Screen", parametres["TRANSACTION_ID"].ToString(), "");
#endif

            // iOS - with receipt
#if (UNITY_IOS)
 GameAnalyticsSDK.GameAnalytics.NewBusinessEventIOS (parametres["CURRENCY"].ToString(), (int)parametres["REVENUE"], parametres["purchase_type"].ToString(), parametres["purchase_type"].ToString(),
                "Shop_Screen", parametres["TRANSACTION_ID"].ToString());
#endif
         
        }
        else if (String.Equals(args.purchasedProduct.definition.id, ProductIdCurrency4, StringComparison.Ordinal))
        {
            //Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
            CheckFirstPurchase(ProductIdCurrency4);
            m_shop_result_screen.HardCoins4();
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["purchase_type"] = "hard_currency_2500";
            parametres["status"] = "bought";
            parametres["TRANSACTION_ID"] = $"{_storeController.products.WithID(ProductIdCurrency4).transactionID}";
            parametres["CURRENCY"] = $"{_storeController.products.WithID(ProductIdCurrency4).metadata.isoCurrencyCode}";
            parametres["REVENUE"] = $"{_storeController.products.WithID(ProductIdCurrency4).metadata.localizedPrice}";
            parametres["QUANTITY"] = $"{1}";
            parametres["STORE_ID"] = $"{ProductIdCurrency4}";
            parametres["TRANSACTION_ID"] = $"{_storeController.products.WithID(ProductIdCurrency4).transactionID}";
            AnalyticManager.Instance.CustomEvent("af_purchase", parametres, AnalyticsType.All);
#if (UNITY_ANDROID)
            GameAnalyticsSDK.GameAnalytics.NewBusinessEventGooglePlay(parametres["CURRENCY"].ToString(),1, parametres["purchase_type"].ToString(), parametres["purchase_type"].ToString(),
                "Shop_Screen", parametres["TRANSACTION_ID"].ToString(), "");
#endif

            // iOS - with receipt
#if (UNITY_IOS)
 GameAnalyticsSDK.GameAnalytics.NewBusinessEventIOS (parametres["CURRENCY"].ToString(), (int)parametres["REVENUE"], parametres["purchase_type"].ToString(), parametres["purchase_type"].ToString(),
                "Shop_Screen", parametres["TRANSACTION_ID"].ToString());
#endif
        }
        else if (String.Equals(args.purchasedProduct.definition.id, ProductIdCurrency5, StringComparison.Ordinal))
        {
            //Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
            CheckFirstPurchase(ProductIdCurrency5);
            m_shop_result_screen.HardCoins5();
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["purchase_type"] = "hard_currency_6500";
            parametres["status"] = "bought";
            parametres["TRANSACTION_ID"] = $"{_storeController.products.WithID(ProductIdCurrency5).transactionID}";
            parametres["CURRENCY"] = $"{_storeController.products.WithID(ProductIdCurrency5).metadata.isoCurrencyCode}";
            parametres["REVENUE"] = $"{_storeController.products.WithID(ProductIdCurrency5).metadata.localizedPrice}";
            parametres["QUANTITY"] = $"{1}";
            parametres["STORE_ID"] = $"{ProductIdCurrency5}";
            parametres["TRANSACTION_ID"] = $"{_storeController.products.WithID(ProductIdCurrency5).transactionID}";
            AnalyticManager.Instance.CustomEvent("af_purchase", parametres, AnalyticsType.All);
#if (UNITY_ANDROID)
            GameAnalyticsSDK.GameAnalytics.NewBusinessEventGooglePlay(parametres["CURRENCY"].ToString(), 1, parametres["purchase_type"].ToString(), parametres["purchase_type"].ToString(),
                "Shop_Screen", parametres["TRANSACTION_ID"].ToString(), "");
#endif

            // iOS - with receipt
#if (UNITY_IOS)
 GameAnalyticsSDK.GameAnalytics.NewBusinessEventIOS (parametres["CURRENCY"].ToString(), (int)parametres["REVENUE"], parametres["purchase_type"].ToString(), parametres["purchase_type"].ToString(),
                "Shop_Screen", parametres["TRANSACTION_ID"].ToString());
#endif

        }
        else if (String.Equals(args.purchasedProduct.definition.id, ProductIdCurrency6, StringComparison.Ordinal))
        {
            //Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
            CheckFirstPurchase(ProductIdCurrency6);
            m_shop_result_screen.HardCoins6();
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["purchase_type"] = "hard_currency_14000";
            parametres["status"] = "bought";
            parametres["TRANSACTION_ID"] = $"{_storeController.products.WithID(ProductIdCurrency6).transactionID}";
            parametres["CURRENCY"] = $"{_storeController.products.WithID(ProductIdCurrency6).metadata.isoCurrencyCode}";
            parametres["REVENUE"] = $"{_storeController.products.WithID(ProductIdCurrency6).metadata.localizedPrice}";
            parametres["QUANTITY"] = $"{1}";
            parametres["STORE_ID"] = $"{ProductIdCurrency6}";
            parametres["TRANSACTION_ID"] = $"{_storeController.products.WithID(ProductIdCurrency6).transactionID}";
            AnalyticManager.Instance.CustomEvent("af_purchase", parametres, AnalyticsType.All);
#if (UNITY_ANDROID)
            GameAnalyticsSDK.GameAnalytics.NewBusinessEventGooglePlay(parametres["CURRENCY"].ToString(), 1, parametres["purchase_type"].ToString(), parametres["purchase_type"].ToString(),
                "Shop_Screen", parametres["TRANSACTION_ID"].ToString(), "");
#endif

            // iOS - with receipt
#if (UNITY_IOS)
 GameAnalyticsSDK.GameAnalytics.NewBusinessEventIOS (parametres["CURRENCY"].ToString(), (int)parametres["REVENUE"], parametres["purchase_type"].ToString(), parametres["purchase_type"].ToString(),
                "Shop_Screen", parametres["TRANSACTION_ID"].ToString());
#endif
        }
        // else if (String.Equals(args.purchasedProduct.definition.id, ProductIdCurrency4, StringComparison.Ordinal))
        // {
        //     Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
        //    // m_shop_result_screen.JemsPack4_PurchaseSucces();
        // /*
        //     _playerInfoController.AddHardCurrency(960, "iap");
        //     _playerInfoController.AnimatehardCurrenccyReceivedDefault();
        //     _analyticsManager.SendIap(args, "19.99", 960);
        // */
        // }
        // else if (String.Equals(args.purchasedProduct.definition.id, ProductIdCurrency5, StringComparison.Ordinal))
        // {
        //     Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
        //    // m_shop_result_screen.JemsPack5_PurchaseSucces();
        // /*
        //     _playerInfoController.AddHardCurrency(2550, "iap");
        //     _playerInfoController.AnimatehardCurrenccyReceivedDefault();
        //     _analyticsManager.SendIap(args, "49.99", 2550);
        // */
        // }
        // else if (String.Equals(args.purchasedProduct.definition.id, ProductIdCurrency6, StringComparison.Ordinal))
        // {
        //     Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
        //    // m_shop_result_screen.JemsPack6_PurchaseSucces();
        // /*
        //     _playerInfoController.AddHardCurrency(5700, "iap");
        //     _playerInfoController.AnimatehardCurrenccyReceivedDefault();
        //     _analyticsManager.SendIap(args, "99.99", 5700);
        // */
        // }
        else if (String.Equals(args.purchasedProduct.definition.id, ProductIdNewbiePack, StringComparison.Ordinal))
            {
            CheckFirstPurchase(ProductIdNewbiePack);
            //Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
                //m_shop_result_screen.NewblePack();
            m_shop_result_screen.NewblePack();
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["purchase_type"] = "newbie_pack";
            parametres["status"] = "bought";
            parametres["TRANSACTION_ID"] = $"{_storeController.products.WithID(ProductIdNewbiePack).transactionID}";
            parametres["CURRENCY"] = $"{_storeController.products.WithID(ProductIdNewbiePack).metadata.isoCurrencyCode}";
            parametres["REVENUE"] = $"{_storeController.products.WithID(ProductIdNewbiePack).metadata.localizedPrice}";
            parametres["QUANTITY"] = $"{1}";
            parametres["STORE_ID"] = $"{ProductIdNewbiePack}";
            parametres["TRANSACTION_ID"] = $"{_storeController.products.WithID(ProductIdNewbiePack).transactionID}";
            AnalyticManager.Instance.CustomEvent("af_purchase", parametres, AnalyticsType.All);
#if (UNITY_ANDROID)

            GameAnalyticsSDK.GameAnalytics.NewBusinessEventGooglePlay(parametres["CURRENCY"].ToString(), 1, parametres["purchase_type"].ToString(), parametres["purchase_type"].ToString(),
                "Shop_Screen", parametres["TRANSACTION_ID"].ToString(), "");
#endif

            // iOS - with receipt
#if (UNITY_IOS)
 GameAnalyticsSDK.GameAnalytics.NewBusinessEventIOS (parametres["CURRENCY"].ToString(), (int)parametres["REVENUE"], parametres["purchase_type"].ToString(), parametres["purchase_type"].ToString(),
                "Shop_Screen", parametres["TRANSACTION_ID"].ToString());
#endif

        }
        else if (String.Equals(args.purchasedProduct.definition.id, ProductIdHackPack, StringComparison.Ordinal))
            {
            CheckFirstPurchase(ProductIdHackPack);
            //Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
                m_shop_result_screen.HackPack();
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["purchase_type"] = "hack_pack";
            parametres["status"] = "bought";
            parametres["TRANSACTION_ID"] = $"{_storeController.products.WithID(ProductIdHackPack).transactionID}";
            parametres["CURRENCY"] = $"{_storeController.products.WithID(ProductIdHackPack).metadata.isoCurrencyCode}";
            parametres["REVENUE"] = $"{_storeController.products.WithID(ProductIdHackPack).metadata.localizedPrice}";
            parametres["QUANTITY"] = $"{1}";
            parametres["STORE_ID"] = $"{ProductIdHackPack}";
            parametres["TRANSACTION_ID"] = $"{_storeController.products.WithID(ProductIdHackPack).transactionID}";
            AnalyticManager.Instance.CustomEvent("af_purchase", parametres, AnalyticsType.All);
#if (UNITY_ANDROID)
            GameAnalyticsSDK.GameAnalytics.NewBusinessEventGooglePlay(parametres["CURRENCY"].ToString(), 1, parametres["purchase_type"].ToString(), parametres["purchase_type"].ToString(),
                "Shop_Screen", parametres["TRANSACTION_ID"].ToString(), "");
#endif

            // iOS - with receipt
#if (UNITY_IOS)
 GameAnalyticsSDK.GameAnalytics.NewBusinessEventIOS (parametres["CURRENCY"].ToString(), (int)parametres["REVENUE"], parametres["purchase_type"].ToString(), parametres["purchase_type"].ToString(),
                "Shop_Screen", parametres["TRANSACTION_ID"].ToString());
#endif
        }
        //  else if (String.Equals(args.purchasedProduct.definition.id, ProductIdSubscriptionWeek, StringComparison.Ordinal))
        // {
        //     Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
        //     // m_shop_result_screen.SubscriptionWeek("Week");
        // }
        //  else if (String.Equals(args.purchasedProduct.definition.id, ProductIdSubscriptionMonth, StringComparison.Ordinal))
        // {
        //     Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
        //     // m_shop_result_screen.SubscriptionWeek("Month");
        // }
        /*
        else if (String.Equals(args.purchasedProduct.definition.id, ProductIdSpecialOffer, StringComparison.Ordinal))
        {
            Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));

            _playerInfoController.AddHardCurrency(360, "iap");
            _playerInfoController.AnimatehardCurrenccyReceivedDefault();
            _playerInfoController.SpawnBonusLootBoxes(16);
            _playerInfoController.SetSpecialOfferHasBeenBought();
            OnSpecialOfferHasBeenBought?.Invoke();
            _analyticsManager.SendIap(args, "3.99", 360);
        }
        else if (String.Equals(args.purchasedProduct.definition.id, ProductIdSpecialOfferDiscounted, StringComparison.Ordinal))
        {
            Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
            _playerInfoController.AddHardCurrency(360, "iap");
            _playerInfoController.AnimatehardCurrenccyReceivedDefault();
            _playerInfoController.SpawnBonusLootBoxes(16);
            _playerInfoController.SetSpecialOfferHasBeenBought();
            OnSpecialOfferHasBeenBought?.Invoke();
            _analyticsManager.SendIap(args, "1.99", 360);
        }
        else if (String.Equals(args.purchasedProduct.definition.id, ProductIdSpecialOfferBig, StringComparison.Ordinal))
        {
            Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
            _playerInfoController.AddHardCurrency(2000, "iap");
            _playerInfoController.AnimatehardCurrenccyReceivedDefault();
            _analyticsManager.SendIap(args, "19.99", 2000);
        }
        else if (String.Equals(args.purchasedProduct.definition.id, ProductIdSpecialOfferSmall, StringComparison.Ordinal))
        {
            Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
            _playerInfoController.AddHardCurrency(120, "iap");
            _playerInfoController.SpawnBonusLootBoxes(10);
            _playerInfoController.GiveTimeWarpRewardForHours(4);
            _playerInfoController.AnimatehardCurrenccyReceivedDefault();
            _analyticsManager.SendIap(args, "2.99", 120);
        }
        else if (String.Equals(args.purchasedProduct.definition.id, ProductIdInAppPremium1, StringComparison.Ordinal))
        {
            Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
            _playerInfoController.ChangePremiumSubscriptionStatus(true, true);
            _analyticsManager.SendIap(args, "11.99", 0);
        }
        else if (String.Equals(args.purchasedProduct.definition.id, ProductIdSubscriptionPremium1, StringComparison.Ordinal))
        {
            Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
            _playerInfoController.ChangePremiumSubscriptionStatus(true);
            _analyticsManager.SendStartSubscriptionTrial();
        }
        else if (String.Equals(args.purchasedProduct.definition.id, ProductIdNoAds, StringComparison.Ordinal))
        {
            Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
            _playerInfoController.SetNoAdsBought();
            _analyticsManager.SendIap(args, "1.99", 0);
        }
        else if (String.Equals(args.purchasedProduct.definition.id, ProductIdGoldenRow, StringComparison.Ordinal))
        {
            Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
            _gridController.AddPremiumPlatforms(3);
            _playerInfoController.GiveTimeWarpRewardForHours(GlobalConstants.GoldenRowPurchaseTimeWarpHoursBonus);
            _playerInfoController.AddHardCurrency(GlobalConstants.GoldenRowPurchaseHardCurrencyBonus, "iap");
            _analyticsManager.SendIap(args, "9.99", GlobalConstants.GoldenRowPurchaseHardCurrencyBonus);
        }
        else if (String.Equals(args.purchasedProduct.definition.id, ProductIdGoldenPlatform, StringComparison.Ordinal))
        {
            Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
            _gridController.AddPremiumPlatforms(1);
            _analyticsManager.SendIap(args, "4.99", 0);
        }
        else if (String.Equals(args.purchasedProduct.definition.id, ProductIdLuckySpins1, StringComparison.Ordinal))
        {
            Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
            _playerInfoController.LuckySpinsBought += GlobalConstants.LuckySpinsCountForInapp1;
            _analyticsManager.SendIap(args, "0.99", 0);
        }
        */
        else if (String.Equals(args.purchasedProduct.definition.id, ProductIdBoosterPack, StringComparison.Ordinal))
            {
            CheckFirstPurchase(ProductIdBoosterPack);
                //Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
                m_booster_screen.GiveAward();
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["purchase_type"] = "booster_pack";
            parametres["status"] = "bought";
            parametres["TRANSACTION_ID"] = $"{_storeController.products.WithID(ProductIdBoosterPack).transactionID}";
            parametres["CURRENCY"] = $"{_storeController.products.WithID(ProductIdBoosterPack).metadata.isoCurrencyCode}";
            parametres["REVENUE"] = $"{_storeController.products.WithID(ProductIdBoosterPack).metadata.localizedPrice}";
            parametres["QUANTITY"] = $"{1}";
            parametres["STORE_ID"] = $"{ProductIdBoosterPack}";
            parametres["TRANSACTION_ID"] = $"{_storeController.products.WithID(ProductIdBoosterPack).transactionID}";
            AnalyticManager.Instance.CustomEvent("af_purchase", parametres, AnalyticsType.All);
#if (UNITY_ANDROID)
            GameAnalyticsSDK.GameAnalytics.NewBusinessEventGooglePlay(parametres["CURRENCY"].ToString(), 1, parametres["purchase_type"].ToString(), parametres["purchase_type"].ToString(),
                "Shop_Screen", parametres["TRANSACTION_ID"].ToString(), "");
#endif

            // iOS - with receipt
#if (UNITY_IOS)
 GameAnalyticsSDK.GameAnalytics.NewBusinessEventIOS (parametres["CURRENCY"].ToString(), (int)parametres["REVENUE"], parametres["purchase_type"].ToString(), parametres["purchase_type"].ToString(),
                "Shop_Screen", parametres["TRANSACTION_ID"].ToString());
#endif
        }
        else if (String.Equals(args.purchasedProduct.definition.id, ProductIdBattlePass, StringComparison.Ordinal))
        {
            CheckFirstPurchase(ProductIdBattlePass);
            //Debug.Log(string.Format("ProcessPurchase: PASS. Product: '{0}'", args.purchasedProduct.definition.id));
            BattlePassPurchased?.Invoke();
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            parametres["purchase_type"] = "battle_pass";
            parametres["status"] = "bought";
            parametres["TRANSACTION_ID"] = $"{_storeController.products.WithID(ProductIdBoosterPack).transactionID}";
            parametres["CURRENCY"] = $"{_storeController.products.WithID(ProductIdBoosterPack).metadata.isoCurrencyCode}";
            parametres["REVENUE"] = $"{_storeController.products.WithID(ProductIdBoosterPack).metadata.localizedPrice}";
            parametres["QUANTITY"] = $"{1}";
            parametres["STORE_ID"] = $"{ProductIdBattlePass}";
            parametres["TRANSACTION_ID"] = $"{_storeController.products.WithID(ProductIdBattlePass).transactionID}";
            AnalyticManager.Instance.CustomEvent("af_purchase", parametres, AnalyticsType.All);
#if (UNITY_ANDROID)
            GameAnalyticsSDK.GameAnalytics.NewBusinessEventGooglePlay(parametres["CURRENCY"].ToString(), 1, parametres["purchase_type"].ToString(), parametres["purchase_type"].ToString(),
                "Shop_Screen", parametres["TRANSACTION_ID"].ToString(), "");
#endif

            // iOS - with receipt
#if (UNITY_IOS)
 GameAnalyticsSDK.GameAnalytics.NewBusinessEventIOS (parametres["CURRENCY"].ToString(), (int)parametres["REVENUE"], parametres["purchase_type"].ToString(), parametres["purchase_type"].ToString(),
                "Shop_Screen", parametres["TRANSACTION_ID"].ToString());
#endif
        }
        else
                {
                Debug.LogError(string.Format("ProcessPurchase: FAIL. Unrecognized product: '{0}'", args.purchasedProduct.definition.id));
            }

            // Return a flag indicating whether this product has completely been received, or if the application needs 
            // to be reminded of this purchase at next app launch. Use PurchaseProcessingResult.Pending when still 
            // saving purchased products to the cloud, and when that save is delayed. 
            return PurchaseProcessingResult.Complete;
        }

    public void CheckFirstPurchase(string id_inap)
    {
        if(!m_model.DataGame.is_first_purchase_pass)
        {
            m_model.DataGame.is_first_purchase_pass = true;
            m_save_loader.SaveData();
            Dictionary<string, object> parametres = new Dictionary<string, object>();
            
            parametres["TRANSACTION_ID"] = $"{_storeController.products.WithID(id_inap).transactionID}";
            parametres["CURRENCY"] = $"{_storeController.products.WithID(id_inap).metadata.isoCurrencyCode}";
            parametres["REVENUE"] = $"{_storeController.products.WithID(id_inap).metadata.localizedPrice}";
            parametres["QUANTITY"] = $"{1}";
            parametres["STORE_ID"] = $"{id_inap}";
            parametres["TRANSACTION_ID"] = $"{_storeController.products.WithID(id_inap).transactionID}";
            AnalyticManager.Instance.CustomEvent("IAP_unique", parametres, AnalyticsType.All);
        }
       
    }
        public void OnPurchaseFailed(Product product, PurchaseFailureReason failureReason)
        {
        //_spinnerPopupHandler.StopSpinner();
        SpinnerActivate(false);
        // A product purchase attempt did not succeed. Check failureReason for more detail. Consider sharing 
        // this reason with the user to guide their troubleshooting actions.
        Debug.LogWarning(string.Format("OnPurchaseFailed: FAIL. Product: '{0}', PurchaseFailureReason: {1}", product.definition.storeSpecificId, failureReason));
        }

        private DateTime? _lastServerCheckedSubscriptionExpireDate = null;

        private void SendAnalyticsSubscriptionStatusDelayed()
        {
            SendSubscriptionAnalyticsIfNeeded();

            try
            {
               // _playerInfoController.OnPlayerInfoInitialized -= SendAnalyticsSubscriptionStatusDelayed;
            }
            catch
            {
                Debug.LogError("SendAnalyticsSubscriptionStatusDelayed failed to unsubscribe event after save file loaded");
            }
        }

        public void SendAnalyticsSunscriptionStatus(DateTime expireDate)
        {
            _lastServerCheckedSubscriptionExpireDate = expireDate;
            /*
            if (!_playerInfoController.IsInitialized)
            {
                _playerInfoController.OnPlayerInfoInitialized += SendAnalyticsSubscriptionStatusDelayed;
                return;
            }
            */
            SendSubscriptionAnalyticsIfNeeded();
        }

        private void SendSubscriptionAnalyticsIfNeeded()
        {
            /*
            if (!_playerInfoController.IsInitialized)
            {
                Debug.LogError("SendSubscriptionAnalyticsIfNeeded failed due to being called before savefile load.");
                return;
            }

            if (_playerInfoController.LastSavedSubscriptionExpireDate == null && _lastServerCheckedSubscriptionExpireDate != null)
            {
                _playerInfoController.LastSavedSubscriptionExpireDate = _lastServerCheckedSubscriptionExpireDate?.AddDays(1); //that is just to avoid some mistakes, we are 7 days period subscription anyway
                _analyticsManager.SendSubscriptionPayment(ProductIdSubscriptionPremium1, "4.99", "USD", false);
            }
            else if (_lastServerCheckedSubscriptionExpireDate > _playerInfoController.LastSavedSubscriptionExpireDate)
            {
                _playerInfoController.LastSavedSubscriptionExpireDate = _lastServerCheckedSubscriptionExpireDate?.AddDays(1); //that is just to avoid some mistakes, we are 7 days period subscription anyway
                _analyticsManager.SendSubscriptionPayment(ProductIdSubscriptionPremium1, "4.99", "USD", true);
            }
            */
        }

        public string[] GetShopPrices()
        {
            string[] prices = new string[10];
            if (_storeController != null)
            {
                prices[0] = _storeController.products.WithID(ProductIdCurrency1).metadata.localizedPriceString;
                prices[1] = _storeController.products.WithID(ProductIdCurrency2).metadata.localizedPriceString;
                prices[2] = _storeController.products.WithID(ProductIdCurrency3).metadata.localizedPriceString;

                prices[3] = _storeController.products.WithID(ProductIdCurrency4).metadata.localizedPriceString;
                prices[4] = _storeController.products.WithID(ProductIdCurrency5).metadata.localizedPriceString;
                prices[5] = _storeController.products.WithID(ProductIdCurrency6).metadata.localizedPriceString;

                prices[6] = _storeController.products.WithID(ProductIdNewbiePack).metadata.localizedPriceString;
                prices[7] = _storeController.products.WithID(ProductIdHackPack).metadata.localizedPriceString;
                prices[8] = _storeController.products.WithID(ProductIdBoosterPack).metadata.localizedPriceString;
                
                prices[9] = _storeController.products.WithID(ProductIdBattlePass).metadata.localizedPriceString;
        }
            else
            {
                prices[0] = "$0.99";
                prices[1] = "$4.99";
                prices[2] = "$9.99";

               prices[3] = "$19.99";
               prices[4] = "$49.99";
               prices[5] = "$99.99";

                prices[6] = "$4,99";
                prices[7] = "$8,99";
                prices[8] = "$1,99";

                prices[9] = "$4.99";
            }
            return prices;
        }

    //  public string GetSubscribeWeekPrice()
    // {
    //     return _storeController != null ? _storeController.products.WithID(ProductIdSubscriptionWeek).metadata.localizedPriceString
    //                                     : "4,99$";
    // }
    //
    // public string GetSubscribeMonthPrice()
    // {
    //     return _storeController != null ? _storeController.products.WithID(ProductIdSubscriptionMonth).metadata.localizedPriceString
    //                                     : "11,99$";
    // }
    /*
        public string[] GetSpecialOffersPrices()
        {

            string[] prices = new string[2];
            if (_storeController != null)
            {
                prices[0] = _storeController.products.WithID(ProductIdSpecialOfferBig).metadata.localizedPriceString;
                prices[1] = _storeController.products.WithID(ProductIdSpecialOfferSmall).metadata.localizedPriceString;
            }
            else
            {
                prices[0] = "$19.99";
                prices[1] = "$2.99";
            }

            return prices;
        }
    
    public string GetRemoveAdsPrice()
        {
            return _storeController != null ? _storeController.products.WithID(ProductIdNoAds).metadata.localizedPriceString
                                            : "$1.99";
        }

      

        public string[] GetPremiumInAppPrices()
        {

            string[] prices = new string[2];
            if (_storeController != null)
            {
                prices[0] = _storeController.products.WithID(ProductIdInAppPremium1).metadata.localizedPriceString;
                prices[1] = _storeController.products.WithID(ProductIdCurrency4).metadata.localizedPriceString;
            }
            else
            {
                prices[0] = "$11.99";
                prices[1] = "$19.99";
            }

            return prices;
        }

        public string GetGoldenRowPrice()
        {
            return _storeController != null ? _storeController.products.WithID(ProductIdGoldenRow).metadata.localizedPriceString
                                            : "$9.99";
        }

        public string GetGoldenPlatformPrice()
        {
            return _storeController != null ? _storeController.products.WithID(ProductIdGoldenPlatform).metadata.localizedPriceString
                                            : "$4.99";
        }

        public string GetLuckySpins1Price()
        {
            return _storeController != null ? _storeController.products.WithID(ProductIdLuckySpins1).metadata.localizedPriceString
                                            : "$0.99";
        }
    */
    public const string Version = "1.8.0";

    private const string TenjinKey = "FTNSVXSVBJYARJM4HPHM8X9PYIPDWO1V";

    private void NotifyTenjin(PurchaseEventArgs e)
    {
        var price = e.purchasedProduct.metadata.localizedPrice;
        double lPrice = decimal.ToDouble(price);
        var currencyCode = e.purchasedProduct.metadata.isoCurrencyCode;

        var wrapper = (Dictionary<string, object>)MiniJson.JsonDecode(e.purchasedProduct.receipt);
        if (null == wrapper)
        {
            return;
        }

        var payload = ""; // For Apple this will be the base64 encoded ASN.1 receipt
        if(wrapper.ContainsKey("Payload"))
            payload = (string)wrapper["Payload"];
        var productId = e.purchasedProduct.definition.id;

#if UNITY_ANDROID

        var gpDetails = (Dictionary<string, object>)MiniJson.JsonDecode(payload);
        if(gpDetails.ContainsKey("json") && gpDetails.ContainsKey("signature"))
        {
            var gpJson = (string)gpDetails["json"];
            var gpSig = (string)gpDetails["signature"];
            CompletedAndroidPurchase(productId, currencyCode, 1, lPrice, gpJson, gpSig);
        }
        else
            CompletedAndroidPurchase(productId, currencyCode, 1, lPrice, "", "");



#elif UNITY_IOS

            var transactionId = e.purchasedProduct.transactionID;

            CompletedIosPurchase(productId, currencyCode, 1, lPrice, transactionId, payload);

#endif
    }

    private static void CompletedAndroidPurchase(string ProductId, string CurrencyCode, int Quantity, double UnitPrice, string Receipt, string Signature)
    {
        /*
        BaseTenjin instance = Tenjin.getInstance(TenjinKey);
        instance.Transaction(ProductId, CurrencyCode, Quantity, UnitPrice, null, Receipt, Signature);
        */
    }

    private static void CompletedIosPurchase(string ProductId, string CurrencyCode, int Quantity, double UnitPrice, string TransactionId, string Receipt)
    {
        /*
        BaseTenjin instance = Tenjin.getInstance(TenjinKey);
        instance.Transaction(ProductId, CurrencyCode, Quantity, UnitPrice, TransactionId, Receipt, null);
        */
    }

    public void OnInitializeFailed(InitializationFailureReason error, string message)
    {
        throw new NotImplementedException();
    }
}

