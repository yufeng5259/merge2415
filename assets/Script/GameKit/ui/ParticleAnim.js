
cc.Class({
    extends: cc.Component,

    properties: {
        anim:     cc.ParticleSystem
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        this.node.active = false
        this.anim.stopSystem()
        this.completeCallback = null
    },

    start () {

    },

    play(x, y, delay, cb){
        var self = this
        self.node.active = true
        self.completeCb = cb
        self.node.x = x
        self.node.y = y
        
        self.scheduleOnce(function(){
            self.anim.resetSystem()
        }, delay) 
        
        self.scheduleOnce(function(){
            if(self.completeCb != null){
                self.completeCb()
            }
            self.node.active = false
        }, this.anim.duration + this.anim.life + this.anim.lifeVar)

    },

    stop(){
        this.unscheduleAllCallbacks()
        this.node.active = false
    }
});
