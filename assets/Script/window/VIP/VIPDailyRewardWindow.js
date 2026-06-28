
cce.Window({

    statics: {
        windowPath: "VIP/VIPDailyRewardWindow",
    },

    properties: {
        spDailyItem: require("ContentModel"),
        spDailyItemParent: cc.Node,
    },

    onShow (showParams) {
        this.spDailyItemParent.destroyAllChildren()
        let rewards = Game.Content.FromStrings(G.GameConstance.vipDailyReward)
        rewards.forEach(reward => {
            let itemHandle = cc.instantiate(this.spDailyItem.node)
            itemHandle.active = true
            itemHandle.parent = this.spDailyItemParent
            itemHandle.getComponent("ContentModel").show(reward)
        })

        this.scheduleOnce(() => {
            let chest = showParams.vipDailyReward.UserCardChest
            if (chest) {
                if (chest.cards.length == 1) {
                    UIRoot.instance.openChildWindow("CardCollectWindow", {id:chest.cards[0], nogo:true, isVip:true})
                } else {
                    UIRoot.instance.openChildWindow("CardChestOpenWindow", {chest: chest})
                }
            }
        }, 0.2)
    },

    onClose() {
    },

    callClose() {
        this.closeAnim()
    },
});
