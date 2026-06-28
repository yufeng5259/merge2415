
cc.Class({
    extends: cc.Component,

    properties: {
        light:  cc.Node,
        shield:    cc.Node,
    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    start () {

    },

    // update (dt) {},

    play(posX, posY, waitTime, cb){
        var self = this
        this.node.active = true
        
        this.light.scaleX = 0
        this.light.scaleY = 0

        this.shield.scaleX = 0
        this.shield.scaleY = 0

        this.light.stopAllActions()
        this.light.runAction(cc.scaleTo(0.3, 1).easing(cc.easeBackOut()))
        this.shield.stopAllActions()
        this.shield.runAction(cc.scaleTo(0.3, 1).easing(cc.easeBackOut()))

        //self.node.x = 0
        //self.node.y = 0
        //self.node.scale = 1
        let duration = 1

        let seq3 = cc.sequence(cc.delayTime(waitTime), cc.spawn(cc.moveBy(duration, posX, 0), cc.moveBy(duration, 0, posY).easing(cc.easeBackIn(1.5)), cc.scaleTo(duration, 0.1).easing(cc.easeQuadraticActionIn())), cc.callFunc(function(){
            if(cb != null){
                cb()
            }
            self.node.active = false
        }))
        this.node.runAction(seq3)
    },

    stop(){
        this.light.stopAllActions()
        this.shield.stopAllActions()
        this.node.stopAllActions()
        this.node.active = false
    }
});
