
//加载蒙板

var LoadingWindow = cce.Window({

    statics: {
        windowPath: "Common/LoadingWindow",
    },

    properties: {
        sp: cc.Node,
    },

    onShow () {
        GameKit.BackKeyManager.registerBackEvent()
    },

    onClose () {
        GameKit.BackKeyManager.unregisterBackEvent()
    },

    onEnable (showParams) {
        this.sp.stopAllActions()
        this.sp.active = false
    },

    onDisable () {
        LoadingWindow.isshow = false
        LoadingWindow.timeId = -1
    },

    showModel() {
        if (!this.sp.active) {
            this.sp.active = true
            this.sp.opacity = 1
            this.sp.runAction(cc.fadeIn(0.3))
        }
    },
});

LoadingWindow.isshow = false
LoadingWindow.timeId = -1
LoadingWindow.Show = function() {
    if (LoadingWindow.isshow) {
        clearTimeout(LoadingWindow.timeId)
        LoadingWindow.timeId = setTimeout(() => {
            LoadingWindow.Hide()
        }, G.Constance.loadingTime * 1000);
        return
    }
    LoadingWindow.isshow = true

    UIRoot.instance.loadingWindow.active = true

    LoadingWindow.timeId = setTimeout(() => {
        LoadingWindow.Hide()
    }, G.Constance.loadingTime * 1000);

    GameKit.BackKeyManager.registerBackEvent()
}


LoadingWindow.Hide = function() {
    if (!LoadingWindow.isshow) return
    LoadingWindow.isshow = false

    if (LoadingWindow.timeId >= 0) clearTimeout(LoadingWindow.timeId)
    LoadingWindow.timeId = -1
    
    UIRoot.instance.loadingWindow.active = false
    GameKit.BackKeyManager.unregisterBackEvent()
}

global.LoadingWindow = LoadingWindow
export default LoadingWindow