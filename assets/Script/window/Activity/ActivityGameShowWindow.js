
cce.Window({

    properties: {

        nodes: [cc.Node],

        spBg: cc.Sprite,
        labelTimer: cc.Label,

        spDecoration: cc.Node,

    },

    statics: {
        windowPath: "Activity/ActivityGameShowWindow",
    },

    onShow(showParams) {
        this.meta = showParams.meta
        this.metaParam = this.meta.Param()
        
        let rawNames = []
        this.nodes.forEach(x => {
            CCTools.SetNodeByParam(x, this.metaParam[x.name])
            rawNames.push(x.name)
        })
        for (let name in this.metaParam) {
            if (rawNames.contains(name)) continue;
            if (name == "badgeTime" || name == "oldPriceShopId" || name.startsWith("__")) continue;
            let nnode = new cc.Node(name)
            nnode.parent = this.spDecoration
            CCTools.SetNodeByParam(nnode, this.metaParam[name])
        }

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

    onClose() {
        cce.releaseSpriteFrame(this.spBg)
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

    close_window() {
        this.closeAnim()
    },

    callBuy() {
        let meta = this.meta

        //SlotCollectRank
        if (meta.SubType() == Meta.ActivityMeta.SubTypes.SlotCollectRank) {
            if (this.childWindowChain) {
                this.closeAnim()
                return
            }
        }

        if (this.childWindowChain) {
            this.clearOnCloseFunc()
            this.childWindowChain.end()
        }
        if (!meta.IsActive()) {
            this.closeAnim(() => {
                DialogWindow.Show(GameKit.i18n.t("ActivityCenterTimeEnd"), nullFunction)
            })
            return
        }

        let icon_goto = meta.IconGoto()
        if (icon_goto == "panel") {
            if (meta.Panel() == "ActivityGameShowWindow") this.closeAnim()
            else this.closeAnim(() => {UIRoot.instance.openChildWindow(meta.Panel(), {meta: meta})})
        } else if (icon_goto == "slot") {
            this.closeAnim(() => {GamePlay.instance.changeScene(GamePlay.Scenes.Slot)})
        } else if (icon_goto == "village") {
            this.closeAnim(() => {GamePlay.instance.changeScene(GamePlay.Scenes.Village)})
        } else if (icon_goto == "window") {
            this.closeAnim(() => {require(meta.Panel()).Show(meta)})
        } else {
            this.closeAnim(() => {UIRoot.instance.openChildWindow(icon_goto, {meta: meta})})
        }
    }
});
