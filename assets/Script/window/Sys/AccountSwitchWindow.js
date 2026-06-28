cce.Window({

    statics: {
        windowPath: "Sys/AccountSwitchWindow",
    },

    onShow(param) {
        this.showParams = param || {}
        GameKit.BackKeyManager.registerBackEvent()
    },

    onClose() {
        GameKit.BackKeyManager.unregisterBackEvent()
    },
    //切换FB
    onClickFB(){
        if(Game.SUser.GetChannelId("app_fb")){
            console.log("已经切换FB渠道了");
        }
        let curAccountID = Game.SUser.accountId
        AppKit.UserWrap.NativeFBLogin(() => {
            console.log("old=",curAccountID);
            console.log("new=",Game.SUser.accountId);
            console.log("绑定的账号登录",Game.SUser.accountId);
            
            let req = SR.SRLogin.switchChannels()
            req.SetCallBack((res) => {
                this.close()
                if(res.user)Game.OUser.updateData(res.user) 
                if(res.user)Game.SUser.updateData(res.user)
                console.log("切换成功",res.user.accountId,Game.SUser.accountId);
                GameKit.PlayerPrefs.SetLastString("lastSource","app_fb")
                GameKit.PlayerPrefs.SetLastString("lastAccountId",Game.SUser.accountId)
                
                AppGame.instance.logout()
            })
            req.SetErrorCallBack(function(res){
                ErrorCode.ShowToast(res.errorCode)
                if(res.errorCode==ErrorCode.BOUNDACCOUNT_ERROR){
                    UIRoot.instance.openChildWindow("AccountHintWindow")
                }
            })
            req.Send()
        })
        AppKit.LogEventWrap.logEvent("FB切换")
    },
    //切换谷歌
    onClickGG(){
        if(Game.SUser.GetChannelId("app_google")){
            console.log("已经切换谷歌渠道了");
            
        }
        this._handleSwitchAccount(AppKit.UserWrap.NativeGGLogin,"app_google")
        AppKit.LogEventWrap.logEvent("谷歌切换")
    },
    //切换苹果
    onClickApple(){
         if(Game.SUser.GetChannelId("app_as")){
            console.log("已经切换苹果渠道了");
            
        }
        this._handleSwitchAccount(AppKit.UserWrap.NativeAppStoreLogin,"app_as")
        AppKit.LogEventWrap.logEvent("苹果切换")
    },
    //通用方法
    _handleSwitchAccount(nativeLogin, source) {
        nativeLogin(() => {
            let req = SR.SRLogin.switchChannels()
            req.SetCallBack((res) => {
                this.close()

                if (res.user) {
                    Game.OUser.updateData(res.user)
                    Game.SUser.updateData(res.user)
                }

                console.log("切换成功", res.user && res.user.accountId, Game.SUser.accountId)

                GameKit.PlayerPrefs.SetLastString("lastSource", source)
                GameKit.PlayerPrefs.SetLastString("lastAccountId", Game.SUser.accountId)

                AppGame.instance.logout()
            })

            req.SetErrorCallBack(function(res){
                ErrorCode.ShowToast(res.errorCode)
                if (res.errorCode == ErrorCode.BOUNDACCOUNT_ERROR) {
                    UIRoot.instance.openChildWindow("AccountHintWindow")
                }
            })

            req.Send()
        })
    }

})
