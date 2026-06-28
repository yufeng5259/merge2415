
cc.Class({
    extends: cc.Component,

    properties: {
        path: "",
    },

    onEnable () {
        this.load()
    },

    load() {
        let sprite = this.getComponent(cc.Sprite)
        if (!sprite) return
        if (sprite.spriteFrame) return

        cce.loadRes(this.path, cc.SpriteFrame, function (err, v) {
            if (!err && v != null && sprite) {
                sprite.spriteFrame = v
            }
        }.bind(this));
    },

    onDestroy() {
        let sprite = this.getComponent(cc.Sprite)
        cce.releaseSpriteFrame(sprite)
    }

    // update (dt) {},
});
