
// 主要用来适配iphonex
// 当设备宽高比大于 2 时 将添加这个脚本的node下移
cc.Class({
    extends: cc.Component,

    properties: {
    },

    // LIFE-CYCLE CALLBACKS:

    editor: CC_EDITOR && {
        executionOrder: 100,
    },

    onLoad () {
        if (!this.enabled) return
        if (this.over) return
		let ssize = cc.winSize
        if (ssize.height / ssize.width > 1250/640) {
            let widget = this.getComponent(cc.Widget)
            if (widget != null && widget.enabled) {
                widget.top += this.getSize()
                widget.updateAlignment()
                widget.enabled = false
            } else {
                this.node.y -= ssize.width / 640 * this.getSize()
            }
        }
        this.over = true
    },

    getSize() {
        return Math.max(0, 44 - Math.max(0, (UIRoot.instance.node.height - UIRoot.instance.winSize.height) / 2))
    }

    // update (dt) {},
});
