
//加载蒙板

var FullLoadingWindow = cce.Window({

    statics: {
        windowPath: "Common/FullLoadingWindow",
    },

    properties: {
    },

    onShow (showParams) {
        this.showFunc = addFunction(this.showFunc, showParams.showFunc)

        if (FullLoadingWindow.isshow) return
        FullLoadingWindow.isshow = true

        ChangeSceneManager.instance.show(this.showFunc)

        GameKit.BackKeyManager.registerBackEvent()
    },

    onClose () {
        FullLoadingWindow.isshow = false
        ChangeSceneManager.instance.hide()

        GameKit.BackKeyManager.unregisterBackEvent()
    }
});

FullLoadingWindow.isshow = false

FullLoadingWindow.Show = function(cb) {
    UIRoot.instance.openModelWindow("FullLoadingWindow", {showFunc: cb})
}

FullLoadingWindow.Hide = function() {
    UIRoot.instance.closeChildWindow("FullLoadingWindow")
}