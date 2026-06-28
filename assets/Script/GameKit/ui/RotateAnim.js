//旋转动画

cc.Class({
    extends: cc.Component,

    properties: {
        time: 0,
        delay: 0,
        clockwise: true,
        outDegree: 0,
        step: 0,
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        this.oldRotate = this.node.rotation
    },

    start () {
        this.playing = true
        this.scheduleOnce(function() {
            this.playing = false
        }.bind(this), this.delay)
    },

    update (dt) {
        if (this.playing) return
        // this.node.runAction(cc.sequence(
        //     cc.rotateBy(this.time, 360),
        //     cc.callFunc(function(){ this.playing = false }, this)
        // ))
        if (this.action) {
            this.node.stopAction(this.action)
            this.action = null
        }

        if (this.step === 0) {
            if (this.outDegree != 0) {
                this.action = cc.sequence(
                    cc.rotateBy(this.time/2, this.clockwise ? (this.outDegree/2) : (-this.outDegree/2)).easing(cce.CCEaseTypes.GetEasing(cce.CCEaseTypes.Types.easeOut)),
                    cc.rotateBy(this.time, this.clockwise ? -this.outDegree : this.outDegree).easing(cce.CCEaseTypes.GetEasing(cce.CCEaseTypes.Types.easeInOut)),
                    cc.rotateBy(this.time/2, this.clockwise ? (this.outDegree/2) : (-this.outDegree/2)).easing(cce.CCEaseTypes.GetEasing(cce.CCEaseTypes.Types.easeIn)),
                    cc.delayTime(this.delay),
                ).repeatForever()
                this.node.runAction(this.action)
            } else {
                this.action = cc.sequence(
                    cc.rotateBy(this.time, this.clockwise == true?360:-360),
                    cc.delayTime(this.delay),
                ).repeatForever()
                this.node.runAction(this.action)
            }
        } else {
            this.action = cc.sequence(
                cc.rotateBy(0.0001, this.clockwise == true?this.step:-this.step),
                cc.delayTime(this.time*this.step/360),
            ).repeatForever()
            this.node.runAction(this.action)
        }
        this.playing = true
    },

    stop() {
        this.scheduleOnce(function() {
            this.node.rotation = this.oldRotate
            this.node.stopAllActions()
            this.unscheduleAllCallbacks()
        }.bind(this), 0.1)
    },
});
