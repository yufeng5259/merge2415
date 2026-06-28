let ContentModel = require('ContentModel')
var MergeDialogWindow = cce.Window({

    statics: {
        windowPath: "Merge/MergeDialogWindow",
    },

    properties: {
        titleNode: cc.Node,
        titleLbl: cc.Label,
        labelMsg: cc.Label,
        btnConfirm: cc.Node,
        btnCancel: cc.Node,
        modelConfirm: ContentModel,
        labelConfirm: cc.Label,
        labelCancel: cc.Label,
        icon: cc.Sprite,
        icon_bubble: cc.Sprite,
        richText: cc.RichText
    },

    onShow(showParams) {
        showParams = showParams || {}

        // 富文本和普通文本互斥显示：传 showRichText=true 且 richTextStr 有内容时，隐藏 labelMsg。
        let richTextStr = showParams.richTextStr || showParams.richTextMsg || ""
        let showRichText = !!showParams.showRichText && !!richTextStr

        this.labelMsg.node.active = !showRichText
        this.richText.node.active = showRichText
        this.labelMsg.string = showRichText ? "" : (showParams.msg || "")
        this.richText.string = showRichText ? richTextStr : ""

        //showRichText显示时icon也要显示
        this.icon.node.active = showRichText
        this.icon.spriteFrame = showParams.iconSpriteFrame ? showParams.iconSpriteFrame : null

        //如果设置了showBubble则取showBubble,没有设置则取showRichText的值
        if (showParams.showBubble != undefined) {
            this.icon_bubble.node.active = showParams.showBubble
        } else {
            this.icon_bubble.node.active = showRichText
        }


        this.confirmFunc = showParams.confirmFunc
        this.cancelFunc = showParams.cancelFunc
        this.confirmStr = showParams.confirmStr
        this.cancelStr = showParams.cancelStr
        this.countDown = showParams.countDown
        this.titleStr = showParams.titleStr
        this.contentConfirmStr = showParams.contentConfirmStr

        if (this.cancelFunc == null) {
            this.btnCancel.active = false
            this.btnConfirm.x = 0
        }
        this.titleNode.active = false
        if (this.titleStr) {
            this.titleNode.active = true
            this.titleLbl.string = this.titleStr
        }
        this.labelConfirm.node.active = true;
        this.labelConfirm.string = GameKit.i18n.t("YES")
        if (this.confirmStr) {
            this.labelConfirm.string = this.confirmStr
        }

        if (this.modelConfirm) {
            this.modelConfirm.node.active = false
            if (this.contentConfirmStr) {
                this.modelConfirm.show(Game.Content.FromString(this.contentConfirmStr));
                this.modelConfirm.node.active = true
                this.labelConfirm.node.active = false;
            }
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

// 用法示例：
// MergeDialogWindow.Show(GameKit.i18n.t("XXX"), confirmFunc, cancelFunc, GameKit.i18n.t("YES"), GameKit.i18n.t("NO"), {
//     showIcon: true,
//     iconSpriteFrame: spriteFrame,
//     showIconBubble: true,
//     showRichText: true,
//     richTextStr: "<color=#ff0000>富文本内容</color>"
// })
MergeDialogWindow.Show = function (msg, conc, canc, confirmStr = null, cancelStr = null, options = null) {
    let showParams = options || {}
    showParams.msg = msg
    showParams.confirmFunc = conc
    showParams.cancelFunc = canc
    showParams.confirmStr = confirmStr
    showParams.cancelStr = cancelStr
    UIRoot.instance.openChildWindow("MergeDialogWindow", showParams)
}

global.MergeDialogWindow = MergeDialogWindow
