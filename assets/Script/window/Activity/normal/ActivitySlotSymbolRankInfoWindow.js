
cce.Window({

    properties: {
        nodes: [cc.Node],
        spDecoration: cc.Node,

        labelDes1: cc.RichText,
        labelDes2: cc.RichText,
        extra: require("SlotCollectExtra"),
        labelTimer: cc.Label,
    },

    statics: {
        windowPath: "Activity/normal/ActivitySlotSymbolRankInfoWindow",
    },

    onShow(showParams) {
        this.meta = showParams.meta
        this.metaParam = this.meta.Param()
        this.showParam = this.metaParam.__info
        this.activityId = this.meta.Id()
        
        this.symbolId = this.metaParam.symbolId || this.metaParam.showSymbolId

        //Set Nodes
        let rawNames = []
        this.nodes.forEach(x => {
            CCTools.SetNodeByParam(x, this.showParam[x.name])
            rawNames.push(x.name)
        })
        for (let name in this.showParam) {
            if (rawNames.contains(name)) continue;
            if (name == "badgeTime" || name == "oldPriceShopId") continue;
            let nnode = new cc.Node(name)
            nnode.parent = this.spDecoration
            CCTools.SetNodeByParam(nnode, this.showParam[name])
        }

        this.labelDes1.string = String.format(GameKit.i18n.t("ActivitySlotCollectRankInfoLabel1"), this.symbolId)
        this.labelDes2.string = String.format(GameKit.i18n.t("ActivitySlotCollectRankInfoLabel2"), this.symbolId)

        this.extra.Show(null, this.meta)

        this.leftTime = 0
        this.update(0)

        setTimeout(() => {
            SR.SRActivity.getUserActivity().Send()
        }, (this.meta.EndTime() - GameKit.TimeUtil.getCurrentTime()) * 1000 + 2000)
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

    close_window() {
        this.closeAnim()
    },

    callBuy() {
        if (this.childWindowChain) {
            this.clearOnCloseFunc()
            this.childWindowChain.end()
        }
        this.closeAnim(() => {UIRoot.instance.openChildWindow("ActivitySlotSymbolRankWindow", {meta: this.meta})})
    }
});