
cce.Window({

    statics: {
        windowPath: "Sys/FacebookBindWindow",
    },

    properties: {
    },

    close_window() {
        this.closeAnim()
    },

    connect() {
        AppKit.UserWrap.NativeFBLogin(() => {
            let req = SR.SRLogin.bindAccount(Game.SUser.accountId, Game.SUser.from)
            req.SetCallBack(() => {
                this.close()
                AppGame.instance.logout()
            })
            req.Send()
        })
    }
});