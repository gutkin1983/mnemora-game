public class RewardValue
{
    public GlobalEnum.RewardType type;
    public int value;
    public int valueMin;
    public int valueMax;
    public GlobalEnum.IDsScrollsEquipment scrollId;
    public GlobalEnum.IDsItemsEquipment equipmentId;
    public GlobalEnum.RankType rank;

    public RewardValue(GlobalEnum.RewardType _type, int _value = 0, int _valueMin = 0, int _valueMax = 0,
        GlobalEnum.IDsScrollsEquipment _scrollId = GlobalEnum.IDsScrollsEquipment.empty, 
        GlobalEnum.IDsItemsEquipment _equipmentId = GlobalEnum.IDsItemsEquipment.empty,
        GlobalEnum.RankType _rank = GlobalEnum.RankType.common)
    {
        type = _type;
        value = _value;
        valueMin = _valueMin;
        valueMax = _valueMax;
        scrollId = _scrollId;
        equipmentId = _equipmentId;
        rank = _rank;
    }
}
