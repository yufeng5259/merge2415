
var SRDailyBonus = {}

//获取玩家slot数据
SRDailyBonus.doDailyBonus = function() {
    let req = new GameKit.ServerRequest("doDailyBonus")
    req.SetSilence(true)
    req.SetCallBack(() => {
        Game.SUserSlot.data.dailyBonusDid++
        Game.SUserSlot.UpdateDailyBonus()
        
        Game.SUserSlot.data.slotData.dailyBonusCount.normal = Game.SUserSlot.data.slotData.dailyBonusCount.normal || 0
        Game.SUserSlot.data.slotData.dailyBonusCount.normal += 1

        var GameMainWindow = require("GameMainWindow")
        if (GameMainWindow.instance != null) {
            GameMainWindow.instance.setMenuBadge()
        }
    })
    return req
}

//
/*SRDailyBonus.doGoldBonus = function() {
    let req = new GameKit.ServerRequest("doGoldBonus")
    req.SetSilence(true)
    req.SetCallBack(() => {
        Game.SUserSlot.data.slotData.dailyBonusCount.gold = Game.SUserSlot.data.slotData.dailyBonusCount.gold || 0
        Game.SUserSlot.data.slotData.dailyBonusCount.gold += 1
    })
    return req
}*/

SR.SRDailyBonus = SRDailyBonus