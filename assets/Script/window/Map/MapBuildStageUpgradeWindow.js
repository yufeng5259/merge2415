require("TownUpgradeFlow")

var MapBuildStageUpgradeWindow = cce.Window({

    statics: {
        windowPath: "Map/MapBuildStageUpgradeWindow",
    },

    onLoad() {
        this.cacheNodes()
        this.bindButtons()
    },

    onShow(showParams) {
        showParams = showParams || {}
        this.meta = showParams.meta
        if (!this.meta) return

        this.mapID = Game.SUserVillage.MergeMapId()
        this.buildID = this.meta.BuildID() || 0
        this.mNode = showParams.mNode
        this.mbid = this.mapID + "_" + this.buildID

        this.cacheNodes()
        this.bindButtons()
        this.loadStory()
        this.showBuildNode()
        this.updatePanel()

        if (Game.MergeTutorialManager && Game.MergeTutorialManager.RefreshCurrentWindow) {
            Game.MergeTutorialManager.RefreshCurrentWindow()
        }
    },

    cacheNodes() {
        if (!this.node) return
        this.namelbl = this.getLabel("bg/bg/nameTitle")
        this.levelLabel = this.getLabel("bg/upgradeNode/levelLabel")
        this.costLabel = this.getRichText("bg/upgradeNode/btnLevelUp/costLabel")
        this.btnLevelUp = this.getComponentByPath("bg/upgradeNode/btnLevelUp", cc.Button)
        this.btnInfo = this.getComponentByPath("bg/upgradeNode/btninfo", cc.Button)
        this.btnClose = this.getComponentByPath("bg/close", cc.Button)
        this.buildDisplayNode = cc.find("bg/buildNode", this.node)
        this.rewardsNode = cc.find("bg/upgradeNode/noStage/rewards", this.node)
        this.rewardItem = cc.find("bg/upgradeNode/noStage/exp", this.node)
        var stageRewardLabel = this.getLabel("bg/upgradeNode/Stage/reward")
        if (stageRewardLabel) this.stageRewardLabel = stageRewardLabel
        this.stageProgressBar = this.getComponentByPath("bg/upgradeNode/Stage/StageBarNode/bar/progressBar", cc.ProgressBar)
        this.stageCoin1Label = this.getLabel("bg/upgradeNode/Stage/StageBarNode/bar/Sprite - coin1/New Label")
        this.stageCoin2Label = this.getLabel("bg/upgradeNode/Stage/StageBarNode/bar/Sprite - coin2/New Label")
        this.bigRewardModel = this.getComponentByPath("bg/upgradeNode/Stage/StageBarNode/bar/Sprite - coin2", "ContentModel")
    },

    getComponentByPath(path, type) {
        var node = cc.find(path, this.node)
        return node ? node.getComponent(type) : null
    },

    getLabel(path) {
        return this.getComponentByPath(path, cc.Label)
    },

    getRichText(path) {
        return this.getComponentByPath(path, cc.RichText)
    },

    updateNameTitle() {
        if (!this.namelbl || !this.meta) return
        var showname = this.meta.Showname()
        var localized = this.namelbl.getComponent("LabelLocalized")
        if (localized) {
            if (localized.setTextData) {
                localized.setTextData(showname)
                return
            }
            localized.textKey = GameKit.i18n.sel(showname)
            localized.onLoad()
            return
        }
        this.namelbl.string = GameKit.i18n.sel(showname)
    },

    bindButtons() {
        if (this.btnLevelUp && this.btnLevelUp.node) {
            this.btnLevelUp.clickEvents = []
            this.btnLevelUp.node.off("click", this.onLevelUp, this)
            this.btnLevelUp.node.on("click", this.onLevelUp, this)
        }
        if (this.btnInfo && this.btnInfo.node) {
            this.btnInfo.clickEvents = []
            this.btnInfo.node.off("click", this.onInfo, this)
            this.btnInfo.node.on("click", this.onInfo, this)
        }
        if (this.btnClose && this.btnClose.node) {
            this.btnClose.clickEvents = []
            this.btnClose.node.off("click", this.close_window, this)
            this.btnClose.node.on("click", this.close_window, this)
        }
    },

    loadStory() {
        if (!this.meta || !Game.SUserStory) return
        var url = G.GameConfig.storyPortal + this.meta.MBId() + ".txt"
        Game.SUserStory.loadStory(url, this.meta.MBId(), function() {})
    },

    updatePanel() {
        this.context = Game.SUserMap.GetBuildActionContext(this.mbid)
        this.buildData = this.context.element
        this.state = this.context.state
        this.updateNameTitle()

        var isLocked = this.context.isLocked
        var price = this.context.price

        if (this.levelLabel) this.levelLabel.string = "lv." + this.buildData.level + "/" + this.buildData.maxLv

        this.showReward(this.context.displayRewards)
        this.showBigReward(this.context.bigReward)
        this.updateStagePanel(this.context)
        this.updateCost(price, isLocked)
        this.updateButton(price, isLocked)
    },

    updateStagePanel(context) {
        var maxStage = context.maxStage
        var currentStage = context.currentStage

        if (this.stageRewardLabel) this.updateStageText(currentStage, maxStage)
        if (this.stageProgressBar) this.stageProgressBar.progress = maxStage > 0 ? currentStage / maxStage : 0
        if (this.stageCoin1Label) this.stageCoin1Label.string = this.formatNum(context.stagePaidPrice)
    },

    updateStageText(currentStage, maxStage) {
        if (!this.stageRewardLabel.node) return
        this.stageRewardLabel.node.active = true
        var barNode = this.stageProgressBar && this.stageProgressBar.node
        this.stageRewardLabel.string = currentStage + "/" + maxStage
        if (!barNode || !barNode.parent) return
        var labelNode = this.stageRewardLabel.node
        labelNode.parent = barNode.parent
        labelNode.x = barNode.x + (barNode.width || 0) * 0.5
        labelNode.y = barNode.y
    },

    updateCost(price, isLocked) {
        if (!this.costLabel) return
        if (isLocked) {
            this.costLabel.string = "<outline color=#76320E width= 3>LV." + this.meta.LimitLv() + "</outline>"
            return
        }
        this.costLabel.string = "<outline color=#76320E width= 3><img src='1'/> " + this.formatNum(price) + " </outline>"
    },

    updateButton(price, isLocked) {
        if (!this.btnLevelUp) return
        var canAction = this.context ? this.context.canAction : !isLocked && Game.SUser.Coin() >= price
        this.btnLevelUp.interactable = canAction
        this.btnLevelUp.enableAutoGrayEffect = !canAction
    },

    showBigReward(reward) {
        if (!this.bigRewardModel || !this.bigRewardModel.node) return
        if (!reward) {
            if (this.bigRewardModel.clear) this.bigRewardModel.clear()
            this.bigRewardModel.node.active = false
            return
        }
        this.bigRewardModel.node.active = true
        this.bigRewardModel.show(reward)
    },

    showReward(rewards) {
        if (!this.rewardsNode || !this.rewardItem) return
        this.rewardsNode.removeAllChildren()
        this.rewardItem.active = false

        rewards = rewards || []
        for (var i = 0; i < rewards.length; i++) {
            var rewardNode = cc.instantiate(this.rewardItem)
            rewardNode.parent = this.rewardsNode
            rewardNode.active = true
            var cm = rewardNode.getComponent("ContentModel")
            if (cm) cm.show(rewards[i])
        }
        this.rewardsNode.width = rewards.length * (this.rewardItem.width || 50)
    },

    showBuildNode() {
        if (!this.buildDisplayNode) return
        this.buildDisplayNode.removeAllChildren()
        if (!this.mNode) {
            console.log("MapBuildStageUpgradeWindow: no map node")
            return
        }
        var buildNodeCopy = cc.instantiate(this.mNode)
        buildNodeCopy.parent = this.buildDisplayNode
        buildNodeCopy.groupIndex = 0
        buildNodeCopy.position = cc.v2(0, 0)
        buildNodeCopy.scale = 0.5
        var mapElementNode = this.getMapElementNode(buildNodeCopy)
        if (mapElementNode) mapElementNode.hideNode()
    },

    getMapElementNode(node) {
        if (!cc.isValid(node)) return null
        var mapElementNode = node.getComponent("MapElementNode")
        if (mapElementNode) return mapElementNode

        var components = node.getComponents(cc.Component)
        for (var i = 0; i < components.length; i++) {
            var component = components[i]
            if (component && component.initData && component.updateElement && component.showLevelInfo) {
                return component
            }
        }
        return null
    },

    onLevelUp() {
        var context = Game.SUserMap.GetBuildActionContext(this.mbid)
        var price = context.price
        if (context.isLocked) return
        if (Game.SUser.Coin() < price) {
            Game.ContentCheck.CheckCoin(price)
            return
        }
        var fromNode = this.getRewardFlyFromNode()
        Game.TownUpgradeFlow.start({
            meta: this.meta,
            mapID: this.mapID,
            buildID: this.buildID,
            window: this,
            fromNode: fromNode,
            fromWorldPos: fromNode ? fromNode.convertToWorldSpaceAR(cc.v2(0, 0)) : null,
        })
    },

    getRewardFlyFromNode() {
        return cc.find("pos", this.node) || this.node
    },

    formatNum(num) {
        if (GameKit && GameKit.StringUtil && GameKit.StringUtil.formatNumber) {
            return GameKit.StringUtil.formatNumber(num)
        }
        return String(num || 0)
    },

    onInfo() {
        UIRoot.instance.openChildWindow("HowToWindow")
    },

    close_window() {
        this.closeAnim()
    },
});
