// Learn cc.Class:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/class.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html

cc.Class({
    extends: cc.Component,

    properties: {
        skeleton:sp.Skeleton,//炸开动画
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        this.node.active = false
        this._isPlaying = false
    },

    start () {

    },
    //点击完成订单按钮时播放；外部先把特效节点定位到完成按钮位置，播放完隐藏node
    PlayEnter(){
        if (!this.skeleton) return

        this._isPlaying = true
        this.node.active = true
        this.skeleton.node.active = true
        if (this.skeleton.setCompleteListener) {
            this.skeleton.setCompleteListener(() => {
                if (!this._isPlaying) return
                this._isPlaying = false
                this.node.active = false
                if (this.skeleton.setCompleteListener) {
                    this.skeleton.setCompleteListener(null)
                }
            })
        }
        this.skeleton.setAnimation(0, "JueSeWanChengLiZi_dh", false)
    }
    

    // update (dt) {},
});
