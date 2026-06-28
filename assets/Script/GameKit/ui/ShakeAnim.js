//震动动画

cc.Class({
    extends: cc.Component,

    properties: {
        time: 0,
        wait: 0,
        delay: 0,
        degree: 5,
    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    start () {
        this.playing = true
        this.scheduleOnce(function() {
            this.playing = false
        }.bind(this), this.delay)
    },

    update (dt) {
        if (this.playing) return
        this.node.runAction(cc.sequence(cc.rotateTo(this.time/8, -this.degree), cc.rotateTo(this.time/4, this.degree), cc.rotateTo(this.time/4, -this.degree), cc.rotateTo(this.time/4, this.degree), cc.rotateTo(this.time/8, 0), cc.delayTime(this.wait)).repeatForever())
        this.playing = true
    },

    stop() {
        this.scheduleOnce(function() {
            this.node.stopAllActions()
            this.unscheduleAllCallbacks()
        }.bind(this), 0.1)
    },
});
