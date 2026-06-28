
cce.Window({

    statics: {
        windowPath: "Shop/CoinNotEnoughWindow",
    },

    properties: {

        labelCoin: cc.Label,
        labelPrice: cc.Label,

        spPay: cc.Node,
        spPlay: cc.Node,

        labelOff: cc.Label,
    },

    onShow (showParams) {
        this.shopMeta = showParams.meta

        this.labelCoin.string = "+" + this.shopMeta.Count().toString()

        this.labelPrice.string = this.shopMeta.PriceString()

        this.spPay.active = AppKit.PaymentWrap.PayEnabled()
        this.spPlay.active = !AppKit.PaymentWrap.PayEnabled()
        
        this.labelOff.string = String.format(GameKit.i18n.t("NotEnoughOff"), 100 * this.shopMeta.Off())
    },

    onClose() {
        
    },

    //update (dt) {},

    callClose() {
        this.closeAnim()
    },

    callBuy() {
        AppKit.PaymentWrap.Pay(this.shopMeta.Name(), function(ok) {
            if (ok) {
                GameKit.SoundManager.playSound("item_purchased")
                this.closeAnim()
                if (require("MultiplePurchaseWindow").OpenMulti()) UIRoot.instance.openChildWindow("MultiplePurchaseWindow", {meta:this.shopMeta})

                AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"coin", name: this.shopMeta.Name(), phase: 1})
            } else {
                AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"coin", name: this.shopMeta.Name(), phase: -1})
            }
        }.bind(this))

        AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"coin", name: this.shopMeta.Name(), phase: 0})
    },

    callPlay() {
        this.addOnCloseFunc(function() {
            require("GameMainWindow").instance.closeAllChildren()
            GamePlay.instance.changeScene(GamePlay.Scenes.Slot)
        })
        this.closeAnim()
    },

});
