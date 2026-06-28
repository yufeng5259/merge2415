
cce.Window({

    statics: {
        windowPath: "Card/CardCrazySetWindow",
    },

    properties: {
        labelDes: cc.RichText,
        labelTimer: cc.Label,
    },

    onShow (showParams) {
        this.meta = showParams.meta
        this.metaParam = this.meta.Param()

        this.labelDes.string = String.format(GameKit.i18n.t("CardCrazySetDes"), this.metaParam.rate)
        
        this.leftTime = 0
        this.update(0)
    },

    onClose() {
        
    },

    update() {
        if (this.leftTime != null) {

            let currentTime = GameKit.TimeUtil.getCurrentTime()
            this.leftTime = 0
            
            this.leftTime = this.meta.EndTime() - currentTime

            this.labelTimer.string = GameKit.i18n.t("ActivityTimeleft") + " " + GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, true)

            if (this.leftTime <= 0) {
                this.leftTime = null
            }
        }
    },

    callClose() {
        this.closeAnim()
    },

    callGo() {
        if (UIRoot.instance.GetWindow("CardAllSetWindow")) {
            this.closeAnim()
        } else {
            this.closeAnim(() => {
                UIRoot.instance.openChildWindow("CardAllSetWindow")
            })
        }
        
    },

});
