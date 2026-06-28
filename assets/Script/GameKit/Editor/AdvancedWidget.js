
cc.Class({
    extends: cc.Component,

    editor: CC_EDITOR && {
        executeInEditMode: true,
    },

    properties: {
        targetLeft: cc.Node,
        left: 0,
        targetRight: cc.Node,
        right: 0,
        targetTop: cc.Node,
        top: 0,
        targetBottom: cc.Node,
        bottom: 0,
        always: true,
    },

    onLoad() {
        if (CC_EDITOR && this.always) {
            this._editoralways = true
        }
        this.execute()
    },

    onEnable() {
        if (CC_EDITOR && this.always) {
            this.node.setPosition(cc.v2(0, 0))
            this._editoralways = true
            this.execute()
        }
    },

    update (dt) {
        if (this.always) {
            this.execute()
        }
    },

    execute() {
        if (!this.node) return
        if (CC_EDITOR && !this._editoralways) return
        if (CC_EDITOR && this._editoralways) this._editoralways = false

        let boundl = this.targetLeft.getWorldPosition().x - this.targetLeft.anchorX * this.targetLeft.width + this.left
        let boundr = this.targetRight.getWorldPosition().x + (1 - this.targetRight.anchorX) * this.targetRight.width + this.right
        let boundb = this.targetBottom.getWorldPosition().y - this.targetBottom.anchorY * this.targetBottom.height + this.bottom
        let boundt = this.targetTop.getWorldPosition().y + (1 - this.targetTop.anchorY) * this.targetTop.height + this.top

        this.node.width = boundr - boundl
        this.node.height = boundt - boundb
        let dx = (boundr + boundl) / 2
        let dy = (boundb + boundt) / 2
        this.node.setWorldPosition(cc.v2(dx, dy))
    }
});
