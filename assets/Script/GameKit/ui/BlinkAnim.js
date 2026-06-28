//闪烁

cc.Class({
    extends: cc.Component,

    properties: {
        minAlpha: 75,
        maxAlpha: 255,
        duration: 1,
        delay: 0,
    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    start () {
        this.executingFlag = false;
    },

    update (dt) {
        if (this.executingFlag)
        {
            return;
        }
        this.executingFlag = true;

        this.node.runAction(cc.sequence(
            cc.fadeTo(this.duration, this.minAlpha).easing(cc.easeQuadraticActionInOut()), 
            cc.fadeTo(this.duration, this.maxAlpha).easing(cc.easeQuadraticActionInOut()), 
            cc.delayTime(this.delay)
        ).repeatForever())
    },

    stop() {
        this.scheduleOnce(function() {
            this.node.stopAllActions()
            this.unscheduleAllCallbacks()
        }.bind(this), 0.1)
    },
});
