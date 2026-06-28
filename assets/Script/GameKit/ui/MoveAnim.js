//来回移动动画

cc.Class({
    extends: cc.Component,

    properties: {
        dis: 0,
        disx: 0,
        time: 0,
        delay: 0,
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        this.oldx = this.node.x
        this.oldy = this.node.y
    },

    start () {
        this.playing = true
        this.scheduleOnce(function() {
            this.playing = false
        }.bind(this), this.delay)
    },

    update (dt) {
        if (this.playing) return
        this.node.runAction(cc.sequence(
            cc.moveBy(this.time, this.disx, this.dis).easing(cce.CCEaseTypes.GetEasing(cce.CCEaseTypes.Types.easeInOut)),
            cc.moveBy(this.time, -this.disx, -this.dis).easing(cce.CCEaseTypes.GetEasing(cce.CCEaseTypes.Types.easeInOut)),
            cc.delayTime(this.delay),
            //cc.callFunc(function(){ this.playing = false }, this)
        ).repeatForever())
        this.playing = true
    },

    stop() {
        this.scheduleOnce(function() {
            this.node.x = this.oldx
            this.node.y = this.oldy
            this.node.stopAllActions()
            this.unscheduleAllCallbacks()
        }.bind(this), 0.1)
    },
});
