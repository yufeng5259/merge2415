
const goldShopItemName = "is.goldbonus"
const goldShopItemNameFirst = "is.goldbonusfirst"

const SE_coin_loop = "db_coin_loop"
const SE_collect = "db_collect_coins"
const SE_number = "db_win_number"
const SE_number_big = "db_win_number_big"

cc.Class({
    extends: cc.Component,

    properties: {
        normalWheelNode: require("WheelNode"),
        goldWheelNode: require("WheelNode"),

        normalWheelSpinBtn: cc.Node,
        labelNormalDis: cc.Label,
        goldWheelSpinBtn: cc.Node,
        goldWheelSpinBtnLabel: cc.Label,

        centerNode: cc.Node,
        frontNode: cc.Node,

        freeSpinDesLabel: cc.Label,
        normalBadge: cc.Node,

        levelLabel: cc.Label,

        resultCoin: cc.Label,
        collectBtn: cc.Node,
        coinAnim1:  [cc.ParticleSystem],
        coinAnim2:  require("SpineAnim"),
        starAnim:   require("SpineAnim"),

        firstGoldTip:   cc.Node,

        btnNormalToGold: cc.Node,
        btnGoldToNormal: cc.Node,
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad() {
        this.hideAllWheel()
        this.stopCoinAnim1()

        let dis2left = 60
        // 计算动画节点距离顶部UI的距离
        let ssize = UIRoot.instance.winSize
        let dis2top = ssize.height/2 - 20
        if (ssize.height / ssize.width > 1250/640) {
            this.dis2top -= 44
        }

        this.coinAnim2.node.x = -ssize.width/2+dis2left
        this.coinAnim2.node.y = dis2top

        this.btnNormalToGold.active = AppKit.PaymentWrap.PayVisiable() && !AppKit.NativeWrap.isNewApp()
        this.btnGoldToNormal.active = AppKit.ADWrap.AdEnabled()
    },

    onstart() {
        this.levelLabel.string = String.format(GameKit.i18n.t("DailyBonusLevel"), Game.SUserVillage.MapId())
        this.normalWheelNode.start()
        this.goldWheelNode.start()

        this.firstGoldTip.active = Game.SUserSlot.IsFirstGoldBonus()
        this.setPayButton()
    },

    setPayButton() {
        let payname = goldShopItemName
        if (Game.SUserSlot.IsFirstGoldBonus()) payname = goldShopItemNameFirst
        let goldPayItem = AppKit.PaymentWrap.GetItem(payname)
        if (goldPayItem) this.goldWheelSpinBtnLabel.string = String.format(GameKit.i18n.t("DailyBonusGoldSpinBtn"), goldPayItem.PriceString())
    },

    update (dt) {
        this.updateFreeSpinTime()
    },

    onEnable() {
        if(!this.hidden) return

        this.centerNode.stopAllActions()
        this.centerNode.scale = 1
        this.frontNode.stopAllActions()
        this.frontNode.scale = 1

        this.isGold = (this.isGold != null)?this.isGold:(!(Game.SUserSlot.CanGetDailyBonus()))
        if (!this.isGold) {
            this.scheduleOnce(this.showNormalWheel, 0.25)
        } else {
            this.scheduleOnce(this.showGoldWheel, 0.25)
        }

        this.updateNormalTime()
    },

    onDisable() {
        this.hideAllWheel()
    },

    Clear() {
        this.normalWheelNode.Clear()
        this.goldWheelNode.Clear()
        this.hideResult()
        this.isShowResult = false
    },

    isRunning(){
        return this.normalWheelNode.isRunning() || this.goldWheelNode.isRunning() || this.isShowResult
    },

    // Show
    showNormalWheel() {
        if (!AppKit.ADWrap.AdEnabled()) {
            this.showGoldWheel()
            return
        }
        this.normalWheelNode.showWheel()

        this.showNormalWheelUI()

        this.updateNormalTime()
    },
    showNormalWheelUI() {
        this.normalWheelSpinBtn.active = true
        this.normalWheelSpinBtn.scaleX = 1
        this.normalWheelSpinBtn.scaleY = 1
        this.normalWheelSpinBtn.getComponent("EnterCloseAnim").enterAnim()

        if (Game.SUserSlot.DailyBonusDid() > 0) {
            this.freeSpinDesLabel.node.scaleX = 1
            this.freeSpinDesLabel.node.scaleY = 1
            this.freeSpinDesLabel.getComponent("EnterCloseAnim").enterAnim()
        }

        this.btnNormalToGold.active = true && !AppKit.NativeWrap.isNewApp()
        this.btnGoldToNormal.active = false

        this.isGold = false
    },
    updateNormalTime() {
        Game.SUserSlot.UpdateDailyBonus()
        this.labelNormalDis.string = `(${G.GameConstance.dailybonusMaxCount-Game.SUserSlot.DailyBonusDid()} / ${G.GameConstance.dailybonusMaxCount})`
        this.normalWheelSpinBtn.getChildByName("flash").active = Game.SUserSlot.CanGetDailyBonus()
        this.freeRemainTime = Math.max(0, Game.SUserSlot.DailyBonusRemainTime())
        this.normalBadge.active = Game.SUserSlot.DailyBonusDid() < G.GameConstance.dailybonusMaxCount
        
        if (!this.normalOverTimer) {
            let t = Game.SUserSlot.DailyBonusRemainTime()
            if (t > 0) {
                this.normalOverTimer = setTimeout(() => {
                    if (GameMainWindow.instance) GameMainWindow.instance.setMenuBadge()
                    this.normalOverTimer = null
                }, t*1000);
            }
        }
    },

    showGoldWheel() {
        if (AppKit.ADWrap.AdEnabled() && !AppKit.PaymentWrap.PayVisiable()) {
            this.showNormalWheel()
            return
        }
        
        this.goldWheelNode.showWheel()

        this.showGoldWheelUI()
    },
    showGoldWheelUI() {
        this.goldWheelSpinBtn.active = true
        this.goldWheelSpinBtn.scaleX = 1
        this.goldWheelSpinBtn.scaleY = 1
        this.goldWheelSpinBtn.getComponent("EnterCloseAnim").enterAnim()

        this.btnNormalToGold.active = false
        this.btnGoldToNormal.active = true

        this.isGold = true
    },
    
    // Change
    changeGoldToNormal() {
        if (this.isRunning() || this.changeAnim) return
        if (!this.isGold) return
        this.changeAnim = true
        
        this.btnNormalToGold.active = false
        this.btnGoldToNormal.active = false

        this.goldWheelSpinBtn.active = false

        let normal = this.normalWheelNode.node
        let gold = this.goldWheelNode.node

        normal.active = true
        normal.x = -UIRoot.instance.winSize.width
        let ny = normal.y
        normal.stopAllActions()
        normal.runAction(cc.moveTo(0.5, 0, ny).easing(cce.CCEaseTypes.GetEasing(cce.CCEaseTypes.Types.easeSineInOut)))
        let gy = gold.y
        gold.stopAllActions()
        gold.runAction(cc.sequence(cc.moveTo(0.5, UIRoot.instance.winSize.width, gy).easing(cce.CCEaseTypes.GetEasing(cce.CCEaseTypes.Types.easeSineInOut)), cc.callFunc(() => {
            gold.x = 0
            gold.active = false
            this.showNormalWheelUI()
            this.changeAnim = false
        })))
    },

    changeNormalToGold() {
        if (this.isRunning() || this.changeAnim) return
        if (this.isGold) return
        this.changeAnim = true
        
        this.btnNormalToGold.active = false
        this.btnGoldToNormal.active = false

        this.normalWheelSpinBtn.active = false
        this.freeSpinDesLabel.node.scale = 0.001

        let normal = this.normalWheelNode.node
        let gold = this.goldWheelNode.node

        gold.active = true
        gold.x = UIRoot.instance.winSize.width
        let gy = gold.y
        gold.stopAllActions()
        gold.runAction(cc.moveTo(0.5, 0, gy).easing(cce.CCEaseTypes.GetEasing(cce.CCEaseTypes.Types.easeSineInOut)))
        let ny = normal.y
        normal.stopAllActions()
        normal.runAction(cc.sequence(cc.moveTo(0.5, -UIRoot.instance.winSize.width, ny).easing(cce.CCEaseTypes.GetEasing(cce.CCEaseTypes.Types.easeSineInOut)), cc.callFunc(() => {
            normal.x = 0
            normal.active = false
            this.showGoldWheelUI()
            this.changeAnim = false
        })))
    },
    
    // Complete
    onNormalSpinComplete() {
        this.updateNormalTime()

        if (Game.SUserSlot.CanGetDailyBonus()) {
            this.normalWheelSpinBtn.getComponent("EnterCloseAnim").enterAnim()
            if (Game.SUserSlot.DailyBonusDid() > 0) {
                this.freeSpinDesLabel.getComponent("EnterCloseAnim").enterAnim()
            }
        } else {
            this.changeNormalToGold()
        }
    },

    onGoldSpinComplete(){
        //this.showGoldWheel()
        this.goldWheelSpinBtn.getComponent("EnterCloseAnim").enterAnim()
    },

    hideAllWheel:function() {
        this.hidden = true

        this.normalWheelNode.stopMove()
        this.normalWheelNode.node.active = false

        this.goldWheelNode.stopMove()
        this.goldWheelNode.node.active = false

        this.normalWheelSpinBtn.active = false
        this.goldWheelSpinBtn.active = false

        this.freeSpinDesLabel.node.scale = 0.001
    },

    onNormalSpinBtnClick() {
        if (!Game.SUserSlot.CanGetDailyBonus()) return
        var self = this
        if (self.normalWheelNode.isRunning() == false) {
            this.oldCoin = Game.SUser.Coin()

            AppKit.ADWrap.ShowVideo(() => {
                let req = SR.SRDailyBonus.doDailyBonus()
                req.SetCallBack((res) => {
                    var GameMainWindow = require("GameMainWindow")
                    if (GameMainWindow.instance != null) {
                        GameMainWindow.instance.userinfo.changeCoin(self.oldCoin, self.oldCoin, 0)
                    }

                    let spinCount = GameKit.DataCache.GetData("bonus_count")
                    spinCount = spinCount || 0
                    spinCount++
                    GameKit.DataCache.SetData("bonus_count", spinCount)
                    AppKit.LogEventWrap.logEvent("CoinSpinDetail", {result:spinCount, operation:0})
                
                    self.normalWheelNode.stopAt(res.index)
                })
                req.Send()

                self.normalWheelNode.startRun(function (coinNum) {
                    self.showResult(coinNum)
                })
                self.normalWheelSpinBtn.getComponent("EnterCloseAnim").closeAnim()
                if (Game.SUserSlot.DailyBonusDid() > 0) self.freeSpinDesLabel.getComponent("EnterCloseAnim").closeAnim()
                self.moveToNear()
            }, "watchDailyBonusAd")
        }
    },

    onGoldSpinBtnClick() {
        var self = this
        if (self.goldWheelNode.isRunning() == false) {
            let payname = goldShopItemName
            if (Game.SUserSlot.IsFirstGoldBonus()) payname = goldShopItemNameFirst
            this.oldCoin = Game.SUser.Coin()
            AppKit.PaymentWrap.Pay(payname, function(ok, res) {
                if (ok) {

                    Game.SUserSlot.data.slotData.dailyBonusCount.gold = Game.SUserSlot.data.slotData.dailyBonusCount.gold || 0
                    Game.SUserSlot.data.slotData.dailyBonusCount.gold += 1

                    var GameMainWindow = require("GameMainWindow")
                    if (GameMainWindow.instance != null) {
                        GameMainWindow.instance.userinfo.changeCoin(self.oldCoin, self.oldCoin, 0)
                    }

                    let spinCount = GameKit.DataCache.GetData("bonus_count")
                    spinCount = spinCount || 0
                    spinCount++
                    GameKit.DataCache.SetData("bonus_count", spinCount)
                    AppKit.LogEventWrap.logEvent("CoinSpinDetail", {result:spinCount, operation:1})

                    setTimeout(() => {
            
                        self.goldWheelNode.stopAt(res.index)

                        self.firstGoldTip.active = false
                        this.setPayButton()
                    }, 2000)

                    self.goldWheelNode.startRun(function (coinNum) {
                        self.showResult(coinNum)
                    })
                    self.goldWheelSpinBtn.getComponent("EnterCloseAnim").closeAnim()
                    self.freeSpinDesLabel.getComponent("EnterCloseAnim").closeAnim()
                    self.moveToNear()
                }
            }.bind(this))
        }
    },

    moveToNear() {
        //this.centerNode.runAction(cc.scaleTo(3, 1.2, 1.2))
        //this.frontNode.runAction(cc.scaleTo(3, 1.45, 1.45))
    },

    moveToFar() {
        //this.centerNode.runAction(cc.scaleTo(0.4, 1, 1))
        //this.frontNode.runAction(cc.scaleTo(0.4, 1, 1))
    },

    updateFreeSpinTime(dt) {//
        if (this.freeRemainTime) {
            this.freeRemainTime = Math.max(0, Game.SUserSlot.DailyBonusRemainTime())
            this.freeSpinDesLabel.string = String.format(GameKit.i18n.t("DailyBonusFreeSpinDes"), GameKit.TimeUtil.FormatRemainTimeSimple(this.freeRemainTime))
            if (this.freeRemainTime <= 0) {
                this.freeRemainTime = 0
                this.updateNormalTime()
                if (Game.SUserSlot.DailyBonusDid() == 0) this.freeSpinDesLabel.getComponent("EnterCloseAnim").closeAnim()
            }
        }
    },

    showResult(coinNum){
        this.isShowResult = true

        this.resultCoin.string = GameKit.StringUtil.formatNumber(coinNum)
        this.resultCoin.node.active = true
        this.resultCoin.getComponent("EnterCloseAnim").enterAnim()

        this.collectBtn.active = true
        this.collectBtn.getComponent("EnterCloseAnim").enterAnim()

        this.playCoinAnim1()
        this.starAnim.playLoop("animation")
        GameKit.SoundManager.playSound(SE_coin_loop, true)
        if (this.isGold) {
            GameKit.SoundManager.playSound(SE_number_big)
        } else {
            GameKit.SoundManager.playSound(SE_number)
        }
    },

    onCollectBtnClick(){
        if (this.isShowResult) {
            this.hideResult()
            var self = this
            self.moveToFar()
            self.coinAnim2.playOnce("animation", function() {
            })    
            
            var GameMainWindow = require("GameMainWindow")
            if (GameMainWindow.instance != null) {
                this.scheduleOnce(() => {
                    GameMainWindow.instance.userinfo.changeCoin(this.oldCoin, Game.SUser.Coin(), 0.8)
                    this.isShowResult = false
                    if (!self.isGold) {
                        self.scheduleOnce(self.onNormalSpinComplete, 0.1)
                    } else {
                        self.scheduleOnce(self.onGoldSpinComplete, 0.1)
                    }
                }, 1)
            }

            GameKit.SoundManager.playSound(SE_collect)
            GameKit.SoundManager.stopSound(SE_coin_loop)

            require("AppCommentWindow").TryShow()
        }
    },

    hideResult(){
        var self = this
        self.resultCoin.getComponent("EnterCloseAnim").closeAnim(function(){
            self.resultCoin.node.active = false
        })

        this.collectBtn.getComponent("EnterCloseAnim").closeAnim()

        this.stopCoinAnim1()
        this.starAnim.stop()
        GameKit.SoundManager.stopSound(SE_coin_loop)
    },

    playCoinAnim1(){
        // this.coinAnim1.node.active = true
        this.coinAnim1.forEach(x => x.resetSystem())
    },

    stopCoinAnim1(){
        this.coinAnim1.forEach(x => x.stopSystem())
        // this.scheduleOnce(function() {
        //     this.coinAnim1.node.active = false
        // }, 1.5)
    }
});
