
cc.Class({
    extends: cc.Component,

    editor: CC_EDITOR && {
        executeInEditMode: true,
    },

    properties: {
        target: cc.Node,
        left: {
            default: 0,
            notify: function () {
                if (CC_EDITOR && this.always) this._editoralways = true
                this.execute()
            }
        },
        right: {
            default: 0,
            notify: function () {
                if (CC_EDITOR && this.always) this._editoralways = true
                this.execute()
            }
        },
        top: {
            default: 0,
            notify: function () {
                if (CC_EDITOR && this.always) this._editoralways = true
                this.execute()
            }
        },
        bottom: {
            default: 0,
            notify: function () {
                if (CC_EDITOR && this.always) this._editoralways = true
                this.execute()
            }
        },
        always: true,
        reset: false,
    },

    onLoad() {
        if (CC_EDITOR && this.always) {
            this._editoralways = true
        }
        this.execute()
    },

    onEnable() {
        if (CC_EDITOR && this.always) {
            if (!this.target.isChildOf(this.node) ) {
                this.node.setPosition(cc.v2(0, 0))
            }
            this._editoralways = true
        }
        this.execute()
    },

    update (dt) {
        if (this.reset) {
            this._editoralways = true
            this.reset = false
            this.execute()
        }
        if (this.always) {
            this.execute()
        }
    },

    execute() {
        if (!this.target || !this.node) return
        if (CC_EDITOR && !this._editoralways) return
        if (CC_EDITOR && this._editoralways) this._editoralways = false

        this.node.width = this.target.width - this.left - this.right
        this.node.height = this.target.height - this.top - this.bottom
        if (!this.target.isChildOf(this.node) ) {
            let dx = this.target.getWorldPosition().x - this.target.anchorX * this.target.width + this.node.anchorX * this.node.width + this.left
            let dy = this.target.getWorldPosition().y - this.target.anchorY * this.target.height + this.node.anchorY * this.node.height + this.bottom
            this.node.setWorldPosition(cc.v2(dx, dy))
        }
    }
});
