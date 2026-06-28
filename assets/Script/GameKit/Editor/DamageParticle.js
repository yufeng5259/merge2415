// Learn cc.Class:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/class.html
//  - [English] http://www.cocos2d-x.org/docs/creator/en/scripting/class.html
// Learn Attribute:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/reference/attributes.html
//  - [English] http://www.cocos2d-x.org/docs/creator/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/life-cycle-callbacks.html
//  - [English] http://www.cocos2d-x.org/docs/creator/en/scripting/life-cycle-callbacks.html

cc.Class({
    extends: cc.Component,

    properties: {
        // foo: {
        //     // ATTRIBUTES:
        //     default: null,        // The default value will be used only when the component attaching
        //                           // to a node for the first time
        //     type: cc.SpriteFrame, // optional, default is typeof default
        //     serializable: true,   // optional, default is true
        // },
        // bar: {
        //     get () {
        //         return this._bar;
        //     },
        //     set (value) {
        //         this._bar = value;
        //     }
        // },
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        this.particle = this.getComponent(cc.ParticleSystem)
        this.particle.positionType = cc.ParticleSystem.PositionType.GROUPED
    },

    start () {

    },

    onEnable() {
        if (this.particle != null) {
            this.scheduleOnce(() => {
                //this.particle.enabled = true
                //this.particle.resetSystem()
            }, 0.25)
        }
    },

    onDisable() {
        if (this.particle != null) {
            //this.particle.resetSystem()
        }
    },

    stopParticle() {
        if (this.particle != null) {
            //this.particle.resetSystem()
            //this.particle.stopSystem()
            //this.particle.enabled = false
        }
    },

    // update (dt) {},
});
