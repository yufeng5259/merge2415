
var MultipleList = [4,3,2,8,3,4,2,5,4,3,2,8,3,5,2,10]
var MultiplePurchaseWindow = cce.Window({

    statics: {
        windowPath: "Shop/MultiplePurchaseWindow",
    },

    properties: {
        spWheel: cc.Node,
        labelTimesItem: cc.Node,

        labelDesPay: cc.Label,

        spLabel: cc.Node,
        btnSpin: cc.Node,

        spResultClick: cc.Node,
        spResult: cc.Node,
        labelResult: cc.Label,
        animRibbon: cc.Node,
    },

    onShow (showParams) {
        this.meta = showParams.meta

        this.labelDesPay.string = String.format(GameKit.i18n.t("MultiplePurchaseDes3"), this.meta.PriceString())

        this.indexRotation = {}

        for (let i = 0; i < MultipleList.length; i++) {
            let labelItem = cc.instantiate(this.labelTimesItem)
            labelItem.active = true
            labelItem.parent = this.labelTimesItem.parent;labelItem.x=0;labelItem.y=0
            labelItem.rotation = (0.5 + i) * -22.5
            labelItem.getComponent(cc.Label).string = GameKit.i18n.t("multiplyx") + MultipleList[i]

            this.indexRotation[i] = {min: i * 22.5 + 5, max: (i+1) * 22.5 - 5}
        }

        this.spinTimes = 0
        this.w_rot = 0
        
        GameKit.BackKeyManager.registerBackEvent(() => {
            this.callClose()
        })
    },

    onClose() {
        GameKit.BackKeyManager.unregisterBackEvent()
    },

    update (dt) {
        this.updateWheel(dt)
    },

    callClose() {
        if (this.w_spining) return
        this.closeAnim()
    },

    callSpin() {
        if (this.w_spining) return

        this.spResult.runAction(cc.scaleTo(0.3, 0.001, 0.001))

        GameKit.DataCache.SetData("MultiplePurchase", true)
        AppKit.PaymentWrap.Pay(this.meta.Name(), function(ok, res) {
            if (ok) {
                this.spinTimes++
                this.spLabel.runAction(cc.scaleTo(0.3, 0.001, 0.001))
                this.btnSpin.runAction(cc.scaleTo(0.3, 0.001, 0.001))

                GameKit.SoundManager.playSound("item_purchased")

                this.times = res.times || 1
                let index = -1
                let start = G.getRandomInt(0, MultipleList.length)
                while (index < 0) {
                    if (start < 0) {
                        index = 2
                        break
                    }
                    index = MultipleList.indexOf(this.times, start)
                    start--
                }

                this.ShowWheel(index)

                AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"multi", name: this.meta.Name(), phase: 1})
            } else {
                AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"multi", name: this.meta.Name(), phase: -1})
            }
        }.bind(this))

        AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"multi", name: this.meta.Name(), phase: 0})
    },

    //Wheel
    ShowWheel(index) {
        this.w_targetRot = G.getRandomFloat(this.indexRotation[index].min, this.indexRotation[index].max) + 6 * 360
        this.StartWheel()
    },
    updateWheel(dt) {
        if (!this.w_spining) return
        if (this.w_rot >= this.w_targetRot - 6) {
            this.speed = Math.max(2, this.speed - 5 * dt)
        } else if (this.w_rot >= this.w_targetRot - 18) {
            this.speed = Math.max(3, this.speed - 1 * dt)
        } else if (this.w_rot >= this.w_targetRot - 1200) {
            this.speed = (this.w_targetRot - this.w_rot) / 2
        } else {
            this.speed += dt * 450
            if (this.speed > 600) this.speed = 600
        }

        this.w_rot += this.speed * dt
        if (this.w_rot >= this.w_targetRot) {
            this.w_rot = this.w_targetRot
            this.StopWheel()
        }
        this.spWheel.rotation = this.w_rot % 360
        
        let soundCount = Math.floor(this.w_rot / 45)
        if (soundCount > this.soundCount) {
            GameKit.SoundManager.playSound("multi_spin")
            this.soundCount = soundCount
        }
    },
    StartWheel() {
        this.w_spining = true
        this.speed = 0
        this.w_rot %= 360
        this.soundCount = Math.floor(this.w_rot / 50) - 1
    },
    StopWheel() {
        this.w_spining = false
        this.speed = 0

        if (this.times > 1) {
            let ar = cc.instantiate(this.animRibbon)
            ar.active = true
            ar.parent = this.animRibbon.parent;ar.x=this.animRibbon.x;ar.y=this.animRibbon.y
        }

        if (this.times > 1) {
            this.spResult.runAction(cc.scaleTo(0.3, 1, 1))
            GameKit.SoundManager.playSound("multi_spin_over")
        }
        else GameKit.SoundManager.playSound("chest_card")
        this.labelResult.string = GameKit.i18n.t("multiplyX") + this.times
        if (this.spinTimes < G.GameConstance.multiPurchaseMaxUse) {
            this.spLabel.runAction(cc.scaleTo(0.3, 1, 1))
            this.btnSpin.runAction(cc.scaleTo(0.3, 1, 1))
        }
    },

    closeResult() {

        this.spResult.runAction(cc.scaleTo(0.3, 0.001, 0.001))

        if (this.spinTimes >= G.GameConstance.multiPurchaseMaxUse) {
            this.scheduleOnce(() => {
                this.closeAnim()
            }, 0.5)
        }
    },

});

MultiplePurchaseWindow.OpenMulti = function() {
    let activities = Game.ActivityManager.GetAllActiveActivityList()
    for (let i = 0; i < activities.length; i++) {
        let meta = activities[i]
        if (meta.Type() === Meta.ActivityMeta.Types.Pay && meta.SubType() === Meta.ActivityMeta.SubTypes.Lucky10) return true
    }

    return false
}
