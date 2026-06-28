//保持长宽比

var ratioType = cc.Enum({
    free: 0,
    width: 1,
    height: 2,
})

var fixedSizeRatio = cc.Class({
    extends: cc.Component,

    properties: {
        type: {
            default: ratioType.free,
            type: ratioType,
            animatable: false,
            notify: function () {
                this.width = this.node.width
                this.height = this.node.height
            }
        },

        keepRawRatio: false
    },

    editor: {
        executionOrder: -1,
        executeInEditMode: true
    },

    start () {
        if (this.inited) return
        this.width = this.node.width
        this.height = this.node.height
        this.sprite = this.getComponent(cc.Sprite)
        if (this.sprite) this.spriteFrame = this.sprite.spriteFrame
        this.inited = true

        if (this.sprite && (this.sprite._sizeMode == 1 || this.sprite._sizeMode == 2)) {
            this.sprite._sizeMode = 0
            this.keepRawRatio = true
        }

        if (CCTools.WidgetUpdateAlignment(this)) {
            this.update(0)
        }
    },

    update (dt) {
        if (this.type === ratioType.free) return

        if (this.sprite && this.spriteFrame != this.sprite.spriteFrame) {
            this.spriteFrame = this.sprite.spriteFrame
            if (this.type === ratioType.width) {
                let rwidth = this.width
                if (this.keepRawRatio && this.sprite) CCTools.ResizeSprite(this.sprite)
                this.setWidth()
                this.node.width = rwidth
            } else {
                let rheight = this.height
                if (this.keepRawRatio && this.sprite) CCTools.ResizeSprite(this.sprite)
                this.setHeight()
                this.node.height = rheight
            }
        }

        if (this.width !== this.node.width || this.height !== this.node.height) {
            if (this.type === ratioType.width) {
                this.node.height = this.node.width * this.height / this.width
            } else {
                this.node.width = this.node.height * this.width / this.height
            }
            this.width = this.node.width
            this.height = this.node.height
        }
    },

    setWidth() {
        this.type = ratioType.width
        this.width = this.node.width
        this.height = this.node.height
        this.sprite = this.getComponent(cc.Sprite)
        if (this.sprite) this.spriteFrame = this.sprite.spriteFrame
        this.inited = true
    },

    setHeight() {
        this.type = ratioType.height
        this.width = this.node.width
        this.height = this.node.height
        this.sprite = this.getComponent(cc.Sprite)
        if (this.sprite) this.spriteFrame = this.sprite.spriteFrame
        this.inited = true
    },
});

//将图片限制在指定尺寸内进行等比缩放
fixedSizeRatio.fitSpriteInRange = function(sprite, range) {
    sprite = sprite.node
    if (range == null) range = cc.v2(sprite.width, sprite.height)

    let fix = sprite.getComponent(fixedSizeRatio)
    if (fix && fix.keepRawRatio) {
        fix.sprite = fix.getComponent(cc.Sprite)
        if (fix.sprite) CCTools.ResizeSprite(fix.sprite)
    }

    if (sprite.width > range.x || sprite.height > range.y) {
        let isWidth = (sprite.width / range.x) > (sprite.height / range.y) ? true : false
        if (fix == null) fix = sprite.addComponent(fixedSizeRatio)
        if (isWidth) {
            fix.setWidth()
            sprite.width = range.x
        } else {
            fix.setHeight()
            sprite.height = range.y
        }
        fix.update(0)
    }
}

fixedSizeRatio.fitByHeight = function(sprite, height) {
    if (!sprite || !sprite.node) return
    sprite = sprite.node
    if (height == null) height = sprite.height

    CCTools.ResizeSprite(sprite)
    if (sprite.getComponent(cc.Sprite))sprite.getComponent(cc.Sprite).sizeMode = cc.Sprite.SizeMode.CUSTOM

    let fix = sprite.getComponent(fixedSizeRatio)
    if (fix == null) fix = sprite.addComponent(fixedSizeRatio)
    fix.setHeight()
    sprite.height = height
    fix.update(0)
}

//将图片限制在指定尺寸内进行等比缩放
fixedSizeRatio.fitSpriteInRange2 = function(sprite, range,originSize) {
    sprite = sprite.node
    if (range == null) range = cc.v2(sprite.width, sprite.height)

    let sc1=range.x/originSize.x
    let sc2=range.y/originSize.y
    let sc=1
    if(sc1>1||sc2>1){
        sc=Math.min(sc1,sc2)
    }else{
        sc=Math.max(sc1,sc2)
    }
    sprite.node.width=sc*originSize.x
    sprite.node.height=sc*originSize.y
}