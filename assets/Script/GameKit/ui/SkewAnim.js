//变形动画

cc.Class({
    extends: cc.Component,

    properties: {
        minX: 0,
        maxX: 0,
        minY: 0,
        maxY: 0,
        time: 0,
        delay: 0,
    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    start () {
        this.playing = true
        this.node.skewX = this.minX
        this.node.skewY = this.minY
        this.scheduleOnce(function() {
            this.playing = false
        }.bind(this), this.delay)
    },

    update (dt) {
        if (this.playing) return
        this.node.runAction(cc.sequence(
            cc.skewTo(this.time, this.maxX, this.maxY).easing(cce.CCEaseTypes.GetEasing(cce.CCEaseTypes.Types.easeInOut)),
            cc.skewTo(this.time, this.minX, this.minY).easing(cce.CCEaseTypes.GetEasing(cce.CCEaseTypes.Types.easeInOut)),
            cc.delayTime(this.delay),
            //cc.callFunc(function(){ this.playing = false }, this)
        ).repeatForever())
        this.playing = true
    },

    stop() {
        this.scheduleOnce(function() {
            this.node.stopAllActions()
            this.unscheduleAllCallbacks()
        }.bind(this), 0.1)
    },
});
