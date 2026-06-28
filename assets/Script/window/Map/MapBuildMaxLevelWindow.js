var MapBuildMaxLevelWindow = cce.Window({

    statics: {
        windowPath: "Map/MapBuildMaxLevelWindow",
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
        this.buildData = Game.SUserMap.initElement(this.mbid)

        this.cacheNodes()
        this.bindButtons()
        this.showBuildNode()
        this.updatePanel()
    },

    cacheNodes() {
        if (!this.node) return
        this.namelbl = this.getLabel("bg/bg/nameTitle")
        this.btnClose = this.getComponentByPath("bg/close", cc.Button)
        this.buildDisplayNode = cc.find("bg/buildNode", this.node)
        this.allComNode = cc.find("bg/allDone", this.node)
    },

    getComponentByPath(path, type) {
        var node = cc.find(path, this.node)
        return node ? node.getComponent(type) : null
    },

    getLabel(path) {
        return this.getComponentByPath(path, cc.Label)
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
        if (this.btnClose && this.btnClose.node) {
            this.btnClose.clickEvents = []
            this.btnClose.node.off("click", this.close_window, this)
            this.btnClose.node.on("click", this.close_window, this)
        }
    },

    updatePanel() {
        this.updateNameTitle()
        if (this.allComNode) this.allComNode.active = true
        if (this.buildDisplayNode) this.buildDisplayNode.active = true
    },

    showBuildNode() {
        if (!this.buildDisplayNode) return
        this.buildDisplayNode.removeAllChildren()
        if (!this.mNode) {
            console.log("MapBuildMaxLevelWindow: no map node")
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

    close_window() {
        this.closeAnim()
    },
});
