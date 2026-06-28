
cce.Window({

    properties: {
        nodes: [cc.Node],
        
        spWin: cc.Node,
        spLose: cc.Node,

        userinfo: require("UserInfoModel"),
        labelRank: cc.Label,

        spDailyItem: require("ContentModel"),
        spDailyItemParent: cc.Node,
    },

    statics: {
        windowPath: "Activity/normal/ActivitySlotSymbolRankRewardWindow",
    },

    onShow(showParams) {
        this.meta = showParams.meta
        this.userdata = Game.SUserActivity.GetSymbolRankData()
        if (this.meta == null) {
            if (this.userdata.activityId) this.meta = Game.ActivityManager.GetMeta(this.userdata.activityId)
        }
        if (this.meta) {
            this.metaParam = this.meta.Param()
            this.showParam = this.metaParam.__info

            //Set Nodes
            this.nodes.forEach(x => {
                CCTools.SetNodeByParam(x, this.showParam[x.name])
            })
        }

        let addAps = 0
        let addCoins = 0

        let uids = Object.keys(this.userdata.rank)
        uids.sort((a,b) => {
            return this.userdata.rank[b].score - this.userdata.rank[a].score
        })
        let selfRank = uids.indexOf(Game.SUser.UserId().toString())
        ////////////////////////////////这里需要修改////////////////////////////////////////////////
        let rewards =  Game.Content.FromStrings(Meta.RankRewardMeta.GetShootRewards(selfRank+1))||[];
        // let rewards = Meta.ActivityParamsMeta.GetValue("slotCollectRankReward", selfRank+1)
        rewards = Game.Content.Merge(rewards)
        rewards.forEach(reward => {
            let itemHandle = cc.instantiate(this.spDailyItem.node)
            itemHandle.parent = this.spDailyItemParent
            itemHandle.getComponent("ContentModel").show(reward)
            if (reward.Type() == Game.Content.Types.Ap) {
                addAps += reward.Count()
            } else if (reward.Type() == Game.Content.Types.Coin) {
                addCoins += reward.Count()
            }
        })        
        this.spDailyItem.node.active = false

        if (selfRank < 50) {
            this.spWin.active = true
            this.spLose.active = false

            this.userinfo.show(Game.SUser)
            this.labelRank.string = (selfRank+1).toString()
        } else {
            this.spWin.active = false
            this.spLose.active = true
        }

        let randomPack = GameKit.DataCache.GetData("UserRandomPack")
        if (randomPack) {
            let randomPackReward = randomPack.rewards || []
            randomPackReward.forEach(x => {
                let reward = Game.Content.FromContent(x)
                if (reward.Type() == Game.Content.Types.Ap) {
                    addAps += reward.Count()
                } else if (reward.Type() == Game.Content.Types.Coin) {
                    addCoins += reward.Count()
                }
            })
        }

        setTimeout(() => {
            require("CardChestOpenWindow").tryShow()
        }, 600)

        if (addCoins > 0 && GameMainWindow.instance) {
            this.oldCoin = Game.SUser.Coin() - addCoins
            GameMainWindow.instance.userinfo.changeCoin(this.oldCoin, this.oldCoin, 0)
        }
        if (addAps > 0 && GamePlay.instance.slotNode) {
            this.oldAp = Game.SUser.Ap() - addAps
            GamePlay.instance.slotNode.getComponent("UserInfoModel").stopApAt(this.oldAp)
        }
    },

    onClose() {
        
    },

    update() {
    },

    close_window() {
        this.closeAnim()
        
        if (this.oldCoin != null && GameMainWindow.instance) {
            GameMainWindow.instance.playAddCoinAnim()
            GameMainWindow.instance.scheduleOnce(() => {
                GameMainWindow.instance.userinfo.changeCoin(this.oldCoin, Game.SUser.Coin(), 0.8)
            }, 1)
        }
        if (this.oldAp != null && GamePlay.instance.slotNode) {
            let slot = GamePlay.instance.slotNode
            slot.isSpining = true
            slot.getComponent("UserInfoModel").playApAnim(function(){
                slot.makeIdle()
            })
            slot.showSpinAddNumAnim(Game.SUser.Ap() - this.oldAp)
        }
    },
});