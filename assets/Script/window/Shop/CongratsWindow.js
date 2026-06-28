
cce.Window({

    statics: {
        windowPath: "Shop/CongratsWindow",
    },

    properties: {
        labelMessage: cc.RichText,
        labelRate: cc.Label,
        labelTimer: cc.Label,

        spGet: cc.Node,
        spBtn: cc.Node,
    },

    onShow (showParams) {
        this.showRate = showParams.showRate
        this.rate = Game.SUserStatus.DoubleTicketRate() * 100
        if (this.showRate) {
            this.rate = this.showRate
            this.spGet.active = false
            this.spBtn.active = false
            this.labelMessage.node.y += 30
        }

        this.labelMessage.string = String.format(GameKit.i18n.t("NewPlayerCongratsDes2"), this.rate)
        this.labelRate.string = "" + this.rate + "%"
        
        this.leftTime = 0
        this.update(0)
    },

    onClose() {
        
    },

    update() {
        if (this.leftTime != null) {

            let currentTime = GameKit.TimeUtil.getCurrentTime()
            
            this.leftTime = Game.SUserStatus.DoubleTicketTime() - currentTime

            this.labelTimer.string = GameKit.i18n.t("ActivityTimeleft") + " " + GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, false)

            if (this.leftTime <= 0) {
                this.leftTime = null
                if (this.showRate) this.labelTimer.string = ""
                else this.closeAnim()
            }
        }
    },

    callClose() {
        this.closeAnim()
    },

    callGo() {
        let m = Game.ActivityManager.GetActiveShopActivityByType(Meta.ActivityMeta.SubTypes.SalePack)
        this.closeAnim(() => {
            if (m) UIRoot.instance.openChildWindow("ActivitySalePackWindow", {meta:m})
        })
    },

});
