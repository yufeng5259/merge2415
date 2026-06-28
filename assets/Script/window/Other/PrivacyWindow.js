
cce.Window({

    statics: {
        windowPath: "Other/PrivacyWindow",
    },
    
    properties: {
        label:cc.RichText,

    },

    onShow() {
        
    },
    callConfirm(){
        GameKit.PlayerPrefs.SetInt("privacy_read", 1)
        this.closeAnim()
    },
});