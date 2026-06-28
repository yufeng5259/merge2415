// Learn cc.Class:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/class.html
//  - [English] http://www.cocos2d-x.org/docs/creator/en/scripting/class.html
// Learn Attribute:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/reference/attributes.html
//  - [English] http://www.cocos2d-x.org/docs/creator/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/life-cycle-callbacks.html
//  - [English] http://www.cocos2d-x.org/docs/creator/en/scripting/life-cycle-callbacks.html

var LabelGray = cc.Class({
    extends: cc.Component,

    properties: {
        _gray: false,
        gray: {
            get: function () {
                return this._gray;
            },
            set: function (value, force) {
                this._gray = value
                this.initText()
            },
        }
    },

    editor: CC_EDITOR && {
        requireComponent: cc.Label,
        executeInEditMode: true,
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        if(this.isInit)return
        if (this.getComponent(cc.Label) != null){
            this.initColor=this.node.color
        }
        if (this.getComponent(cc.LabelOutline) != null){
            this.outColor=this.getComponent(cc.LabelOutline).color
        }
        this.isInit=true
    },
    initText(){
        if(!this.isInit){
            this.onLoad()
        }
        if (this.getComponent(cc.Label) != null){
            if(this.gray){
                this.node.color=cc.Color.GRAY
            }else{
                this.node.color=this.initColor
            }
            
        }

        if (this.getComponent(cc.LabelOutline) != null){
            if(this.gray){
                this.getComponent(cc.LabelOutline).color=cc.Color.GRAY
            }else{
                this.getComponent(cc.LabelOutline).color=this.outColor
            }
            
        }
    }
});

LabelGray.SetGray = function(label, gray) {
    if (!label || !label.node) return

    var sg = label.node.getComponent(LabelGray)
    if (sg == null) {
        sg = label.node.addComponent(LabelGray)
    }
    sg.gray = gray
}