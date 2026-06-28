
cce.Window({

    statics: {
        windowPath: "Shop/NewPlayerPackWindow",
    },

    properties: {
        items: [require("ContentModel")],
        labelPrice: cc.Label,
        labelTime: cc.Label,
        labelOff: cc.Label,
    },

    onShow() {
        this.shopId = 505
        this.shopMeta = Meta.MetaManager.GetMeta(Meta.MetaType.Shop, this.shopId)
        this.contents = Game.Content.Merge(this.shopMeta.Content().Contents())
        this.items.forEach((x, i) => {
            x.show(this.contents[i])
        })

        this.labelPrice.string = this.shopMeta.PriceString()
        this.labelOff.string = Math.round(this.shopMeta.Off() * 100).toString() + "%"
        
        this.leftTime = Game.SUserStatus.GetNewPlayerLeftTime()
        this.update(0)

        AppKit.LogEventWrap.logEvent("window_newplayer")
    },

    update() {
        if (this.leftTime != null) {
            
            this.leftTime = Game.SUserStatus.GetNewPlayerLeftTime()

            this.labelTime.string = GameKit.i18n.t("ActivityTimeleft") + " " + GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, true)

            if (this.leftTime <= 0) {
                this.labelTime.string = ""
                this.leftTime = null
            }
        }
    },

    callBuy() {
        let shopmeta = this.shopMeta
        AppKit.PaymentWrap.Pay(shopmeta.Name(), function(ok) {
            if (ok) {
                GameKit.SoundManager.playSound("item_purchased")

                UIRoot.instance.openChildWindow("PaySuccessWindow", {from:"pack", showCallback: (wnd) => {
                    wnd.addOnCloseFunc(() => {
                        if (this.node) this.closeAnim()
                    })
                }})

                AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"pack", name: shopmeta.Name(), phase: 1})
            } else {
                AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"pack", name: shopmeta.Name(), phase: -1})
            }
        }.bind(this))

        AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"pack", name: shopmeta.Name(), phase: 0})
    },

    callCongrats() {
        UIRoot.instance.openChildWindow("CongratsWindow", {showRate:100})
    },

    close_window() {
        this.closeAnim()
    },
});