
cce.Window({

    statics: {
        windowPath: "Shop/FirstPurchaseWindow",
    },

    properties: {
        icon1:cc.Sprite,
        num1:cc.Label,
        icon2:cc.Sprite,
        num2:cc.Label,
        icon3:cc.Sprite,
        num3:cc.Label,
    },

    onShow() {
        let rewards = Game.Content.Merge(Game.Content.FromStrings(G.GameConstance.firstPurchaseReward))

        rewards[0].Icon(this.icon1)
        this.num1.string = this.formatNum(rewards[0].Count())
        this.icon1.node.on("click", function() {
            UIRoot.instance.openChildWindow("ContentDesWindow", {content: rewards[0]})
        }.bind(this), this)

        rewards[1].Icon(this.icon2)
        this.num2.string = this.formatNum(rewards[1].Count())
        this.icon2.node.on("click", function() {
            UIRoot.instance.openChildWindow("ContentDesWindow", {content: rewards[1]})
        }.bind(this), this)

        rewards[2].Icon(this.icon3)
        this.num3.string = this.formatNum(rewards[2].Count())
        this.icon3.node.on("click", function() {
            UIRoot.instance.openChildWindow("ContentDesWindow", {content: rewards[2]})
        }.bind(this), this)

        AppKit.LogEventWrap.logEvent("window_firstpurchase")
    },

    formatNum(num) {
        if (num < 1000) {
            return GameKit.i18n.t("multiplyx") + num.toString()
        }
        return BigNumber.format(num)
    },

    callBuy() {
        this.closeAnim(() => {
            UIRoot.instance.openChildWindow("ShopWindow")

            AppKit.LogEventWrap.logEvent("openshop_firstpurchase")
        })
    },

    close_window() {
        this.closeAnim()
    },
});