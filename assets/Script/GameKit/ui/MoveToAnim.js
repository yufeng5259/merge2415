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
        
    },

    start () {
        this.playing = true
        
    },
    onStar(cb,pam){

        this.cb = cb
        this.pam = pam;
        this.playing = true
        this.scheduleOnce(function() {
            this.playing = false
        }.bind(this), this.delay)
        this.oldx = this.node.x
        // this.oldy = this.node.y
    },
    update (dt) {
        if (this.playing) return
        let self = this;
        this.node.runAction(cc.sequence(
            cc.moveBy(this.time, this.disx, this.dis).easing(cce.CCEaseTypes.GetEasing(cce.CCEaseTypes.Types.easeInOut)),
            cc.delayTime(this.delay),
            cc.callFunc(function(){
                if(self.cb){
                    self.cb(self.pam);
                }
            }),
        ))
        this.playing = true
    },

    stop() {
        this.scheduleOnce(function() {
            this.node.x = this.oldx
            // this.node.y = this.oldy
            this.node.stopAllActions()
            this.unscheduleAllCallbacks()
        }.bind(this), 0.1)
    },
});
