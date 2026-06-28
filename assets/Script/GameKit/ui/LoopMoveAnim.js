//来回移动动画

cc.Class({
    extends: cc.Component,

    properties: {
        disx: 0,
        disy: 0,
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
            // cc.callFunc(() => {
            //     this.node.x = this.oldx
            //     this.node.y = this.oldy
            // }, this),
            cc.moveBy(this.time, this.disx, this.disy),
            cc.moveBy(this.time, -this.disx, -this.disy),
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
