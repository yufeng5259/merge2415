cce.Window({

    statics: {
        windowPath: "Other/MergeTutorialWindow",
    },

    properties: {
        arrow1: cc.Node,
        arrow2: cc.Node,
        arrow3: cc.Node,
        arrow4: cc.Node,
        arrow5: cc.Node,
        dialog: cc.Node,
        dialogLabel: cc.Label,
        dialog2: cc.Node,
        dialog2Label: cc.Label,
        dialog2Btn: cc.Node,

        circleLightMask: cc.Mask,
        highLightMask: cc.Mask,
        highLightSpecial: [cc.Node],

        clickFullScreen: cc.Node,

        startTitle: cc.Node,

        guide: cc.Node,
    },

    onShow() {
        Game.MergeTutorialManager.mainWindow = this
        if (this.guide) {
            CCTools.WidgetUpdateAlignment(this.guide)
            this.guidepos = this.guide.position
            this.guide.x -= 400
        }
        this.dragGuidePositionKey = ''
        GameKit.BackKeyManager.registerBackEvent()
    },

    onClose() {
        this.clearView()
        Game.MergeTutorialManager.mainWindow = null
        GameKit.BackKeyManager.unregisterBackEvent()
    },

    update() {
        if (!this.meta || !this.guideMeta) return
        if (this.guideMeta.GuideType() === 'drag') {
            this.refreshDragGuidePosition()
            this.refreshDragHighlightPosition()
        } else if (this.guideMeta.GuideType() === 'order_submit') {
            this.refreshOrderGuidePosition()
        } else if (this.isNodeGuide()) {
            this.refreshNodeGuidePosition()
        }
    },

    showMeta(meta, guideMeta) {
        this.meta = meta
        this.guideMeta = guideMeta
        this.clearView()
        if (!this.meta) return
        this.setVisualMaskBlockInputEnabled(false)
        if (this.guideMeta) {
            this.showMask(this.guideMeta.Mask())
            this.showDialog(this.guideMeta.DialogText(), this.guideMeta.DialogRect())
            this.showHighlightByGuide()
            this.showGuidePointer()
        }
        if (this.meta.CompleteType && this.meta.CompleteType() === 'fullscreen_click') {
            this.addFullScreenOnClick(function() {
                Game.MergeTutorialManager.Emit('fullscreen_click')
            })
        }
    },

    clearView() {
        ;[this.arrow1, this.arrow2, this.arrow3, this.arrow4, this.arrow5].forEach(function(node) {
            if (!node) return
            node.stopAllActions()
            node.active = false
            node.opacity = 255
            node.scale = 1
        })
        this.stopDynamicHighlightTween()
        if (this.dialog) this.dialog.active = false
        if (this.dialog2) this.dialog2.active = false
        if (this.highLightMask && this.highLightMask.node) {
            this.highLightMask.enabled = false
            this.highLightMask.node.active = false
        }
        if (this.circleLightMask && this.circleLightMask.node) {
            this.circleLightMask.enabled = false
            this.circleLightMask.node.active = false
        }
        if (this.highLightSpecial) {
            this.highLightSpecial.forEach(x => { x.active = false })
        }
        if (this.clickFullScreen) {
            this.clickFullScreen.off('click')
            this.clickFullScreen.active = false
        }
        if (this.dialog2Btn) {
            this.dialog2Btn.off('click')
        }
        if (this.startTitle) this.startTitle.active = false
        if (this.guide) {
            this.guide.stopAllActions()
            this.guide.active = false
        }
        this.dragGuidePositionKey = ''
    },

    setVisualMaskBlockInputEnabled(enabled) {
        ;[this.highLightMask, this.circleLightMask].forEach(mask => {
            if (!mask || !mask.node || !cc.BlockInputEvents) return
            let blocks = mask.node.getComponentsInChildren(cc.BlockInputEvents)
            blocks.forEach(block => {
                block.enabled = !!enabled
            })
        })
    },

    showMask(enabled) {
        if (this.highLightMask && this.highLightMask.node) {
            this.highLightMask.node.active = !!enabled
        }
        this.setVisualMaskBlockInputEnabled(false)
    },

    showDialog(text, rect) {
        if (!text) return
        let dialog = this.dialog || this.dialog2
        let label = this.dialogLabel || this.dialog2Label
        if (!dialog || !label) return
        dialog.active = true
        if (rect) {
            let poses = rect.split(',')
            dialog.x = parseInt(poses[0], 10)
            dialog.y = parseInt(poses[1], 10)
            dialog.width = parseInt(poses[2], 10)
            dialog.height = parseInt(poses[3], 10)
        }
        label.string = text.replace(/\\n/g, '\n')
        dialog.scale = 0.001
        dialog.stopAllActions()
        dialog.runAction(cc.scaleTo(0.2, 1, 1))
        if (this.guide && this.guidepos) {
            this.guide.active = true
            this.guide.stopAllActions()
            this.guide.runAction(cc.moveTo(0.35, this.guidepos.x, this.guidepos.y))
        }
    },

    showGuidePointer() {
        if (!this.guideMeta) return
        let type = this.guideMeta.GuideType()
        if (type === 'drag') {
            this.showDragGuide()
        } else if (type === 'click') {
            if (this.guideMeta.TargetType && this.guideMeta.TargetType() === 'node') {
                this.showClickGuide(this.getNodeWorldPos(this.guideMeta.TargetFrom()))
            } else {
                this.showClickGuide(this.getTileWorldPos(this.guideMeta.TargetFrom()))
            }
        } else if (type === 'order_submit') {
            this.showClickGuide(this.getOrderSubmitWorldPos())
        }
    },

    showClickGuide(worldPos) {
        if (!this.arrow5 || !worldPos) return
        let pos = this.convertWorldPositionToNodeParentLocal(this.arrow5, worldPos)
        this.arrow5.active = true
        this.arrow5.x = pos.x
        this.arrow5.y = pos.y
        let anim = this.arrow5.getComponent(cc.Animation)
        if (anim) anim.setCurrentTime(0)
    },

    showDragGuide() {
        if (!this.arrow4) return
        let positions = this.getDragGuidePositions()
        if (!positions) return
        positions = this.convertGuidePositionsToLocal(this.arrow4, positions)
        this.dragGuidePositionKey = this.getDragGuidePositionKey(positions)
        this.arrow4.active = true
        this.arrow4.stopAllActions()
        this.arrow4.opacity = 0
        this.arrow4.scale = 1
        this.arrow4.setPosition(positions.from)
        this.arrow4.runAction(cc.repeatForever(cc.sequence(
            cc.delayTime(0.15),
            cc.spawn(cc.fadeIn(0.1), cc.scaleTo(0.1, 1, 1)),
            cc.scaleTo(0.15, 0.92, 0.92),
            cc.moveTo(0.45, positions.to),
            cc.spawn(cc.fadeOut(0.15), cc.scaleTo(0.15, 1, 1)),
            cc.callFunc(() => { this.arrow4.setPosition(positions.from) }),
            cc.delayTime(0.25)
        )))
    },

    refreshDragGuidePosition() {
        if (!this.arrow4 || !this.arrow4.active) return
        let positions = this.getDragGuidePositions()
        if (!positions) return
        positions = this.convertGuidePositionsToLocal(this.arrow4, positions)
        let key = this.getDragGuidePositionKey(positions)
        if (key !== this.dragGuidePositionKey) this.showDragGuide()
    },

    refreshDragHighlightPosition() {
        if (!this.guideMeta || (this.guideMeta.HighlightType() !== 'tile' && this.guideMeta.HighlightType() !== 'node')) return
        if (this.guideMeta.HighlightType() === 'node') {
            this.showHighlightByGuide()
            return
        }
        let positions = this.getDragGuidePositions()
        if (positions) this.applyTwoPointHighlight(positions.from, positions.to, true)
    },

    refreshOrderGuidePosition() {
        if (!this.arrow5 || !this.arrow5.active) return
        let pos = this.getOrderSubmitWorldPos()
        if (!pos) return
        pos = this.convertWorldPositionToNodeParentLocal(this.arrow5, pos)
        this.arrow5.x = pos.x
        this.arrow5.y = pos.y
        this.showHighlightByGuide()
    },

    showHighlightByGuide() {
        if (!this.guideMeta) return
        let type = this.guideMeta.HighlightType()
        if (type === 'tile') {
            let list = this.guideMeta.HighlightParamList()
            if (list.length === 1) {
                let pos = this.getTileWorldPos(list[0])
                if (pos) this.applyDynamicHighlightGeometry({ shape: 'circle', x: pos.x, y: pos.y, width: 110, height: 110 }, true)
            } else if (list.length >= 2) {
                if (this.guideMeta.GuideType() === 'drag') {
                    let positions = this.getDragGuidePositions()
                    if (positions) this.applyTwoPointHighlight(positions.from, positions.to, true)
                } else {
                    let from = this.getTileWorldPos(list[0])
                    let to = this.getTileWorldPos(list[1])
                    if (from && to) this.applyTwoPointHighlight(from, to, true)
                }
            }
        } else if (type === 'order') {
            let pos = this.getOrderSubmitWorldPos()
            if (pos) this.applyDynamicHighlightGeometry({ shape: 'circle', x: pos.x, y: pos.y, width: 120, height: 120 }, true)
        } else if (type === 'node') {
            let list = this.guideMeta.HighlightParamList ? this.guideMeta.HighlightParamList() : []
            let target = list.length > 0 ? list[0] : (this.guideMeta.HighlightParam() || this.guideMeta.TargetFrom())
            let geometry = this.getNodeHighlightGeometry(target)
            if (geometry) this.applyDynamicHighlightGeometry(geometry, true)
        }
    },

    applyTwoPointHighlight(from, to, immediate) {
        let geometry = Game.MergeTutorialManager && Game.MergeTutorialManager.BuildDynamicHighlightGeometry
            ? Game.MergeTutorialManager.BuildDynamicHighlightGeometry(from, to)
            : null
        if (!geometry) return
        this.applyDynamicHighlightGeometry(geometry, immediate !== false)
    },

    addFullScreenOnClick(cb) {
        if (this.clickFullScreen) {
            this.clickFullScreen.active = true
            this.clickFullScreen.once('click', cb)
        } else if (this.dialog2Btn) {
            this.dialog2Btn.once('click', cb)
        }
    },

    getTileWorldPos(tileKey) {
        let levelNode = Game.MergeTutorialManager.GetMergeLevelNode()
        if (!levelNode || !tileKey) return null
        if (Game.MergeTutorialManager && Game.MergeTutorialManager.NormalizeTileKey) {
            tileKey = Game.MergeTutorialManager.NormalizeTileKey(tileKey)
        }
        let node = levelNode.node.getChildByName(tileKey)
        if (node) return node.convertToWorldSpaceAR(cc.v2(0, 0))
        let parts = tileKey.split('_')
        if (parts.length !== 2) return null
        let pos = GameKit.MergeUtil.tile2px(parseInt(parts[0], 10), parseInt(parts[1], 10), levelNode.getMergeBoardLayout())
        return levelNode.node.convertToWorldSpaceAR(pos)
    },

    getNodeWorldPos(targetKey) {
        if (!Game.MergeTutorialManager || !Game.MergeTutorialManager.GetNodeWorldPos) return null
        return Game.MergeTutorialManager.GetNodeWorldPos(targetKey)
    },

    getNodeHighlightGeometry(targetKey) {
        if (!Game.MergeTutorialManager || !Game.MergeTutorialManager.GetNodeHighlightGeometry) return null
        return Game.MergeTutorialManager.GetNodeHighlightGeometry(targetKey)
    },

    isNodeGuide() {
        if (!this.guideMeta) return false
        if (this.guideMeta.TargetType && this.guideMeta.TargetType() === 'node') return true
        return !!(this.guideMeta.HighlightType && this.guideMeta.HighlightType() === 'node')
    },

    refreshNodeGuidePosition() {
        if (!this.guideMeta) return
        if (this.guideMeta.GuideType() === 'click' && this.arrow5 && this.arrow5.active) {
            let pos = this.getNodeWorldPos(this.guideMeta.TargetFrom())
            if (pos) {
                pos = this.convertWorldPositionToNodeParentLocal(this.arrow5, pos)
                this.arrow5.x = pos.x
                this.arrow5.y = pos.y
            }
        } else if (this.guideMeta.GuideType() === 'click') {
            this.showGuidePointer()
        }
        this.showHighlightByGuide()
    },

    getDragGuidePositions() {
        if (!this.guideMeta) return null
        let tiles = Game.MergeTutorialManager && Game.MergeTutorialManager.GetCurrentDragGuideTiles
            ? Game.MergeTutorialManager.GetCurrentDragGuideTiles()
            : null
        let fromKey = tiles && tiles.from ? tiles.from : this.guideMeta.TargetFrom()
        let toKey = tiles && tiles.to ? tiles.to : this.guideMeta.TargetTo()
        let useNode = this.guideMeta.TargetType && this.guideMeta.TargetType() === 'node'
        let from = useNode ? this.getNodeWorldPos(fromKey) : this.getTileWorldPos(fromKey)
        let to = useNode ? this.getNodeWorldPos(toKey) : this.getTileWorldPos(toKey)
        if (!from || !to) return null
        return { from: from, to: to }
    },

    getOrderSubmitWorldPos() {
        let mergeUI = Game.MergeTutorialManager.GetMergeUI()
        if (!mergeUI || !mergeUI.orderGroup) return null
        let orders = mergeUI.orderGroup.orders || mergeUI.orderGroup.orderList || []
        for (let i = 0; i < orders.length; i++) {
            let order = orders[i]
            if (!order || !order.node || !order.GetSlotIndex) continue
            let data = Game.MergeTutorialManager.GetTutorialOrderBySlotIndex(order.GetSlotIndex())
            if (data && order.completeBtn) return order.completeBtn.convertToWorldSpaceAR(cc.v2(0, 0))
        }
        return null
    },

    convertWorldPositionToNodeParentLocal(node, worldPosition) {
        if (!node || !node.parent || !worldPosition || !node.parent.convertToNodeSpaceAR) return worldPosition
        return node.parent.convertToNodeSpaceAR(worldPosition)
    },

    convertGuidePositionsToLocal(node, positions) {
        if (!positions) return positions
        return {
            from: this.convertWorldPositionToNodeParentLocal(node, positions.from),
            to: this.convertWorldPositionToNodeParentLocal(node, positions.to),
        }
    },

    getDragGuidePositionKey(positions) {
        if (!positions || !positions.from || !positions.to) return ''
        return [Math.round(positions.from.x), Math.round(positions.from.y), Math.round(positions.to.x), Math.round(positions.to.y)].join(',')
    },

    stopDynamicHighlightTween() {
        if (this.highLightMask && this.highLightMask.node && typeof cc.Tween !== 'undefined' && cc.Tween.stopAllByTarget) {
            cc.Tween.stopAllByTarget(this.highLightMask.node)
        }
        if (this.circleLightMask && this.circleLightMask.node && typeof cc.Tween !== 'undefined' && cc.Tween.stopAllByTarget) {
            cc.Tween.stopAllByTarget(this.circleLightMask.node)
        }
    },

    applyDynamicHighlightGeometry(geometry, immediate) {
        if (!geometry) return
        let useCircle = (geometry.shape || '').toLowerCase() === 'circle'
        let mask = useCircle ? this.circleLightMask : this.highLightMask
        if (!mask || !mask.node) return
        if (this.highLightMask && this.highLightMask.node) {
            this.highLightMask.enabled = !useCircle
            this.highLightMask.node.active = !useCircle
        }
        if (this.circleLightMask && this.circleLightMask.node) {
            this.circleLightMask.enabled = !!useCircle
            this.circleLightMask.node.active = !!useCircle
        }
        this.setVisualMaskBlockInputEnabled(false)
        let center = this.convertWorldPositionToNodeParentLocal(mask.node, cc.v2(geometry.x, geometry.y))
        this.stopDynamicHighlightTween()
        if (immediate) {
            mask.node.x = center.x
            mask.node.y = center.y
            mask.node.width = geometry.width
            mask.node.height = geometry.height
            return
        }
        cc.tween(mask.node).to(geometry.tweenDuration || 0.25, {
            x: center.x,
            y: center.y,
            width: geometry.width,
            height: geometry.height,
        }).start()
    },
});
