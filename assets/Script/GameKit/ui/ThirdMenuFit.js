
cc.Class({
    extends: cc.Component,

    properties: {
        distance: 80,
    },

    editor: CC_EDITOR && {
        executionOrder: 101,
    },

    onLoad () {
        if (!this.enabled) return
        if (this.over) return
		let ssize = cc.winSize
        if (wxTools.usewx) {
            let widget = this.getComponent(cc.Widget)
            if (widget != null && widget.enabled) {
                widget.updateAlignment()
                widget.enabled = false
            }
            this.node.y -= this.distance
        }
        this.over = true
    },

});
