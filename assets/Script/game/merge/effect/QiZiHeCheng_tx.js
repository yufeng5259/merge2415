// Learn cc.Class:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/class.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html

cc.Class({
    extends: cc.Component,

    properties: {
        skeleton:sp.Skeleton,//棋子合成时播放的动画,
        skeletonDatas:[sp.SkeletonData]
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        this._skeletonPool = new cc.NodePool()
        this.node.active = false
        if (this.skeleton) {
            this.skeleton.node.active = false
        }
    },

    start () {

    },
    //棋子合成时在棋子位置播放动效,不同等级要播放不要spine数据
    PlayEnter(options){
        if (!this.skeleton) return

        options = options || {}
        let fromLevel = parseInt(options.fromLevel || 0, 10)
        let toLevel = parseInt(options.toLevel || 0, 10)
        if (fromLevel < 3 || toLevel <= fromLevel) return

        let animFromLevel = Math.min(fromLevel, 10)
        let animToLevel = Math.min(toLevel, 11)
        let skeletonData = this.skeletonDatas && this.skeletonDatas[animFromLevel - 3]
        if (!skeletonData) return

        this.node.active = true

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

        effectSkeleton.skeletonData = skeletonData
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
        effectSkeleton.setAnimation(0, "HeCheng_shengji_" + animFromLevel + "-" + animToLevel, false)
    }

    // update (dt) {},
});
