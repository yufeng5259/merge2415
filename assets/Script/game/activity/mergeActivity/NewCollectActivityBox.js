let ActivityBadge = require("ActivityBadge")
let ContentModel = require("ContentModel")
/**
 * 收集活动
 */
cc.Class({
    extends: ActivityBadge,

    properties: {
        progress: cc.ProgressBar,
        progress_label:cc.Label,
        miniIcon: cc.Sprite,
        rewardItem:ContentModel

    },
    setMeta(meta, cpcb) {
        this.meta = meta
        this.userdata = Game.SUserActivity.GetActivityData(this.meta.Id())
        
        
        
        if (this.btn) {
            this.btn.on("click", function() {
                if (GamePlay.instance.isBusy()) return
                let icon_goto = this.meta.IconGoto()
                if (icon_goto == "panel") {
                    UIRoot.instance.openChildWindow(this.meta.Panel(), {meta: this.meta})
                } else if (icon_goto == "window") {
                    require(this.meta.Panel()).Show(this.meta)
                } else {
                    UIRoot.instance.openChildWindow(icon_goto, {meta: this.meta})
                }
            }.bind(this), this)
        }
        if (this.labelCountDown) {

            this.leftTime = 0

            this.update(0)
        }

        
        let metaParam = this.meta.Param()
        let symbolId = metaParam.symbolId
        this.icon.spriteFrame = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.SlotSymbol, symbolId.toString())

        this.miniIcon.spriteFrame = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.SlotSymbol, symbolId.toString())

        let {currentId,currentCount,limitedTime}=this.userdata
        currentId = currentId || 1
        currentCount = currentCount || 0
        let currentNeed = Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollect, currentId)
        if (currentNeed) {
            this.progress.progress = currentCount / currentNeed
            this.progress_label.string = currentCount + " / " + currentNeed
        }

        let currentGet = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollectReward, currentId))
        if (currentGet) {
            this.rewardItem.show(currentGet)
        }

        this.oldCurrentId = currentId
        this.oldCurrentCount = currentCount
    },
    /**
     * 1.当活动收集的数量变化时执行
     * 2.进度条要有变化的动画，到达升级的位置时，播放领取奖励动画，金币，体力，钻石直接飞到相应位置，箱子则执行开箱子逻辑
     * 3.当领取奖励后如果还有增加数据则继续执行2
     */
    updateShow(){
        this.userdata = Game.SUserActivity.GetActivityData(this.meta.Id())
        let currentCount = this.userdata.currentCount || 0
        let currentId = this.userdata.currentId || 1
        let currentNeed = Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollect, currentId)

        if ((!this.oldCurrentId || this.oldCurrentId == currentId) &&
            currentId === Game.ActivityManager.Constance.slotCollectMaxId && currentCount === currentNeed) {
            return
        }

        let oldCurrentId = this.oldCurrentId
        let oldCurrentCount = this.oldCurrentCount

        let _playAnim = (animCount, fromCount, need) => {
            let animStep = Math.ceil(animCount / 20)
            let animTimes = Math.ceil(animCount / animStep)
            let animDelay = Math.max(0.1, 0.3 - Math.max(0, animCount - 5) * 0.03)
            for (let i = 0; i < animTimes; i++) {
                this.scheduleOnce(() => {
                    let cc1 = Math.min(fromCount + (i + 1) * animStep, need)
                    this.progress.progress = cc1 / need
                    this.progress_label.string = cc1 + " / " + need
                    GameKit.SoundManager.playSound("HammersThrow-01")
                }, (i + 1) * animDelay)
            }
            return animTimes * animDelay + 0.3
        }

        let _showFinal = () => {
            this.progress.progress = currentCount / currentNeed
            this.progress_label.string = currentCount + " / " + currentNeed
            let currentGet = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollectReward, currentId))
            if (currentGet) {
                this.rewardItem.show(currentGet)
            }
        }

        let showAdd = () => {
            if (oldCurrentId != null && (oldCurrentId !== currentId || (oldCurrentId == currentId && currentCount == currentNeed))) {
                let lastNeed = Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollect, oldCurrentId)
                let animCount = lastNeed - oldCurrentCount
                let animTime = _playAnim(animCount, oldCurrentCount, lastNeed)
                this.scheduleOnce(() => {
                    oldCurrentId++
                    oldCurrentCount = 0
                    if (oldCurrentId > Game.ActivityManager.Constance.slotCollectMaxId) {
                        oldCurrentId = null
                        oldCurrentCount = null
                        _showFinal()
                        return
                    }
                    let nextGet = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollectReward, oldCurrentId))
                    if (nextGet) {
                        this.rewardItem.show(nextGet)
                    }
                    let nextNeed = Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollect, oldCurrentId)
                    this.progress.progress = 0
                    this.progress_label.string = "0 / " + nextNeed
                    showAdd()
                }, animTime)
            } else if (oldCurrentCount != null && oldCurrentCount !== currentCount) {
                let animCount = currentCount - oldCurrentCount
                let animTime = _playAnim(animCount, oldCurrentCount, currentNeed)
                this.scheduleOnce(() => {
                    _showFinal()
                }, animTime)
            } else {
                _showFinal()
            }
        }
        showAdd()

        this.oldCurrentCount = currentCount
        this.oldCurrentId = currentId
    }
});