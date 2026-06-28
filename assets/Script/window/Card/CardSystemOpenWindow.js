
cce.Window({

    statics: {
        windowPath: "Card/CardSystemOpenWindow",
    },

    properties: {

    },

    onShow (showParams) {
        
    },

    onClose() {
        
    },

    //update (dt) {},

    callClose() {
        this.closeAnim(() => {
            
        })
    },

    callGo() {
        if (this.childWindowChain) {
            this.clearOnCloseFunc()
            this.childWindowChain.end()
        }
        this.closeAnim()
        UIRoot.instance.openChildWindow("CardAllSetWindow", {showCallback: (wnd) => {
            wnd.addOnCloseFunc(() => {
                
            })
        }})
    },

});
