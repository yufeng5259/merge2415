cce.Window({

    statics: {
        windowPath: "Sys/AccountHintWindow",
    },

    onShow(param) {
        this.showParams = param || {}
        GameKit.BackKeyManager.registerBackEvent()
    },
    //联系GM
    onClickGM(){
        console.log("联系GM");
        
    },
    //继续登录
    onClickLogin(){
        Game.SUser.accountId = Game.OUser.AccountId()
        Game.SUser.data["accountId"] = Game.OUser.AccountId()
        GameKit.PlayerPrefs.SetLastString("lastAccountId",Game.SUser.accountId)
        AppGame.instance.logout()
    },


    onClose() {
        GameKit.BackKeyManager.unregisterBackEvent()
    },
   
})
