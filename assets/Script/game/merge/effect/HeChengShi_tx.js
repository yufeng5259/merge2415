// Learn cc.Class:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/class.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html

cc.Class({
    extends: cc.Component,

    properties: {
        heChengShi_tx_01:sp.Skeleton,//光影圆圈
        heChengShi_tx_02:sp.Skeleton//射线
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        this._isEntered = false
        this._isLeaving = false
        this.node.active = false
    },

    start () {

    },
    //touch移动时两个能够合成的棋子刚碰到时播放
    //heChengShi_tx_02显示
    //heChengShi_tx_01播放_chuxian动画
    PlayEnter(){
        if (!this.heChengShi_tx_01 || !this.heChengShi_tx_02) return
        if (this._isEntered && !this._isLeaving) return

        this._isEntered = true
        this._isLeaving = false
        if (this.heChengShi_tx_01.setCompleteListener) {
            this.heChengShi_tx_01.setCompleteListener(null)
        }

        this.node.active = true
        this.heChengShi_tx_02.node.active = true
        this.heChengShi_tx_01.node.active = true
        this.heChengShi_tx_02.setAnimation(0, "HeChengShi_gs_dh", true)
        this.heChengShi_tx_01.setAnimation(0, "HeChengShi_gq_dh_chuxian", false)
    },
    //播放了enter，touch两个棋子离开时播放
    //heChengShi_tx_02隐藏
    //heChengShi_tx_01播放_xiaoshi动画,动画播放完则隐藏node
    PlayLeave(){
        if (!this.heChengShi_tx_01 || !this.heChengShi_tx_02) return
        if (!this._isEntered && !this._isLeaving) {
            this.heChengShi_tx_02.node.active = false
            this.heChengShi_tx_01.node.active = false
            this.node.active = false
            return
        }

        this._isEntered = false
        this._isLeaving = true
        this.node.active = true
        this.heChengShi_tx_02.node.active = false
        this.heChengShi_tx_01.node.active = true

        if (this.heChengShi_tx_01.setCompleteListener) {
            this.heChengShi_tx_01.setCompleteListener(() => {
                if (!this._isLeaving) return
                this._isLeaving = false
                this.heChengShi_tx_01.node.active = false
                this.node.active = false
                if (this.heChengShi_tx_01.setCompleteListener) {
                    this.heChengShi_tx_01.setCompleteListener(null)
                }
            })
        }
        this.heChengShi_tx_01.setAnimation(0, "HeChengShi_gq_dh_xiaoshi", false)
    }
});
