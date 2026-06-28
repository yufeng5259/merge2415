// Learn cc.Class:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/class.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html

cc.Class({
    extends: cc.Component,

    properties: {
        skeleton:sp.Skeleton,//收集动画
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        this._skeletonPool = new cc.NodePool()
        if (this.skeleton) {
            this.skeleton.node.active = false
        }
    },

    start () {

    },
    //收集动画
    //执行PlayCoinFlyToTargetAnim飞到目标时在目标位置播放，播放完隐藏
    PlayEnter(options){
        if (!this.skeleton) return

        this.node.active = true
        options = options || {}
        let effectNode = this._skeletonPool.get()
        if (!effectNode) {
            effectNode = cc.instantiate(this.skeleton.node)
        }
        effectNode.parent = options.parent || this.skeleton.node.parent
        effectNode.position = options.position || this.skeleton.node.position
        effectNode.scale = this.skeleton.node.scale
        effectNode.rotation = this.skeleton.node.rotation
        effectNode.opacity = 255
        effectNode.active = true
        if (options.siblingIndex !== undefined && effectNode.parent) {
            effectNode.setSiblingIndex(Math.max(0, options.siblingIndex))
        }

        let effectSkeleton = effectNode.getComponent(sp.Skeleton)
        if (!effectSkeleton) {
            effectNode.destroy()
            return
        }
        if (effectSkeleton.setCompleteListener) {
            effectSkeleton.setCompleteListener(() => {
                if (!cc.isValid(effectNode)) return
                effectNode.active = false
                if (effectSkeleton.setCompleteListener) {
                    effectSkeleton.setCompleteListener(null)
                }
                this._skeletonPool.put(effectNode)
            })
        }
        effectSkeleton.setAnimation(0, "JueSe_QiZi_hecheng", false)
    }

    // update (dt) {},
});
