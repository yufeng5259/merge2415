
cc.Class({
    extends: cc.Component,

    properties: {
        spSymbol: cc.Sprite,
        labelProgress: cc.Label,
        spProgress: cc.ProgressBar,
        reward: require("ContentModel"),

        spHelp: cc.Node,
        spHelpSymbol: cc.Node,
        spHelpSymbols: [cc.Sprite],
        labelHelpNum1: cc.Label,
        labelHelpNum2: cc.Label,
        labelHelpNum3: cc.Label,
        labelHelpNum4: cc.Label,
        labelHelpNum5: cc.Label,
    },

    Show (centerWindow, activityMeta) {
        //this.spHelp.active = false

        this.activityId = activityMeta.Id()
        this.userdata = Game.SUserActivity.GetActivityData(this.activityId)

        let currentCount = this.userdata.currentCount || 0
        let currentId = this.userdata.currentId || 1
        let currentNeed = Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollect, currentId)
        let currentGet = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollectReward, currentId))

        this.labelProgress.string = currentCount.toString() + " / " + currentNeed
        this.spProgress.progress = currentCount/currentNeed
        this.reward.show(currentGet)
        
        let symbolId = activityMeta.Param().symbolId
        if (!symbolId) {
            this.spHelpSymbol.active = false
            symbolId = activityMeta.Param().showSymbolId
        }
        this.spSymbol.spriteFrame = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.SlotSymbol, symbolId.toString())
        require("fixedSizeRatio").fitByHeight(this.spSymbol)
        // require("fixedSizeRatio").fitSpriteInRange(this.spSymbol,cc.v2(70,90))
        let symbolSp = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.SlotSymbol, symbolId.toString() + "_s")
        this.spHelpSymbols.forEach(x => {
            x.spriteFrame = symbolSp
            require("fixedSizeRatio").fitByHeight(x)
        })

        if (activityMeta.SubType() === Meta.ActivityMeta.SubTypes.SlotCollect) {
            this.labelHelpNum1.string = Game.ActivityManager.Constance.slotCollectAttack.toString()
            this.labelHelpNum2.string = Game.ActivityManager.Constance.slotCollectBlock.toString()
            this.labelHelpNum3.string = Game.ActivityManager.Constance.slotCollectRaid.toString()
            this.labelHelpNum4.string = Game.ActivityManager.Constance.slotCollectPRaid.toString()
            this.labelHelpNum5.string = Game.ActivityManager.Constance.slotCollectSymbol.toString()
        } else if (activityMeta.SubType() === Meta.ActivityMeta.SubTypes.SlotCollectRank) {
            this.labelHelpNum1.string = Game.ActivityManager.Constance.slotCollectRankAttack.toString()
            this.labelHelpNum2.string = Game.ActivityManager.Constance.slotCollectRankBlock.toString()
            this.labelHelpNum3.string = Game.ActivityManager.Constance.slotCollectRankRaid.toString()
            this.labelHelpNum4.string = Game.ActivityManager.Constance.slotCollectRankPRaid.toString()
        }
    },

    openHelp() {
        if (this.spHelp.active) {
            this.spHelp.stopAllActions()
            this.spHelp.runAction(cc.sequence(cc.scaleTo(0.2, 0.001, 0.001), cc.callFunc(() => {
                this.spHelp.active = false
            })))
        } else {
            this.spHelp.active = true
            this.spHelp.scale = 0.001
            this.spHelp.stopAllActions()
            this.spHelp.runAction(cc.scaleTo(0.2, 1, 1))
        }
    }
});
