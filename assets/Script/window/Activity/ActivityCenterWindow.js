
cce.Window({

    properties: {
        tab_node_array: require('UITabContainer'),
        tab_scv: require("ScrollViewTool"),

        page_image: cc.Sprite,
        page_labelTime: cc.Label,
        page_help: require("HelpButton"),
        page_name: cc.Label,
        page_des: cc.Label,
        page_extra: cc.Node,
    },

    statics: {
        windowPath: "Activity/ActivityCenterWindow",
    },

    onShow(showParams) {
        this.node.position = cc.Vec2.ZERO

        this.activities = Game.ActivityManager.GetActiveGameActivities()
        this.activities = this.activities.filter(meta => meta.Param().showInCenter !== false)
        


        let GoldTradeMeta = Game.ActivityManager.GetActiveOtherActivityByType(Meta.ActivityMeta.SubTypes.GoldTrade)
        if (GoldTradeMeta) this.activities.push(GoldTradeMeta)

        let HugeSpinsMeta = Game.ActivityManager.GetActiveOtherActivityByType(Meta.ActivityMeta.SubTypes.HugeSpins)
        if (HugeSpinsMeta) this.activities.push(HugeSpinsMeta)


        
        this.activities.sort((a,b) => {

            //return a.Activity_sorting()-b.Activity_sorting();
            return Meta.ActivityMeta.GameSubTypesOrder[a.Type() * 100 + a.SubType()] - Meta.ActivityMeta.GameSubTypesOrder[b.Type() * 100 + b.SubType()]
        })

        let ids = []
        this.leftTimeList = []
        this.activities.forEach((meta, index) => {
            ids.push(meta.Id())
        })
        this.tab_scv.setItem(ids, (index, id , node) => {
            let meta = this.activities[index]

            let img = meta.Icon()
            if (img.startsWith("http")) {
                cce.loaderLoad({url: img, type: "png"}, function (err, v) {
                    if (err != null) { Logs.Warning(err); return }
                    if (!node || !this.node) return
                    let spf = new cc.SpriteFrame(v)
                    GameKit.ControllerTable.GetComponent(node, "icon1", cc.Sprite).spriteFrame = spf
                    //GameKit.ControllerTable.GetComponent(node, "icon2", cc.Sprite).spriteFrame = spf
                }.bind(this))
            } else {
                let resName = 'res/Activity/icons/' + img
                cce.loadRes(resName, cc.SpriteFrame, function (err, v) {
                    if (err != null) { Logs.Warning(err); return }
                    if (!node || !this.node) return
                    GameKit.ControllerTable.GetComponent(node, "icon1", cc.Sprite).spriteFrame = v
                    //GameKit.ControllerTable.GetComponent(node, "icon2", cc.Sprite).spriteFrame = v
                }.bind(this))
            }

            let btn = GameKit.ControllerTable.GetNode(node, "btn")
            btn.on("click", () => {
                this.click_Go(meta)
            }, this)
            
            this.updateBadge(index, node)

            let spTimer = GameKit.ControllerTable.GetNode(node, "spTimer")
            let labelTimer = GameKit.ControllerTable.GetComponent(node, "labelTimer", cc.Label)
            this.leftTimeList.push({meta:meta, labelTimer:labelTimer})

            spTimer.active = true
        }, {noLazy:true})


        AppKit.LogEventWrap.logEvent("window_activitycenter")
    },

    update(dt) {
        this.updateTime(dt)
    },

    close_window() {
        this.closeAnim()
    },

    updateTime(dt) {
        let cTime = GameKit.TimeUtil.getCurrentTime()
        dt = this.lastUpdateTime ? cTime - this.lastUpdateTime : dt
        this.lastUpdateTime = cTime
        
        this.leftTimeList.forEach(x => {
            let leftTime = x.meta.EndTime() - cTime
            if (leftTime <= 0) leftTime = 0
            x.labelTimer.string = String.format(GameKit.i18n.t("ActivityCenterTime2"), GameKit.TimeUtil.FormatRemainTimeSimple(leftTime, false))
        })
        if (this.leftTime != null) {
            this.leftTime -= dt
            if (this.leftTime <= 0) this.leftTime = 0
            this.page_labelTime
        }
    },

    click_Go(meta) {
        //let meta = this.activities[this.activityIndex]
        if (!meta.IsActive()) {
            DialogWindow.Show(GameKit.i18n.t("ActivityCenterTimeEnd"), nullFunction)
            return
        }
        let icon_goto = meta.IconGoto()
        if (icon_goto == "panel") {
            this.closeAnim(() => {UIRoot.instance.openChildWindow(meta.Panel(), {meta: meta})})
        } else if (icon_goto == "slot") {
            this.closeAnim(() => {GamePlay.instance.changeScene(GamePlay.Scenes.Slot)})
        } else if (icon_goto == "village") {
            this.closeAnim(() => {GamePlay.instance.changeScene(GamePlay.Scenes.Village)})
        } else if (icon_goto == "window") {
            this.closeAnim(() => {require(meta.Panel()).Show(meta)})
        } else {
            this.closeAnim(() => {UIRoot.instance.openChildWindow(icon_goto, {meta: meta})})
        }
    },

    updateBadge(index, tab) {
        let meta = this.activities[index]
        GameKit.ControllerTable.GetNode(tab, "badge").active = Game.SUserActivity.GetGameActivityBadgeStateByType(meta.SubType())
    },
});
