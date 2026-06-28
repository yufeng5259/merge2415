
cc.Class({
    extends: cc.Component,

    editor: CC_EDITOR && {
        menu:"GameKit/extentions/CCWidgetCenterRange",
        executeInEditMode: true,
    },

    properties: {
        vertical: {
            default: false,
            
            notify: function () {
                this.widget = null
                this.update()
            }
        },
        verticalNeedHeight: {
            default: 0,
            
            notify: function () {
                this.widget = null
                this.update()
            }
        },

        horizontal: {
            default: false,
            
            notify: function () {
                this.widget = null
                this.update()
            }
        },
        horizontalNeedWidth: {
            default: 0,
            
            notify: function () {
                this.widget = null
                this.update()
            }
        },
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
    },

    start () {

    },

    update() {
        if (!this.vertical && !this.horizontal) return
        if (!this.widget) {
            this.widget = this.getComponent(cc.Widget)
            if (!this.widget) return
            if (this.vertical) this.verticalCenterPos = this.widget.verticalCenter
            if (this.horizontal) this.horizontalCenterPos = this.widget.horizontalCenter

            this.target = this.widget.target || this.node.parent
        }

        if (this.vertical) {
            if (this.target.height < this.verticalNeedHeight) {
                this.widget.verticalCenter = this.target.height / this.verticalNeedHeight * this.verticalCenterPos
            } else {
                this.widget.verticalCenter = this.verticalCenterPos
            }
        }

        if (this.horizontal) {
            if (this.target.width < this.horizontalNeedWidth) {
                this.widget.horizontalCenter = this.target.width / this.horizontalNeedWidth * this.horizontalCenterPos
            } else {
                this.widget.horizontalCenter = this.horizontalCenterPos
            }
        }
        

    },

    // update (dt) {},
});
