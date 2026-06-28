// Learn cc.Class:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/class.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html

var TaskManager = {
    Constance: {},
}
TaskManager.Types = {
    CompleteOrders:"completeOrders",//完成订单数量
    MergeCount:"mergeCount",//合成次数
    CollectCoin:"collectCoin",//收集金币
    CollectGem:"collectGem",//收集钻石
    CollectAp:"collectAp",//收集体力
    SpendCoin:"spendCoin",//消耗金币
    SpendGem:"spendGem",//消耗钻石
    SpendAp:"spendAp",//消耗体力
    CollectCard1:"collectCard1",//获得卡牌1星
    CollectCard2:"collectCard2",//获得卡牌2星
    CollectCard3:"collectCard3",//获得卡牌3星
    CollectCard4:"collectCard4",//获得卡牌4星
    CollectCard5:"collectCard5",//获得卡牌5星
    CollectCardTotal:"collectCardTotal",//获得卡牌总数
    LoginDays:"loginDays",//活动开启累积登录
}
Game.TaskManager = TaskManager