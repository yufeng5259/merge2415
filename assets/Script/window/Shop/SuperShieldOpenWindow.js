
cce.Window({

    statics: {
        windowPath: "Shop/SuperShieldOpenWindow",
    },

    properties: {

    },

    onShow (showParams) {
        
    },

    onClose() {
        
    },

    //update (dt) {},

    callClose() {
        this.closeAnim()
    },

    callGo() {
        if (this.childWindowChain) {
            this.clearOnCloseFunc()
            this.childWindowChain.end()
        }
        this.closeAnim()
        UIRoot.instance.openChildWindow("ShopWindow", {showShield: true})
    },

});
