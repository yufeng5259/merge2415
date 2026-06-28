
cce.Window({

    properties: {
        spClose: cc.Node,
        spButton: cc.Node,
        spBg: cc.Sprite,

        labelTimer: cc.Label,
        labelButton: cc.Label,

        labelMessage: cc.RichText,
        labelMessageShadow: cc.RichText,
    },

    statics: {
        windowPath: "Activity/ActivityDaysSaleWindow",
    },

    onShow(showParams) {
        this.meta = showParams.meta
        this.metaParam = this.meta.Param()

        CCTools.SetNodeByParam(this.spClose, this.metaParam.close)

        CCTools.SetNodeByParam(this.labelButton, this.metaParam.labelButton)
        CCTools.SetNodeByParam(this.spButton, this.metaParam.button)

        CCTools.SetNodeByParam(this.labelTimer, this.metaParam.timer)
        CCTools.SetNodeByParam(this.labelMessage, this.metaParam.message)
        CCTools.SetNodeByParam(this.labelMessageShadow, this.metaParam.message_shadow)

        let img = this.meta.Image()
        if (img.startsWith("http")) {
            cce.loaderLoad({url: img, type: "png"}, function (err, v) {
                if (err != null) { Logs.Warning(err); return }
                if (!this.spBg || !this.node) return
                this.spBg.spriteFrame = new cc.SpriteFrame(v)
            }.bind(this))
        } else {
            let resName = 'res/Activity/images/' + img
            cce.loadRes(resName, cc.SpriteFrame, function (err, v) {
                if (err != null) { Logs.Warning(err); return }
                if (!this.spBg || !this.node) return
                this.spBg.spriteFrame = v
            }.bind(this))
        }

        this.leftTime = 0
        this.update(0)
    },

    update() {
        if (this.leftTime != null) {

            let currentTime = GameKit.TimeUtil.getCurrentTime()
            
            this.leftTime = this.meta.EndTime() - currentTime

            this.labelTimer.string = GameKit.i18n.t("ActivityTimeleft") + " " + GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, false)

            if (this.leftTime <= 0) {
                this.leftTime = null
            }
        }
    },

    close_window() {
        this.closeAnim()
    },

    callBuy() {
        if (this.childWindowChain) {
            this.clearOnCloseFunc()
            this.childWindowChain.end()
        }
        this.closeAnim(() => {
            UIRoot.instance.openChildWindow("ShopWindow")

            AppKit.LogEventWrap.logEvent("openshop_activitysale")
        })
    }
});