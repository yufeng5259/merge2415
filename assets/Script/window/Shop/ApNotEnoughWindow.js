
//建筑商店

cce.Window({

    statics: {
        windowPath: "Shop/ApNotEnoughWindow",
    },

    properties: {

        labelAp: cc.Label,
        labelPrice: cc.Label,

        labelWait: cc.Label,
        labelWait2: cc.Label,

        spPay: cc.Node,
        spPlay: cc.Node,

        labelOff: cc.Label,
    },

    onShow (showParams) {
        this.shopMeta = showParams.meta

        this.labelAp.string = "+" + this.shopMeta.Count().toString()

        this.labelPrice.string = this.shopMeta.PriceString()

        this.spPay.active = AppKit.PaymentWrap.PayEnabled()
        this.spPlay.active = !AppKit.PaymentWrap.PayEnabled()

        this.apRemainTime = G.GameConstance.apRecover - (Game.SUser.ApRecover() + GameKit.TimeUtil.getCurrentTime() - 1 - Game.SUser.ApRecoverLast())

        this.labelOff.string = String.format(GameKit.i18n.t("NotEnoughOff"), 100 * this.shopMeta.Off())
    },

    onClose() {
        
    },

    update (dt) {
        let cTime = GameKit.TimeUtil.getCurrentTime()
        dt = this.lastUpdateTime ? cTime - this.lastUpdateTime : dt
        this.lastUpdateTime = cTime
        
        this.apRemainTime -= dt
        if (this.apRemainTime <= 0) {
            this.closeAnim()
            return
        }
        
        let apRecoverSpins = G.GameConstance.apRecoverSpins
        if (Game.SUserStatus.IsVip()) {
            apRecoverSpins = G.GameConstance.vipApRecoverSpins
        }
        this.labelWait.string = String.format(GameKit.i18n.t("NotEnoughApWait"), apRecoverSpins, GameKit.TimeUtil.FormatRemainTimeSimple(this.apRemainTime))
        this.labelWait2.string = String.format(GameKit.i18n.t("NotEnoughApWait2"), apRecoverSpins, GameKit.TimeUtil.FormatRemainTimeSimple(this.apRemainTime))
    },

    callClose() {
        this.closeAnim()
    },

    callBuy() {
        AppKit.PaymentWrap.Pay(this.shopMeta.Name(), function(ok) {
            if (ok) {
                this.closeAnim()
                if (require("MultiplePurchaseWindow").OpenMulti()) UIRoot.instance.openChildWindow("MultiplePurchaseWindow", {meta:this.shopMeta})

                AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"spin", name: this.shopMeta.Name(), phase: 1})
            } else {
                AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"spin", name: this.shopMeta.Name(), phase: -1})
            }
        }.bind(this))

        AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"spin", name: this.shopMeta.Name(), phase: 0})
    },

});
