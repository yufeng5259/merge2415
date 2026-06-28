
cce.Window({

    properties: {
        nodes: [cc.Node],
        spDecoration: cc.Node,

        spBg: cc.Sprite,

        labelDes1: cc.RichText,
        labelDes2: cc.RichText,
        extra: require("SlotCollectExtra"),
        labelTimer: cc.Label,
        addItem:require("ActivityAttackMasterAdd"),
        barNode:cc.Node,
        barTiaoNode:cc.Node,
    },

    statics: {
        windowPath: "Activity/normal/ActivitySlotSymbolShowWindow",
    },

    onShow(showParams) {
        this.meta = showParams.meta
        this.metaParam = this.meta.Param()
        this.userdata = Game.SUserActivity.GetActivityData(this.meta.Id())

        this.symbolId = this.metaParam.symbolId || this.metaParam.showSymbolId
       

        //Set Nodes
        let rawNames = []
        this.nodes.forEach(x => {
            CCTools.SetNodeByParam(x, this.metaParam[x.name])
            rawNames.push(x.name)
        })
        for (let name in this.metaParam) {
            if (rawNames.contains(name)) continue;
            if (name == "badgeTime" || name == "oldPriceShopId") continue;
            let nnode = new cc.Node(name)
            nnode.parent = this.spDecoration
            CCTools.SetNodeByParam(nnode, this.metaParam[name])
        }

        // Set Image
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

        this.activityId = this.meta.Id()
        this.userdata = Game.SUserActivity.GetActivityData(this.activityId)

        let currentId = this.userdata.currentId || 1
        let currentNeed = Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollect, currentId)
        let currentGetLimt =Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollectLimitedReward, currentId));
        let currentLimtTime = this.userdata.limitedTime||0
        let limtTime = currentLimtTime-GameKit.TimeUtil.getCurrentTime()
        this.labelDes1.string = String.format(GameKit.i18n.t("ActivitySlotCollectLabel1"), currentNeed, this.symbolId)
        this.labelDes2.string = String.format(GameKit.i18n.t("ActivitySlotCollectLabel2"), this.symbolId)

        this.extra.Show(null, this.meta)

        if(currentGetLimt&&limtTime>0){
            this.barNode.x = 0;
            this.addItem.setAttackMeta(this.meta)
        }else{
            // this.barNode.x = -(cc.winSize.width-this.barTiaoNode.width)/2-30;
            this.barNode.x = 45;
            this.addItem.setAttackMeta(this.meta)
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
        if (this.childWindowChain) {
            this.closeAnim()
            return
        }
        this.closeAnim(() => {GamePlay.instance.changeScene(GamePlay.Scenes.Slot)})
    }
});