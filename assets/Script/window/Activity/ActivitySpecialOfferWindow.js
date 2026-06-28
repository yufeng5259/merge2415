
cce.Window({

    properties: {
        labelTimer: cc.Label,
        labelCoin: cc.Label,
        labelSpin: cc.Label,
        labelOff: cc.Label,
        labelPrice: cc.Label,
    },

    statics: {
        windowPath: "Activity/ActivitySpecialOfferWindow",
    },

    onShow(showParams) {
        this.meta = showParams.meta

        this.shopMeta = Meta.MetaManager.GetMeta(Meta.MetaType.Shop, this.meta.ShopId())
        let contents = this.shopMeta.Content().Contents()

        contents.forEach(x => {
            if (x.Type() === Game.Content.Types.Ap) {
                this.labelSpin.string = String.format(GameKit.i18n.t("ActivitySpecialOfferSpin"), x.Count())
            } else if (x.Type() === Game.Content.Types.Coin) {
                this.labelCoin.string = String.format(GameKit.i18n.t("ActivitySpecialOfferCoin"), BigNumber.format(x.Count()))
            }
        })

        this.labelOff.string = String.format(GameKit.i18n.t("OffText"), Math.round(this.shopMeta.Off() * 100))
        this.labelPrice.string = this.shopMeta.PriceString()

        this.leftTime = 0
        this.update(0)
    },

    update() {
        if (this.leftTime != null) {

            let currentTime = GameKit.TimeUtil.getCurrentTime()
            this.leftTime = 0

            this.leftTime = this.meta.UserTime() - currentTime + Game.ActivityManager.GetLocalData()[this.meta.Id()].startTime

            this.labelTimer.string = GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, false)

            if (this.leftTime <= 0) {
                this.leftTime = null
            }
        }
    },

    close_window() {
        this.closeAnim()
    },

    callBuy() {
        AppKit.PaymentWrap.Pay(this.shopMeta.Name(), function(ok) {
            if (ok) {
                this.closeAnim()
                Game.ActivityManager.disableLocalActivity(this.meta.Id())

                UIRoot.instance.openChildWindow("PaySuccessWindow", {from:"pack"})

                GameKit.SoundManager.playSound("item_purchased")

                AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"pack", name: this.shopMeta.Name(), phase: 1})
            } else {
                AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"pack", name: this.shopMeta.Name(), phase: -1})
            }
        }.bind(this))

        AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"pack", name: this.shopMeta.Name(), phase: 0})
    }
});