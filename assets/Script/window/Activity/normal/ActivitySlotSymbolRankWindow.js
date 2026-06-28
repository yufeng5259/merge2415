
cce.Window({

    properties: {
        spTitle: cc.Node,
        labelTimer: cc.Label,

        svt: require("ScrollViewTool"),
        spItemSelf: cc.Node,

        cup_sf_array: [cc.SpriteFrame],

        labelGetJoin: cc.Node,
        spGetJoinSymbol: cc.Sprite,

        labelDes2: cc.RichText,
        infoModel: cc.Node,
        infoPanel: require("SlotCollectExtra"),

        rankBar:require("ActivitySlotSymbolRankBar"),
    },

    statics: {
        windowPath: "Activity/normal/ActivitySlotSymbolRankWindow",
    },

    onShow(showParams) {
        this.meta = showParams.meta
        this.data = Game.SUserActivity.GetSymbolRankData() // {activityId:111, rank:{1:{name:"11",avatar:"22",isVip:false,score:20},...}, updateTime:G.getCurrentTime(), collect:false}

        if (this.meta == null && this.data.activityId) {
            this.meta = Game.ActivityManager.GetMeta(this.data.activityId)
        }
        if (this.meta && this.data.activityId != this.meta.Id()) {
            this.data = {activityId:this.meta.Id(), rank:{}, updateTime:GameKit.TimeUtil.getCurrentTime(), collect:false}
        }
        /*if (this.meta == null) {
            setTimeout(() => {this.close()}, 10)
            return
        }*/

        if ((this.meta == null || !this.meta.IsActive()) && !this.data.collect) {
            setTimeout(() => {
                this.close()
                SR.SRActivity.getUserActivity().Send()
            }, 10)
            return
        }

        if (this.meta) {
            this.metaParam = this.meta.Param()
            this.showParam = this.metaParam.__info
            CCTools.SetNodeByParam(this.spTitle, this.showParam.title)

            this.symbolId = this.metaParam.symbolId || this.metaParam.showSymbolId
        } else {
            this.symbolId = this.data.symbolId
        }

        if ((this.meta == null || !this.meta.IsActive()) && this.data.collect) {
            this.set_over()
            this.showOver = true
        } else if (this.data == null || this.data.activityId == null || this.data.activityId != this.meta.Id() || this.data.rank == null || Object.keys(this.data.rank).length == 0) {
            this.set_join()
            this.rankBar.setMeta(this.meta,this.data)
            this.showJoin = true
        } else {
            if (GameKit.TimeUtil.getCurrentTime() - this.data.updateTime > GameKit.TimeUtil.MinuteInSecond*10) {
                let req = SR.SRActivity.getUserActivity()
                req.SetCallBack(() => {
                    this.data = Game.SUserActivity.GetSymbolRankData()
                    this.set_svt()
                })
                req.Send()
            } else {
                this.set_svt()
            }
        }

        this.labelDes2.string = String.format(GameKit.i18n.t("ActivitySlotCollectRankInfoLabel2"), this.symbolId)
        if (this.meta) this.infoPanel.Show(null, this.meta)
        
        this.leftTime = 0
        this.update(0)
    },

    onClose() {
        
    },

    update() {
        if (this.leftTime != null) {

            let currentTime = GameKit.TimeUtil.getCurrentTime()
            this.leftTime = 0
            
            if (this.meta) this.leftTime = this.meta.EndTime() - currentTime

            this.labelTimer.string = GameKit.i18n.t("ActivityTimeleft") + " " + GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, true)

            if (!this.showJoin && !this.showOver && !this.refreshing && (GameKit.TimeUtil.getCurrentTime() - this.data.updateTime > 605 || this.leftTime <= 0)) {
                let req = SR.SRActivity.getUserActivity()
                req.SetCallBack(() => {
                    this.data = Game.SUserActivity.GetSymbolRankData()
                    this.set_svt()
                    this.refreshing = false
                })
                req.Send()
                this.refreshing = true
            }

            if (this.leftTime <= 0) {
                this.labelTimer.string = GameKit.i18n.t("ActivityCenterTimeEnd")
                this.leftTime = null
            }
        }
    },

    close_window() {
        this.closeAnim()
    },

    set_user_item(index, id, itemHandle) {
        let userinfo = GameKit.ControllerTable.GetNode(itemHandle, "userinfo").getComponent("UserInfoModel")
        let cup = GameKit.ControllerTable.GetNode(itemHandle, "cup").getComponent(cc.Sprite)
        let index_label = GameKit.ControllerTable.GetNode(itemHandle, "index_label").getComponent(cc.Label)
        let avatar = GameKit.ControllerTable.GetNode(itemHandle, "avatar").getComponent(cc.Sprite)
        let name = GameKit.ControllerTable.GetNode(itemHandle, "name").getComponent(cc.Label)
        let level_label = GameKit.ControllerTable.GetNode(itemHandle, "level_label").getComponent(cc.Label)
        let bgSelf = GameKit.ControllerTable.GetNode(itemHandle, "bgSelf")
        this.item1 = GameKit.ControllerTable.GetComponent(itemHandle, "item1", "ContentModel")
        this.item2 = GameKit.ControllerTable.GetComponent(itemHandle, "item2", "ContentModel")
        this.item3 = GameKit.ControllerTable.GetComponent(itemHandle, "item3", "ContentModel")
        let symbol = GameKit.ControllerTable.GetComponent(itemHandle, "symbol", cc.Sprite)

        let rank = index + 1
        let data = this.data.rank[id]

        if (id == Game.SUser.UserId()) userinfo.show(Game.SUser)
        else userinfo.show(new Game.User().updateData(data))

        if (rank < 4) {
            cup.node.active = true
            cup.spriteFrame = this.cup_sf_array[index]
            index_label.node.active = false
        } else {
            cup.node.active = false
            index_label.node.active = true
            index_label.string = rank.toString()
        }
        
        bgSelf.active = id == Game.SUser.UserId()

        level_label.string = data.score.toString()
        symbol.spriteFrame = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.SlotSymbol, this.symbolId.toString())
        require("fixedSizeRatio").fitByHeight(symbol)

        this.item1.clear()
        this.item2.clear()
        this.item3.clear()
        if (index < 50) {
            let rewards =  Game.Content.FromStrings(Meta.RankRewardMeta.GetShootRewards(rank))||[];
            // let rewards = Game.Content.FromStrings(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollectRankReward, rank))
            for (let index = 0; index < rewards.length; index++) {
                const element = rewards[index];
                this["item"+(index+1)].show(element);
            }
            // item1.show(rewards[0])
            // item2.show(rewards[1])
            // item3.show(rewards[2])
        }
    },

    set_svt() {
        this.rankBar.setMeta(this.meta,this.data)
        let uids = Object.keys(this.data.rank)
        uids.sort((a,b) => {
            return this.data.rank[b].score - this.data.rank[a].score
        })

        this.svt.setItem(uids, (index, id, itemHandle) => {
            this.set_user_item(index, id, itemHandle)
        })

        this.selfRank = uids.indexOf(Game.SUser.UserId().toString())
        this.set_user_item(this.selfRank, Game.SUser.UserId(), this.spItemSelf)

        this.onScroll()
    },

    set_join() {
        this.spItemSelf.active = true
        let userinfo = GameKit.ControllerTable.GetNode(this.spItemSelf, "userinfo").getComponent("UserInfoModel")
        let label_getjoin = GameKit.ControllerTable.GetComponent(this.spItemSelf, "label_getjoin", cc.RichText)
        let level_label = GameKit.ControllerTable.GetNode(this.spItemSelf, "level_label")
        userinfo.show(Game.SUser)
        label_getjoin.node.active = true
        label_getjoin.string = String.format(GameKit.i18n.t("ActivitySlotCollectRankGetJoin"), this.symbolId)
        level_label.parent.active = false

        this.labelGetJoin.active = true
        this.spGetJoinSymbol.spriteFrame = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.SlotSymbol, this.symbolId.toString())
        require("fixedSizeRatio").fitByHeight(this.spGetJoinSymbol)
    },

    set_over() {
        this.set_svt()
        this.svt.DirectToIndex(this.selfRank)
        this.onScroll()
    },

    onScroll() {
        if (this.selfRank >= 0) {
            this.spItemSelf.active = this.spItemSelf.y > this.svt.scrollView.content.y + this.svt.scrollView.content.parent.y - this.selfRank * this.svt.itemSize
        }
    },

    callInfo() {
        if (this.showOver && !this.meta) return
        this.infoPanel.node.active = true
        this.infoPanel.node.scale = 0.001
        this.infoPanel.node.runAction(cc.scaleTo(0.2,1,1))
        this.infoModel.active = true
    },
    callInfoHide() {
        this.infoPanel.node.runAction(cc.sequence(cc.scaleTo(0.2,0.001,0.001), cc.callFunc(() => {
            this.infoPanel.node.active = false
            this.infoModel.active = false
        })))
    },
});