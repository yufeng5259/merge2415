

var CountDownWindow = cce.Window({

    statics: {
        windowPath: "Common/CountDownWindow",
    },

    properties: {
        labelMsg: cc.Label,
        btnConfirm: cc.Node,
        btnCancel: cc.Node,
        labelTime: cc.Label,
    },

    onShow(showParams) {
        this.time = showParams.time
        this.labelMsg.string = showParams.msg || ""
        this.confirmFunc = showParams.confirmFunc
        this.cancelFunc = showParams.cancelFunc

        if (this.cancelFunc == null) {
            this.btnCancel.active = false
            this.btnConfirm.x = 0
        }

        GameKit.BackKeyManager.registerBackEvent(() => {
            require("PlayAudio").playClose()
            if (this.cancelFunc == null) this.onConfirm()
            else this.onCancel()
        })
        
        GameKit.SoundManager.playSound("se_open")
    },

    onClose() {
        GameKit.BackKeyManager.unregisterBackEvent()
    },

    update(dt) {
        if (this.time <= 0) return
        this.time -= dt

        this.labelTime.string = Math.ceil(this.time)
        if (this.time <= 0) {
            if (this.cancelFunc != null) {
                this.cancelFunc()
            } else {
                if (this.confirmFunc != null) {
                    this.confirmFunc()
                }
            }
            this.close()
        }
    },

    onConfirm() {
        if (this.confirmFunc != null) {
            this.confirmFunc()
        }
        this.close()
    },

    onCancel() {
        if (this.cancelFunc != null) {
            this.cancelFunc()
        }
        this.close()
    },
});

CountDownWindow.Show = function(time, msg, conc, canc) {
    UIRoot.instance.openChildWindow("CountDownWindow", {time:time, msg:msg, confirmFunc:conc, cancelFunc: canc})
}

global.CountDownWindow = CountDownWindow