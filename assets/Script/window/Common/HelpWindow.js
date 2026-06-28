
var HelpWindow = cce.Window({

    statics: {
        windowPath: "Common/HelpWindow",
    },

    properties: {
        labelMsg: cc.Label,
        labelTitle: cc.Label,
    },

    onShow(showParams) {
        this.labelMsg.string = Game.HelpManager.GetHelp(showParams.key)
        this.labelTitle.string = showParams.title
    },

    call_close() {
        this.closeAnim()
    },
});

HelpWindow.Show = function(title, key) {
    UIRoot.instance.openChildWindow("HelpWindow", {title:title, key:key})
}

global.Game.HelpWindow = HelpWindow