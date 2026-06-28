// Learn cc.Class:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/class.html
//  - [English] http://www.cocos2d-x.org/docs/creator/en/scripting/class.html
// Learn Attribute:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/reference/attributes.html
//  - [English] http://www.cocos2d-x.org/docs/creator/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/life-cycle-callbacks.html
//  - [English] http://www.cocos2d-x.org/docs/creator/en/scripting/life-cycle-callbacks.html

var SpriteGray = cc.Class({
    extends: cc.Component,

    properties: {
        _gray: false,
        gray: {
            get: function () {
                return this._gray;
            },
            set: function (value, force) {
                this._gray = value
                this.onLoad()
            },
        }
    },

    editor: CC_EDITOR && {
        requireComponent: cc.Sprite,
        executeInEditMode: true,
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        if (this.getComponent(cc.Sprite) == null) return
        let st = this.gray?1:0
        let mm = st==1?cc.Material.getBuiltinMaterial("2d-gray-sprite"):cc.Material.getBuiltinMaterial("2d-sprite")
        this.getComponent(cc.Sprite).setMaterial(0,mm);
    },

    // start () {},

    // update (dt) {},
});

SpriteGray.SetGray = function(sprite, gray) {
    if (!sprite || !sprite.node) return

    var sg = sprite.node.getComponent(SpriteGray)
    if (sg == null) {
        sg = sprite.node.addComponent(SpriteGray)
    }
    sg.gray = gray
}