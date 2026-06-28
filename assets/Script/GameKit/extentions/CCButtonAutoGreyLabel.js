
cc.Class({
    extends: cc.Component,

    editor: CC_EDITOR && {
        menu:"GameKit/extentions/CCButtonAutoGreyLabel",
        executeInEditMode: true,
    },

    properties: {
        //button: cc.Button,
        labels: [cc.Label],

		colorEnable: cc.Color,
        colorDisable: cc.Color,

        ///增加描边
        
    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    start () {

    },

    update (dt) {
        if (!this.button) {
            this.button = this.getComponent(cc.Button)
            if (!this.button) return
        }
        if (!this.button.enableAutoGrayEffect) return
        if (this.interactable == this.button.interactable) {
            return
        }

        this.interactable = this.button.interactable
        if (this.interactable) {
            this.labels.forEach(label => {
                label.node.color = this.colorEnable
            });
        } else {
            this.labels.forEach(label => {
                label.node.color = this.colorDisable
            });
        }
    },
});
