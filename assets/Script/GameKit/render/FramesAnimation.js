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
        /** 设定动画播放间隔时间（秒） */
        texturesSpaceTime: 0,
        sprite: cc.Sprite,

        textures: [cc.SpriteFrame],
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        this.texturesIndex = G.getRandomInt(0, this.textures.length)
        /** 动画播放间隔时间 */
        this.cTexturesSpaceTime = this.texturesSpaceTime
        this.animation = this.getComponent(cc.Animation)
        
        // 如果 sprite 没有设置，尝试从 animation 的子对象中查找 Sprite 组件
        if (!this.sprite && this.animation) {
            // 查找子对象中的 Sprite 组件
            let children = this.animation.node.children
            for (let i = 0; i < children.length; i++) {
                let sprite = children[i].getComponent(cc.Sprite)
                if (sprite) {
                    this.sprite = sprite
                    break
                }
            }
        }
    },

    onEnable () {
        this.texturesIndex = G.getRandomInt(0, this.textures.length)
    },

    start () {

    },
    /** 设置动画帧图 数组[cc.SpriteFrame]*/
    SetTextures(textures){
        if (!textures || textures.length === 0) {
            return
        }
        this.textures = textures
        this.texturesIndex = G.getRandomInt(0, this.textures.length)
        this.cTexturesSpaceTime = 0  // 重置计时器，让下一帧立即更新
        if (this.sprite && this.textures.length > 0) {
            this.sprite.spriteFrame = this.textures[this.texturesIndex]
        }
    },

    /** 检查动画是否正在播放 */
    _checkAnimationPlaying() {
        if (!this.animation) {
            return false
        }
        let animState = this.animation.getAnimationState(this.animation.defaultClip ? this.animation.defaultClip.name : '')
        if (animState) {
            return animState.isPlaying
        } else {
            // 如果没有默认动画，检查所有动画状态
            let clips = this.animation.getClips()
            for (let i = 0; i < clips.length; i++) {
                let state = this.animation.getAnimationState(clips[i].name)
                if (state && state.isPlaying) {
                    return true
                }
            }
        }
        return false
    },

    update (dt) {
        // 修改帧图：在动画播放时更换 sprite 的图片
        if (this.sprite && this.textures.length > 0 && this.animation&&this.node.active) {
            // 检查动画是否正在播放
            let isPlaying = this._checkAnimationPlaying()
            
            // 只有在动画播放时才更新帧图索引
            if (isPlaying) {
                this.cTexturesSpaceTime += dt
                if (this.cTexturesSpaceTime >= this.texturesSpaceTime) {
                    this.cTexturesSpaceTime = 0
                    this.texturesIndex++
                    // 确保索引在有效范围内
                    if (this.texturesIndex >= this.textures.length) {
                        this.texturesIndex = 0
                    }
                }
            }
        }
    },

    lateUpdate (dt) {
        // 在动画更新之后更新spriteFrame，确保不会被动画覆盖
        // cc.Animation会在update中更新spriteFrame，所以需要在lateUpdate中重新设置
        if (this.sprite && this.textures.length > 0 && this.animation) {
            // 检查动画是否正在播放
            let isPlaying = this._checkAnimationPlaying()
            
            // 只有在动画播放时才更新帧图
            if (isPlaying) {
                if (this.texturesIndex < this.textures.length && this.textures[this.texturesIndex]) {
                    this.sprite.spriteFrame = this.textures[this.texturesIndex]
                }
            }
        }
    },

});
