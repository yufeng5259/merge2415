const ContentModel = require("ContentModel")
cce.Window({
    statics: {
        windowPath: "Activity/optionalGiftPack/CardsBoomOpenWindow",
    },

    properties: {
        timeLabel:cc.Label,
    },

    onShow (showParams) {
        this.meta=showParams.meta
        this.timeLabel.active=true



        this.leftTime=0
    },
    update (dt) {
        if (this.leftTime != null) {

            let currentTime = GameKit.TimeUtil.getCurrentTime()
            this.leftTime = this.meta.EndTime() - currentTime
            this.timeLabel.string = GameKit.i18n.t("ActivityTimeleft") + " " + GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, true)
            if (this.leftTime <= 0) {
                this.leftTime = null
            }
        }
    },
    onClose() {
        
    },

    //update (dt) {},

    callClose() {
        this.closeAnim()
    },
});