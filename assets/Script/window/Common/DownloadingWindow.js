
//加载蒙板

var DownloadingWindow = cce.Window({

    statics: {
        windowPath: "Common/DownloadingWindow",
    },

    properties: {
        sp: cc.Node,
        progress: cc.ProgressBar,
    },

    onShow (showParams) {
        this.completeFunc = showParams.completeFunc
        this.progressFunc = showParams.progressFunc

        GameKit.BackKeyManager.registerBackEvent()

        this.scheduleOnce(this.showModel.bind(this), 2)
    },

    onClose () {
        GameKit.BackKeyManager.unregisterBackEvent()
    },

    onEnable (showParams) {
        this.sp.stopAllActions()
        this.sp.active = false
    },

    onDisable () {
    },

    showModel() {
        if (!this.sp.active) {
            this.sp.active = true
            this.sp.opacity = 1
            this.sp.runAction(cc.fadeIn(0.3))
        }
    },

    update() {
        this.progress.progress = this.progressFunc?this.progressFunc():0
        if (this.completeFunc && this.completeFunc()) {
            this.close()
        }
    },
});

DownloadingWindow.Show = function(completeFunc, progressFunc) {
    UIRoot.instance.openChildWindow("DownloadingWindow", {completeFunc:completeFunc, progressFunc:progressFunc})
}