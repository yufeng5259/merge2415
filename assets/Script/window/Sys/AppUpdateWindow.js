
cce.Window({

    statics: {
        windowPath: "Sys/AppUpdateWindow",
    },

    properties: {
        btnClose: cc.Node,
    },

    onShow (showParams) {
        if (AppKit.NativeWrap.mustUpdateNewVersion()) {
            this.btnClose.active = false
        }
        GameKit.BackKeyManager.registerBackEvent()
    },

    onClose() {
        
        GameKit.BackKeyManager.unregisterBackEvent()
    },

    //update (dt) {},

    callClose() {
        this.closeAnim()
        AppKit.LogEventWrap.logEvent("app_update_close", {version: AppKit.NativeWrap.getVersion()})
    },

    callGo() {
        AppKit.NativeWrap.openMarket()
        AppKit.LogEventWrap.logEvent("app_update_go", {version: AppKit.NativeWrap.getVersion()})
    },

});
