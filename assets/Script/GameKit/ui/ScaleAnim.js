//缩放动画

cc.Class({
    extends: cc.Component,

    properties: {
        minX: 1,
        maxX: 1,
        minY: 1,
        maxY: 1,
        time: 0,
        delay: 0,
    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    start () {
        this.isstop=false
        this.playing = true
        this.node.scaleX = this.minX
        this.node.scaleY = this.minY
        this.scheduleOnce(function() {
            this.playing = false
        }.bind(this), this.delay)
    },

    update (dt) {
        if(this.isstop) return
        if (this.playing) return
        this.node.runAction(cc.sequence(
            cc.scaleTo(this.time, this.maxX, this.maxY).easing(cce.CCEaseTypes.GetEasing(cce.CCEaseTypes.Types.easeInOut)),
            cc.scaleTo(this.time, this.minX, this.minY).easing(cce.CCEaseTypes.GetEasing(cce.CCEaseTypes.Types.easeInOut)),
            cc.delayTime(this.delay),
            //cc.callFunc(function(){ this.playing = false }, this)
        ).repeatForever())
        this.playing = true
    },

    stop() {
        this.isstop=true
        this.scheduleOnce(function() {
            this.node.stopAllActions()
            this.unscheduleAllCallbacks()
        }.bind(this), 0.1)
    },
    play() {
        this.isstop=false
        this.playing = true
        this.node.scaleX = this.minX
        this.node.scaleY = this.minY
        this.scheduleOnce(function() {
            this.playing = false
        }.bind(this), this.delay)
    },
});
