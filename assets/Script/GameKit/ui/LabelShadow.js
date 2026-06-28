
cc.Class({
    extends: cc.Component,

    editor: CC_EDITOR && {
        executeInEditMode: true,
    },

    properties: {
        color: {
            default: cc.color(255,255,255,255),
            notify: function () {
                this._updateRenderData()
            }
        },
        opacity: {
            default: 255,
            notify: function () {
                this._updateRenderData()
            }
        },

        dx: {
            default: 0,
            notify: function () {
                this._updateRenderData()
            }
        },
        dy: {
            default: 0,
            notify: function () {
                this._updateRenderData()
            }
        },
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        let child_t = this.node.parent.getChildByName("_LabelShadow_child_" + this.getUniName())
        let ls = this.node.getComponent("LabelShadow")
        if(CC_EDITOR&&child_t){
            child_t.active = false;
            if(this.node.parent){
                this.node.parent.removeChild(child_t)
                
                if(ls){
                    Editor.log("删除自定义LabelShadow,动态添加cc.LabelShadow,手动保存")//
                    let oldColor = ls.color;
                    this.node.removeComponent("LabelShadow")
                    let ccls = this.node.addComponent(cc.LabelShadow)
                    ccls.color = oldColor;
                    ccls.offset.x=this.dx;
                    ccls.offset.y=this.dy;
                }
            }
        }
        
         
    },

    start () {
        this.node.on(cc.Node.EventType.SIZE_CHANGED, () => {
            this._updateRenderData(true)
        }, this)
        this.node.on(cc.Node.EventType.POSITION_CHANGED, () => {
            this._updateRenderData(true)
        }, this)
        this.node.on(cc.Node.EventType.SCALE_CHANGED, () => {
            this._updateRenderData(true)
        }, this)
        this.node.on(cc.Node.EventType.ROTATION_CHANGED, () => {
            this._updateRenderData(true)
        }, this)
        this.node.on(cc.Node.EventType.COLOR_CHANGED , () => {
            this._updateRenderData(true)
        }, this)
        this.node.on(cc.Node.EventType.ANCHOR_CHANGED , () => {
            this._updateRenderData(true)
        }, this)
        
        if (this.getComponent(cc.Label)) {
            this.getComponent(cc.Label).onStringChanged = function() {
                this._updateRenderData(true);
            }.bind(this)
        }
        if (this.getComponent(cc.RichText)) {
            this.getComponent(cc.RichText).onStringChanged = function() {
                this._updateRenderData(true);
            }.bind(this)
        }
    },

    update () {
        if (!this.inited) {
            this._updateRenderData(true);
            this.inited = true
        }
        if (CC_EDITOR) {
            if (this.shadowNode && this.nodeName != this.getUniName()) {
                this.nodeName = this.getUniName()
                this.shadowNode.node.name = "_LabelShadow_child_" + this.nodeName
            }
        }
    },

    getUniName() {
        return this.node.name
    },
    
    _updateRenderData (force = false) {
        if (!this.node || !this.enabled) return
        return;
        let child_t = this.node.parent.getChildByName("_LabelShadow_child_" + this.getUniName())
        if (!this.shadowNode && child_t) {
            this.shadowNode = child_t
        }
        
        if (!this.shadowNode || (!this.shadowNode._active && CC_EDITOR)) {
            if (CC_EDITOR) this.nodeName = this.getUniName()
            this.enabled = false
            this.shadowNode = cc.instantiate(this.node)
            this.shadowNode.getComponent("LabelShadow").destroy()
            this.shadowNode.name = CC_EDITOR?("_LabelShadow_child_" + this.nodeName):("_LabelShadow_child_" + this.getUniName())
            this.shadowNode.parent = this.node.parent
            let ind = this.node.getSiblingIndex()
            this.shadowNode.setSiblingIndex(ind)
            this.enabled = true
        }
        this.shadowNode.x = this.node.x + this.dx
        this.shadowNode.y = this.node.y + this.dy
        this.shadowNode.color = this.color
        this.shadowNode.opacity = this.opacity
        this.shadowNode.width = this.node.width
        this.shadowNode.height = this.node.height
        this.shadowNode.scaleX = this.node.scaleX
        this.shadowNode.scaleY = this.node.scaleY
        this.shadowNode.anchorX = this.node.anchorX
        this.shadowNode.anchorY = this.node.anchorY
        this.shadowNode.rotation = this.node.rotation
        if (this.getComponent(cc.Label)) {
            this.shadowNode.getComponent(cc.Label).string = this.getComponent(cc.Label).string
            this.shadowNode.getComponent(cc.Label).horizontalAlign = this.getComponent(cc.Label).horizontalAlign
            this.shadowNode.getComponent(cc.Label).verticalAlign = this.getComponent(cc.Label).verticalAlign
            this.shadowNode.getComponent(cc.Label).fontSize = this.getComponent(cc.Label).fontSize
            this.shadowNode.getComponent(cc.Label).lineHeight = this.getComponent(cc.Label).lineHeight
        }
        if (this.getComponent(cc.RichText)) {
            this.shadowNode.getComponent(cc.RichText).string = this.getComponent(cc.RichText).string
            this.shadowNode.getComponent(cc.RichText).horizontalAlign = this.getComponent(cc.RichText).horizontalAlign
            this.shadowNode.getComponent(cc.RichText).fontSize = this.getComponent(cc.RichText).fontSize
            this.shadowNode.getComponent(cc.RichText).lineHeight = this.getComponent(cc.RichText).lineHeight
        }
    }
});
