cc.Class({
    extends: cc.Component,

    properties: {
        skeleton:   sp.Skeleton,
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        this.node.active = false
        this.isPlaying = false
    },

    start () {

    },

    playOnce(animationName, cb){
        var self = this
        self.isPlaying = true
        self.node.active = true
        self.skeleton.setAnimation(0, animationName, false)
        self.skeleton.setToSetupPose()
        self.skeleton.setCompleteListener(function(){
            self.node.active = false
            self.isPlaying = false
            if(cb != null){
                cb()               
            }
        })
    },

    playLoop(animationName){
        var self = this
        self.isPlaying = true
        self.node.active = true
        self.skeleton.setAnimation(0, animationName, true)
        self.skeleton.setToSetupPose()
    },

    stop(){
        if(this.isPlaying){
            this.isPlaying = false
            this.node.active = false
        }
    }

    // update (dt) {},
});
