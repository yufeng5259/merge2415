
cce.Window({

    statics: {
        windowPath: "Sys/GuestConfirmWindow",
    },
    
    properties: {
        btnApple: cc.Node,
    },

    onShow(param) {
        this.guestCallback = param.guestCallback
        this.connectCallback = param.connectCallback
        this.appstoreCallback = param.appstoreCallback
        GameKit.BackKeyManager.registerBackEvent()

        this.btnApple.active = AppKit.SdkManager.IsIos() && AppKit.NativeWrap.callDirect("SDKHandleClass", "loginWithAppStoreEnabled")
    },

    onClose() {
        
        GameKit.BackKeyManager.unregisterBackEvent()
    },

    guest() {
            if(this.guestCallback) this.guestCallback()
            this.closeAnim()
    },

    connect() {
        if(this.connectCallback) this.connectCallback()
        this.closeAnim()
    },

    connectWithApple() {
        if(this.appstoreCallback) this.appstoreCallback()
        this.closeAnim()
    }
});