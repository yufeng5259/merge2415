
cce.Window({

    statics: {
        windowPath: "VIP/VIPExtraRewardWindow",
    },

    properties: {
        spDailyItem: require("ContentModel"),
        spDailyItemParent: cc.Node,

        labelTimer: cc.Label,
    },

    onShow (showParams) {
        this.spDailyItemParent.destroyAllChildren()
        let rewards = Game.SUserStatus.VipExtraReward()
        rewards.forEach(reward => {
            let itemHandle = cc.instantiate(this.spDailyItem.node)
            itemHandle.parent = this.spDailyItemParent
            itemHandle.getComponent("ContentModel").show(reward)
        })

        this.leftTime = 0
        this.update(0)
    },

    onClose() {
    },

    update() {
        if (this.leftTime != null) {

            let currentTime = GameKit.TimeUtil.getCurrentTime()
            
            this.leftTime = Game.SUserStatus.VipExtraTime() - currentTime + Game.SUserStatus.VipExtraTimeLast()

            this.labelTimer.string = GameKit.i18n.t("ActivityTimeleft") + " " + GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, false)

            if (this.leftTime <= 0) {
                this.leftTime = null
                this.closeAnim()
            }
        }
    },

    callClose() {
        this.closeAnim()
    },

    callGo() {
        this.closeAnim()
        UIRoot.instance.openChildWindow("VIPGetWindow")
    },
});
