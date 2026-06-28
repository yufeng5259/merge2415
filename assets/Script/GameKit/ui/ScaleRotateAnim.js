//缩放动画

cc.Class({
    extends: cc.Component,

    properties: {
        minX: 1,
        maxX: 1,
        minY: 1,
        maxY: 1,
        fromRotation:0,
        toRotation:0,
        time: 0,
        delay: 0,
    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    start () {
        this.playing = true
        this.node.scaleX = this.minX
        this.node.scaleY = this.minY
        this.scheduleOnce(function() {
            this.playing = false
        }.bind(this), this.delay)
    },

    update (dt) {
        if (this.playing) return
        let scaleAct=cc.sequence(
            cc.scaleTo(this.time, this.maxX, this.maxY).easing(cce.CCEaseTypes.GetEasing(cce.CCEaseTypes.Types.easeInOut)),
            cc.scaleTo(this.time, this.minX, this.minY).easing(cce.CCEaseTypes.GetEasing(cce.CCEaseTypes.Types.easeInOut)),
            // cc.delayTime(this.delay),
            //cc.callFunc(function(){ this.playing = false }, this)
        )
        let rotateAct=cc.sequence(
            cc.rotateTo(this.time, this.toRotation).easing(cce.CCEaseTypes.GetEasing(cce.CCEaseTypes.Types.easeInOut)),
            cc.rotateTo(this.time, this.fromRotation).easing(cce.CCEaseTypes.GetEasing(cce.CCEaseTypes.Types.easeInOut)),
            // cc.delayTime(this.delay),
            //cc.callFunc(function(){ this.playing = false }, this)
        )

        // this.node.runAction(
        //     cc.sequence(
        //         cc.spawn(scaleAct,rotateAct)
        //         cc.delayTime(this.delay)
        // ))

        this.schedule(()=>{
            this.node.runAction(
                    cc.sequence(
                        cc.spawn(scaleAct,rotateAct),
                        cc.delayTime(this.delay)
                ))
        },4)
        this.playing = true
    },

    stop() {
        this.scheduleOnce(function() {
            this.node.stopAllActions()
            this.unscheduleAllCallbacks()
        }.bind(this), 0.1)
    },
    onDestroy(){
        this.unscheduleAllCallbacks()
    }
});
