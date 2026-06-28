
var AppCommentWindow = cce.Window({

    statics: {
        windowPath: "Sys/AppCommentWindow",
    },

    properties: {
        stars: [cc.Node],
        btnOk: cc.Button,
    },

    onShow (showParams) {
        
        GameKit.BackKeyManager.registerBackEvent()
    },

    onClose() {
        
        GameKit.BackKeyManager.unregisterBackEvent()
    },

    //update (dt) {},

    callClose() {
        this.closeAnim()
        AppKit.LogEventWrap.logEvent("app_comment_close")
        GameKit.PlayerPrefs.SetInt("AppCommentCloseTime", GameKit.TimeUtil.getCurrentTime())
    },

    callGo() {
        //this.closeAnim()
        //AppKit.NativeWrap.openComment()
        //AppKit.LogEventWrap.logEvent("app_comment_go")
        if (this.star >= G.GameConfig.leastRateStar) {
            this.closeAnim()
            GameKit.PlayerPrefs.SetBool("AppCommentOk", true)
            AppKit.NativeWrap.openComment()
            AppKit.LogEventWrap.logEvent("app_comment_go")
            return
        }
        this.closeAnim()
        GameKit.PlayerPrefs.SetBool("AppCommentOk", true)
        cc.sys.openURL(`mailto:coingangster@163.com?subject=Advice&body=uid:${Game.SUser.UserId()}star:${this.star}`)
    },

    clickStar(e, st) {
        let star = parseInt(st)
        this.star = star
        if (!this.firstStar) this.firstStar = star

        if (star >= G.GameConfig.leastRateStar && this.firstStar >= G.GameConfig.leastRateStar) {
            this.closeAnim()
            GameKit.PlayerPrefs.SetBool("AppCommentOk", true)
            AppKit.NativeWrap.openComment()
            AppKit.LogEventWrap.logEvent("app_comment_go")
            return
        }

        this.btnOk.interactable = true
        for (let i = 0; i < 5; i++) {
            this.stars[i].active = i < star
        }
    },
});

AppCommentWindow.TryShow = function() {
    if (!AppKit.SdkManager.IsNative()) return false
    if (G.GameConfig.closeComment) return false
    if (AppKit.NativeWrap.isReview() && AppKit.SdkManager.IsIos()) return false
    if (GameKit.PlayerPrefs.GetBool("AppCommentOk")) return false
    if (GameKit.TimeUtil.getCurrentTime() - GameKit.PlayerPrefs.GetInt("AppCommentCloseTime", 0) < GameKit.TimeUtil.DayInSecond * 3) return false

    UIRoot.instance.openChildWindow("AppCommentWindow")
    return true
}