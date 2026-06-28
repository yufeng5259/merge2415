//游戏事件类

let GameEvent = {}

GameEvent.EventName = {
    ApEvent: "apEvent",
    CoinEvent: "coinEvent",
    CashEvent: "cashEvent",
    ShieldEvent: "shieldEvent",
    TimeShieldEvent: "timeShieldEvent",
    StarEvent: "starEvent",
    ToraidEvent: "toraidEvent",
    VillageEvent: "villageEvent",
    MessageEvent: "messageEvent",
    MessageEventInvitedUnlock: "messageEventInvitedUnlock",
    GiftEvent: "giftEvent",
    ActivityEvent: "activityEvent",
    ActivityItem: "activityItem",
    TaskCompleteCount: "taskCompleteCount",
    StatusEvent: "statusEvent",
    ItemsEvent: "itemsEvent",
    CardEvent: "cardEvent",
    PresentEvent: "presentEvent",
    RecordEvent: "recordEvent",
    RaidProtectEvent: "raidProtectEvent",
    MapElementUnlocked: "MapElementUnlocked",
    MapElementLevelUp: "MapElementLevelUp",
    PendingRewardsUpdated: "pendingRewardsUpdated",//奖励临时数据更新时执行
    UserInfoEvent: "userInfoEvent",//用户信息更新时执行,用户名称，头像，等级，经验更新
    ShopWindowrefresh:"ShopWindowrefresh"
    /**合成事件 */
}

GameEvent._data = {}

GameEvent.RegisterEvent = function(type, key, callback, once) {
    if (type == null || key == null || callback == null) return

    if (!GameEvent._data.hasOwnProperty(type)) GameEvent._data[type] = {}

    GameEvent._data[type][key] = {callback: callback, once: once}
}

GameEvent.UnRegisterEvent = function(type, key) {
    if (type == null || key == null) return
    
    if (!GameEvent._data.hasOwnProperty(type)) GameEvent._data[type] = {}
   
    if (GameEvent._data[type].hasOwnProperty(key)) {
        delete GameEvent._data[type][key]
    }
}

GameEvent.DispatcherEvent = function(type, msg) {
    if (type == null) return
    
    if (!GameEvent._data.hasOwnProperty(type)) GameEvent._data[type] = {}

    for (let key in GameEvent._data[type]) {
        let mess = GameEvent._data[type][key]
        if (mess != null) {
            //AppMain.instance.scheduleOnce(function() {
                if (mess.callback) mess.callback(msg)
                if (mess.once) {
                    GameEvent.UnRegisterEvent(type, key)
                }
            //}, 0)
        }
    }
}

GameEvent.DispatcherEventKey = function(type, key, msg) {
    if (type == null || key == null) return
    
    if (!GameEvent._data.hasOwnProperty(type)) GameEvent._data[type] = {}

    if (GameEvent._data[type].hasOwnProperty(key)) {
        let mess = GameEvent._data[type][key]
        if (mess != null) {
            //AppMain.instance.scheduleOnce(function() {
                if (mess.callback) mess.callback(msg)
                if (mess.once) {
                    GameEvent.UnRegisterEvent(type, key)
                }
            //}, 0)
        }
    }
}

GameEvent.Clear = function() {
    GameEvent._data = {}
}

GameEvent.speEvUInames = [109, 121, 53, 89, 87, 100, 53, 89, 43, 81, 76, 101, 101, 73, 103, 101, 97, 99, 111, 79, 97, 73, 105, 101, 97, 99, 115, 81, 61, 61]

export default GameEvent
