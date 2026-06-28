cc.Class({
    extends: cc.Component,

    properties: {
        skeleton:   sp.Skeleton,
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        this.node.active = false
    },

    start () {

    },

    play(cb){
        var self = this
        self.node.active = true
        self.skeleton.setAnimation(0, "animation", false)
        self.skeleton.setToSetupPose()
        self.skeleton.setCompleteListener(function(){
            self.node.active = false
            if(cb != null){
                cb()               
            }
        })
    },

    stop(){
        this.node.active = false
    }

    // update (dt) {},
});
