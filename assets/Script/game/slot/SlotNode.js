var SlotNode = cc.Class({
    extends: cc.Component,

    ctor() {
        this.inited = false
        this.isSpining = false
        this.oldTimeLimt = (typeof GameKit !== "undefined" && GameKit.TimeUtil) ? GameKit.TimeUtil.getCurrentTime() : 0
    },

    properties: {
        spinAnim: require('SpinAnim'),
        shieldAnims: [require('ShieldAnim')],
        spinAddNumAnim: cc.Node,

        activityRoot: require('SlotActivityNode'),

        coinFlyToTargetAnim: require('CoinFlyToTargetAnim'),
    },

    onLoad() {
        this.node.slotNode = this

        this.userinfo = this.getComponent('UserInfoModel')
        if (this.userinfo) {
            this.userinfo.show(Game.SUser)
        }

        if (this.activityRoot) {
            this.activityRoot.showActivity()
        }
    },

    onstart() {
        this.userinfo = this.getComponent('UserInfoModel')
        if (this.userinfo) {
            this.userinfo.show(Game.SUser)
        }
        if (this.activityRoot) {
            this.activityRoot.showActivity()
        }
    },

    showStoreAddSpinAnim(value, posX = 20, posY = -250, waitTime = 0.5, cb) {
        let spinAnim = GameMainWindow.instance && GameMainWindow.instance.spinAnim
        if (!spinAnim) {
            this.showSpinAddNumAnim(value)
            if (cb) cb()
            return
        }

        spinAnim.play(posX, posY, waitTime, () => {
            if (this.userinfo && this.userinfo.playApAnim) {
                this.userinfo.playApAnim(() => {
                    this.makeIdle()
                    if (cb) cb()
                })
            } else {
                this.showSpinAddNumAnim(value)
                if (cb) cb()
            }
        })
    },

    onDestroy() {
        this.Clear()
    },

    Clear() {
        if (this._cleared) return
        this._cleared = true

        if (this.mergeNodeUI) {
            if (this.mergeNodeUI.ClearAll) {
                this.mergeNodeUI.ClearAll()
            }
            if (this.mergeNodeUI.node) {
                this.mergeNodeUI.node.destroy()
            }
            this.mergeNodeUI = null
            this.mergeLevelNode = null
        }
        if (this.activityRoot) {
            this.activityRoot.hideAll()
        }
        this.stopOldSlotAnims()
        if (this.userinfo) {
            this.userinfo.onClose()
            this.userinfo = null
        }
        if (this.node) {
            this.node.slotNode = null
        }
    },

    stopOldSlotAnims() {
        this.stopAnim(this.spinAnim)
        this.stopAnimList(this.shieldAnims)
    },

    stopAnim(anim) {
        if (anim && anim.stop) {
            anim.stop()
        }
    },

    stopAnimList(anims) {
        if (!anims) return
        for (let i = 0; i < anims.length; i++) {
            this.stopAnim(anims[i])
        }
    },


    makeIdle() {
        this.isSpining = false
    },

    showSpinAddNumAnim(num, noUpdate) {
        this.spinAddNumAnim = GameMainWindow.instance && GameMainWindow.instance.spinAddNumAnim
        if (!this.spinAddNumAnim) {
            if (!noUpdate && this.userinfo && this.userinfo._setAp) {
                this.userinfo._setAp()
            }
            return
        }

        this.spinAddNumAnim.active = true
        this.spinAddNumAnim.getComponent(cc.Label).string = "+" + num.toString()
        this.spinAddNumAnim.x = 0; this.spinAddNumAnim.y = 0; this.spinAddNumAnim.scale = 0.001
        this.spinAddNumAnim.runAction(cc.sequence(cc.moveTo(0.2, 158, -68).easing(cc.easeIn(2)), cc.delayTime(1), cc.moveTo(0.3, 0, 0)))
        this.spinAddNumAnim.runAction(cc.sequence(cc.scaleTo(0.2, 1, 1).easing(cc.easeIn(2)), cc.delayTime(1), cc.scaleTo(0.3, 0.001, 0.001), cc.callFunc(() => {
            this.spinAddNumAnim.getComponent(cc.Label).string = ""
            this.spinAddNumAnim.active = false
            if (!noUpdate && this.userinfo && this.userinfo._setAp) {
                this.userinfo._setAp()
            }
        }, this)))
    },
});
