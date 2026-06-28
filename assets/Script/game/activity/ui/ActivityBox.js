
/**
 * 活动宝箱
 * 所有merge宝箱
 */
cc.Class({
    extends: cc.Component,

    properties: {
        btn: cc.Node,
        /**
         * dot事件数量
         */
        dot:cc.Node,
        /**
         * 倒计时标签,分钟改变时刷新一次
         */
        labelCountDown: cc.Label,
        icon:cc.Sprite,

        isleft: true,
    },
    updateMeta(meta){
        this.meta=meta
    },

    setMeta(meta, cpcb) {
        this.meta = meta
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

        let icon = this.meta.Icon()
        icon="res/Activity/icons/"+icon
        
        let metaParam = this.meta.Param()
        if (icon && icon.startsWith("http")) {
            cce.loaderLoad({url: icon, type: "png"}, function (err, v) {
                if (err != null) { Logs.Warning(err); return }
                if (!this.btn || !this.node) return

                let sprite = this.btn.getComponent(cc.Sprite)
                if (!sprite) return

                sprite.spriteFrame = new cc.SpriteFrame(v)
                CCTools.ResizeSprite(sprite)
                this.btn.x = 0//this.btn.width / 2
                this.btn.y = -this.btn.height / 2
                this.node.height = this.btn.height + 10

                CCTools.SetNodeByParam(this.labelCountDown, metaParam.badgeTime)
                
                if (cpcb) cpcb()
            }.bind(this))
        }else{
            // let resName = 'res/Activity/images/' + img
                cce.loadRes(icon, cc.SpriteFrame, function (err, v) {
                    if (err != null) { Logs.Warning(err); return }
                    if (!this.icon) return
                    this.icon.spriteFrame = v
                }.bind(this))
        }
        
    },
    setDotCount(count){
        let label=this.dot.getchildByName("label").getComponent(cc.Label)
        label.string=count>99?"99+":count
    },
    

    update(dt) {
        if (this.leftTime != null) {
            let currentTime = GameKit.TimeUtil.getCurrentTime()

            if (this.meta.IsUserTime()) {
                this.leftTime = this.meta.UserTime() - currentTime + Game.ActivityManager.GetLocalData()[this.meta.Id()].startTime
            } else {
                this.leftTime = this.meta.EndTime() - currentTime
            }

            let t = GameKit.TimeUtil.GetRemainTimeTable(this.leftTime)
            let curMinute = t.day * 24 * 60 + t.hour * 60 + t.minute
            if (this._lastMinute === curMinute) return
            this._lastMinute = curMinute

            let pad = (n) => (n < 10 ? '0' : '') + n
            let str = ""
            if (t.day > 0) str += String.format(GameKit.i18n.t("CountDay"), t.day) + " "
            str += pad(t.hour) + ":" + pad(t.minute)
            this.labelCountDown.string = str

            if (this.leftTime <= 0) {
                Game.ActivityManager.ActivityOver(this.meta.Id())
                this.leftTime = null
            }
        }
    },
});