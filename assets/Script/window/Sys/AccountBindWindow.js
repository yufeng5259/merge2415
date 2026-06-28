cce.Window({

    statics: {
        windowPath: "Sys/AccountBindWindow",
    },
    properties: {
        lab_GG:cc.Label,
        lab_FB:cc.Label,
        lab_APPLE:cc.Label,
        btn_GG:cc.Button,
        btn_FB:cc.Button,
        btn_APPLE:cc.Button,
    },
    // 窗口显示时缓存参数、注册返回键并初始化界面。
    onShow(param) {
        console.log("暂时关闭,上线后开始接入SDK,测试");
        this.onClose()
        this.showParams = param || {}
        this.refeshData()
    },

    // 窗口关闭时注销返回键事件，避免残留监听。
    onClose() {
        this.closeAnim()
        GameKit.BackKeyManager.unregisterBackEvent()
    },
    refeshData(){
        if(Game.SUser.GetChannelId("app_as")){
            this.lab_APPLE.string = Game.SUser.Name();
            this.btn_APPLE.interactable =  false;
            //this.btn_APPLE.enableAutoGrayEffect = true;
        }
        if(Game.SUser.GetChannelId("app_fb")){
            this.lab_FB.string = Game.SUser.Name();
            this.btn_FB.interactable =  false;
            //this.btn_FB.enableAutoGrayEffect = true;
        }
        if(Game.SUser.GetChannelId("app_google")){
            this.lab_GG.string = Game.SUser.Name();
            this.btn_GG.interactable =  false;
            //this.btn_GG.enableAutoGrayEffect = true;
        }
    },
    onClickFB(){
        AppKit.UserWrap.NativeFBLogin(() => {
            let req = SR.SRLogin.bindChannels()
            req.SetCallBack((res) => {
                this.close()
                console.log("绑定成功",res);
                if(res.user)Game.SUser.updateData(res.user)
                //AppGame.instance.logout()
                UIRoot.instance.ShowToast("Bind sucess")
            })
            req.SetErrorCallBack(function(res){
                ErrorCode.ShowToast(res.errorCode)
            })
            req.Send()
        })
        AppKit.LogEventWrap.logEvent("FB绑定")
    },
    onClickGG(){
        AppKit.UserWrap.NativeGGLogin(() => {
            let req = SR.SRLogin.bindChannels()
            req.SetCallBack((res) => {
                this.close()
                console.log("绑定成功",res);
                if(res.user)Game.SUser.updateData(res.user)
                //AppGame.instance.logout()
                UIRoot.instance.ShowToast("Bind sucess")
            })
            req.SetErrorCallBack(function(res){
                ErrorCode.ShowToast(res.errorCode)
            })
            req.Send()
        })
        AppKit.LogEventWrap.logEvent("谷歌绑定")
    },
    onClickApple(){
        AppKit.UserWrap.NativeAppStoreLogin(() => {
            let req = SR.SRLogin.bindChannels()
            req.SetCallBack((res) => {
                this.close()
                console.log("绑定成功",res);
                if(res.user)Game.SUser.updateData(res.user)
                //AppGame.instance.logout()
                UIRoot.instance.ShowToast("Bind sucess")
            })
            req.SetErrorCallBack(function(res){
                ErrorCode.ShowToast(res.errorCode)
            })
            req.Send()
        })
        AppKit.LogEventWrap.logEvent("苹果绑定")
    },
    onClickSwitch(){
        UIRoot.instance.openChildWindow("AccountSwitchWindow")
    }
})
