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
        texturesSpaceTime: 0,

        textures: [cc.SpriteFrame],
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        this.texturesIndex = G.getRandomInt(0, this.textures.length)
        this.cTexturesSpaceTime = this.texturesSpaceTime
        this.particle = this.getComponent(cc.ParticleSystem)
    },

    onEnable () {
        this.texturesIndex = G.getRandomInt(0, this.textures.length)
    },

    start () {

    },

    update (dt) {
        //修改帧图
        if (this.particle && this.textures.length > 0) {
            this.cTexturesSpaceTime += dt
            if (this.cTexturesSpaceTime > this.texturesSpaceTime) {
                this.cTexturesSpaceTime = 0
                this.texturesIndex++
                this.texturesIndex = this.texturesIndex%this.textures.length
                this.particle.spriteFrame = this.textures[this.texturesIndex]
            }
        }
    },

});
