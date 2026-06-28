
cc.Class({
    extends: cc.Component,
    editor: CC_EDITOR && {
        executeInEditMode: true,
    },

    properties: {
        _colorTo: cc.color(255,255,255,255),
        colorTo: {
            get: function () {
                return this._colorTo;
            },
            set: function (value) {
                this._colorTo = cc.color(value);
                this._updateRenderData(true);
            }
        },

        _offset: 0,
        offset: {
            get: function () {
                return this._offset;
            },
            set: function (value) {
                this._offset = value;
                if (!this.child) {
                    this._updateRenderData(true);
                    return
                }
                this.child.setAnchorPoint(0.5, 1-this._offset)
                this.child.height = this.node.height / 2 / (1-this._offset)
            }
        },
    },

    start() {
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
            this._updateRenderData();
            this.inited = true
        }
    },

    _updateRenderData (force = false) {
        if (!this.node || !this.enabled) return
        
        let child_t = this.node.getChildByName("_TwoColor_child")
        if (!this.child && child_t) {
            this.child = child_t
            this.cLabel = this.child.children[0]
        }

        if (!this.child || (!this.child._active && CC_EDITOR)) {
            this.enabled = false
            this.cLabel = cc.instantiate(this.node)
            this.cLabel.getComponent("LabelTwoColor").destroy()

            this.child = new cc.Node(CC_EDITOR?"_TwoColor_child":"_TwoColor_child")
            this.child.parent = this.node
            this.child.x = 0
            this.child.y = 0
            this.child.setAnchorPoint(0.5, 1-this._offset)
            this.child.addComponent(cc.Mask)

            this.cLabel.parent = this.child
            this.cLabel.x = 0
            this.cLabel.y = 0
            this.cLabel.scale = 1
            this.enabled = true
        }
        this.child.width = this.node.width
        this.child.height = this.node.height / 2 / (1-this._offset)
        this.cLabel.color = this.colorTo
        if (this.getComponent(cc.Label)) {
            this.cLabel.getComponent(cc.Label).string = this.getComponent(cc.Label).string
            this.cLabel.getComponent(cc.Label).horizontalAlign = this.getComponent(cc.Label).horizontalAlign
            this.cLabel.getComponent(cc.Label).verticalAlign = this.getComponent(cc.Label).verticalAlign
            this.cLabel.getComponent(cc.Label).fontSize = this.getComponent(cc.Label).fontSize
        }
        if (this.getComponent(cc.RichText)) {
            this.cLabel.getComponent(cc.RichText).string = this.getComponent(cc.RichText).string
            this.cLabel.getComponent(cc.RichText).horizontalAlign = this.getComponent(cc.RichText).horizontalAlign
            this.cLabel.getComponent(cc.RichText).fontSize = this.getComponent(cc.RichText).fontSize
        }
    },
});
