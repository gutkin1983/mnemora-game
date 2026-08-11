
    public static class GlobalConstants
    {
        public const string SaveFileLocalFolderName = "SaveFiles";
        public const string DataFolderName = "Data";
        public const string BundlesFolderInStreamingAssetsPath = "IdlerBundles";
        public const int SpeedBoostMaxSeconds = 900;//15*60
        public const int IncomeBoostMaxSeconds = 900;//15*60
        public const float m_multiplier_physics_time_stap = 3;
        public const int HoursBetweenFreeLuckySpins = 24;
        public const int LuckySpinsCountForInapp1 = 20;

        public enum RenderingLayers
        {
            Background = -1000,
            WorldSpaсeUiCanvasBack = -10,

            Default = 0,
            Platforms = 1,

            GameItemsMergeFxBack = 4,
            GameItems = 5,
            LootBoxShadow = 6,
            LootBoxForGameItem = 7,
            GameItemsMergeFxFront = 8,
            DraggedGameItem = 10,

            WorldSpaсeUiCanvasFront = 1000,

            PopupCanvas = 1100,
            FullScreenGlobalCanvas = 1150,
            TutorialCanvas = 1200,
            LoadingScreenCanvas = 1300,
        }

        public enum Scenes
        {
            Initialization = 0,
            Loading = 1,
            MainGame = 2,
        }
    }