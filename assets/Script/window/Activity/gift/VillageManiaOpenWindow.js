const ContentModel = require("ContentModel")
cce.Window({
    statics: {
        windowPath: "Activity/gift/VillageManiaOpenWindow",
    },

    properties: {
        goButton:cc.Button,
        timeLabel:cc.Label,
    },

    onShow (showParams) {
        this.meta=showParams.meta
        this.timeLabel.active=true
        this.goButton.interactable=true



        this.leftTime=0
    },
    update (dt) {
        if (this.leftTime != null) {

            let currentTime = GameKit.TimeUtil.getCurrentTime()
            this.leftTime = this.meta.EndTime() - currentTime
            this.timeLabel.string = GameKit.i18n.t("ActivityTimeleft") + " " + GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, false)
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

    callGo() {
        if (this.childWindowChain) {
            this.clearOnCloseFunc()
            this.childWindowChain.end()
        }
        this.closeAnim(() => {GamePlay.instance.changeScene(GamePlay.Scenes.Village, () => { Logs.Warning("VillageManiaOpenWindow:47 callGo") })})
        
    },
});