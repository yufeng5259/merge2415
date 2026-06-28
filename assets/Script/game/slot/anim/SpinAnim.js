
cc.Class({
    extends: cc.Component,

    properties: {
        light:  cc.Node,
        spin:    cc.Node,
    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    start () {

    },

    // update (dt) {},

    play(posX, posY, waitTime, cb){
        var self = this
        this.node.active = true
        
        this.light.scaleX = 0.2
        this.light.scaleY = 0.2

        this.spin.scaleX = 0
        this.spin.scaleY = 0

        this.light.runAction(cc.scaleTo(0.3, 1).easing(cc.easeBackOut()))
        this.spin.stopAllActions()
        this.spin.runAction(cc.scaleTo(0.3, 1, 1).easing(cc.easeBackOut()))

        self.node.x = 0
        self.node.y = 0
        self.node.scale = 1
        let duration = 1.2

        let seq3 = cc.sequence(cc.delayTime(waitTime), cc.spawn(cc.moveBy(duration, posX, 0), cc.moveBy(duration, 0, posY).easing(cc.easeBackIn(1.2)), cc.scaleTo(duration, 0.1).easing(cc.easeQuadraticActionIn())), cc.callFunc(function(){
            if(cb != null){
                cb()
            }
            self.node.active = false
            GameKit.SoundManager.playSound("spins_bar")
        }))
        this.node.runAction(seq3)
    },

    playToTarget(globalFromPos, globalToPos, waitTime, cb){
        var self = this
        this.node.active = true
        
        this.light.scaleX = 0.2
        this.light.scaleY = 0.2

        this.spin.scaleX = 0
        this.spin.scaleY = 0

        this.light.runAction(cc.scaleTo(0.3, 1).easing(cc.easeBackOut()))
        this.spin.stopAllActions()
        this.spin.runAction(cc.scaleTo(0.3, 1, 1).easing(cc.easeBackOut()))

        let fromPos = this.node.parent.convertToNodeSpaceAR(globalFromPos)
        let toPos = this.node.parent.convertToNodeSpaceAR(globalToPos)
        let posX = toPos.x - fromPos.x
        let posY = toPos.y - fromPos.y

        self.node.x = fromPos.x
        self.node.y = fromPos.y
        self.node.scale = 1
        let duration = 1.2

        let seq3 = cc.sequence(cc.delayTime(waitTime), cc.spawn(cc.moveBy(duration, posX, posY).easing(cc.easeBackIn(1.2)), cc.scaleTo(duration, 0.1).easing(cc.easeQuadraticActionIn())), cc.callFunc(function(){
            if(cb != null){
                cb()
            }
            self.node.active = false
            GameKit.SoundManager.playSound("spins_bar")
        }))
        this.node.runAction(seq3)
    },

    stop(){
        this.light.stopAllActions()
        this.spin.stopAllActions()
        this.node.stopAllActions()
        this.node.active = false
    }
});
