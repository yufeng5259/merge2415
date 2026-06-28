
cce.Window({

    statics: {
        windowPath: "Shop/PayFailWindow",
    },

    properties: {
    },

    onShow (showParams) {
        this.data = showParams.data
        this.data.platform = cc.sys.os
    },

    onClose() {
        
    },

    //update (dt) {},

    callClose() {
        this.closeAnim()
    },

    callGo() {
        let url = "https://getcoingang.com/PurchaseContact/index.html?userId=" + Game.SUser.Id()
        for (let key in this.data) {
            url += "&" + encodeURI(key) + "=" + encodeURI(this.data[key] || "null")
        }
        cc.sys.openURL(url)
    },
});
