
cce.Window({

    statics: {
        windowPath: "Menu/MessageMailDetailWindow",
    },

    properties: {
        labelTitle: cc.Label,
        labelMsg: cc.Label,
    },

    onShow(showParams) {
        if (!showParams.present) return
        if (showParams.present.title) this.labelTitle.string = showParams.present.title
        if (showParams.present.msg) this.labelMsg.string = showParams.present.msg
    },

    call_close() {
        this.closeAnim()
    },
});