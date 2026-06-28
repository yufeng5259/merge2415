
var DialogWindow = cce.Window({

    statics: {
        windowPath: "Common/DialogWindow",
    },

    properties: {
        titleNode:cc.Node,
        titleLbl:cc.Label,
        labelMsg: cc.Label,
        btnConfirm: cc.Node,
        btnCancel: cc.Node,
        labelConfirm: cc.Label,
        labelCancel: cc.Label,
    },

    onShow(showParams) {
        this.labelMsg.string = showParams.msg || ""
        this.confirmFunc = showParams.confirmFunc
        this.cancelFunc = showParams.cancelFunc
        this.confirmStr = showParams.confirmStr
        this.cancelStr = showParams.cancelStr
        this.countDown = showParams.countDown
        this.titleStr = showParams.titleStr

        if (this.cancelFunc == null) {
            this.btnCancel.active = false
            this.btnConfirm.x = 0
        }
        this.titleNode.active = false
        if(this.titleStr){
            this.titleNode.active = true
            this.titleLbl.string = this.titleStr
        }
        this.labelConfirm.string = GameKit.i18n.t("YES")
        if (this.confirmStr) {
            this.labelConfirm.string = this.confirmStr
        }

        this.labelCancel.string = GameKit.i18n.t("NO")
        if (this.cancelStr) {
            this.labelCancel.string = this.cancelStr
        }

        if (this.countDown) {
            this.inCountDown = this.countDown
            this.oldConfirmStr = this.labelConfirm.string
            //let outlineConfirm = this.labelConfirm.getComponent(cc.LabelOutline)
            //this.oldConfirmOutline = outlineConfirm.color

            this.btnConfirm.getComponent(cc.Button).interactable = false
            this.labelConfirm.string = this.inCountDown.toString()
            //outlineConfirm.color = new cc.color(100, 100, 100)

            this.schedule(() => {
                this.inCountDown--
                this.labelConfirm.string = this.inCountDown.toString()
                if (this.inCountDown == 0) {
                    this.labelConfirm.string = this.oldConfirmStr
                    this.oldConfirmStr = null
                    this.btnConfirm.getComponent(cc.Button).interactable = true
                    //outlineConfirm.color = this.oldConfirmOutline
                }
            }, 1, this.inCountDown - 1)
        }
        
        GameKit.BackKeyManager.registerBackEvent(() => {
            if (this.inCountDown) return
            require("PlayAudio").playClose()
            if (this.cancelFunc == null) this.onConfirm()
            else this.onCancel()
        })

        GameKit.SoundManager.playSound("se_open")
    },

    onClose() {
        GameKit.BackKeyManager.unregisterBackEvent()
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

DialogWindow.Show = function(msg, conc, canc, confirmStr = null, cancelStr = null) {
    UIRoot.instance.openChildWindow("DialogWindow", {msg:msg, confirmFunc:conc, cancelFunc: canc, confirmStr:confirmStr, cancelStr:cancelStr})
}

global.DialogWindow = DialogWindow