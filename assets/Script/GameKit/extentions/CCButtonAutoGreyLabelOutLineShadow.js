
cc.Class({
    extends: cc.Component,

    editor: CC_EDITOR && {
        menu:"GameKit/extentions/CCButtonAutoGreyLabelOutLineShadow",
        executeInEditMode: true,
    },

    properties: {
        //button: cc.Button,
        labels: [cc.Label],
        useInOutLine:{
            default:true
        },
        outlineColorEnable: cc.Color,
        outlineColorDisable: cc.Color,
        useInShadow:{
            default:true
        },
        shadowColorEnable: cc.Color,
        shadowColorDisable: cc.Color,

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
                if(label.node.getComponent(cc.LabelOutline)&&this.useInOutLine){
                    label.node.getComponent(cc.LabelOutline).color = this.outlineColorEnable
                }
                if(label.node.getComponent('LabelShadow')&&this.useInShadow){
                    label.node.getComponent('LabelShadow').color = this.shadowColorEnable
                }
            });
        } else {
            this.labels.forEach(label => {
                if(label.node.getComponent(cc.LabelOutline)&&this.useInOutLine){
                    label.node.getComponent(cc.LabelOutline).color = this.outlineColorDisable
                }
                if(label.node.getComponent('LabelShadow')&&this.useInShadow){
                    label.node.getComponent('LabelShadow').color = this.shadowColorDisable
                }
            });
        }
    },
});
