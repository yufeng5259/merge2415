
cce.Window({

    statics: {
        windowPath: "Friends/AddFriendsOpenWindow",
    },

    properties: {

    },

    onShow (showParams) {
        
    },

    onClose() {
        
    },

    //update (dt) {},

    callClose() {
        this.closeAnim()
    },

    callGo() {
        // this.closeAnim()
        // require("ShopWindow").Show()
    },
    /** 点击事件：back_btn */
    event_back(e, cb) {
        if (this.is_back_click !== undefined) { return }
        this.is_back_click = 0
        //let action = cc.moveTo(C.IN_ANIMATION_TIME, 0, 0)
        //UIRoot.instance.mainCamera.node.stopAllActions() // 停止所有动画
        //UIRoot.instance.mainCamera.node.runAction(action).easing(cc.easeBackIn(1.4))
        this.closeAnim(cb)
    },
    
    /** 点击事件： */
    event_13_friends() {
        this.event_back(null, () => { 
            // UIRoot.instance.openChildWindow("SettingWindow") 
            if(!Game.SUser.IsGuest()){
                let req = SR.SRGuild.verificationLegion({"userId":Game.SUser.UserId()});
                req.SetCallBack(function(res) {
                // console.log("验证",res.legionId);
                if(res.legionId>0){
                let req = SR.SRGuild.checkGuildInfo(Game.SUser.GuildId());
                req.SetCallBack(function(res) {
                    // console.log("进入我的军团",res);
                    Game.Guild.askList={};
                    res.user.forEach((ele)=>{
                        Game.SGuild.guildInfo[ele.userId] = ele;
                    })
                    Game.SGuild.updateData(res.legion)
                    UIRoot.instance.openChildWindow("GuildGameMainWindow","1")
                }.bind(this))
                req.Send();
                }else{
                    Game.SUser.setData("legionId",0)
                    UIRoot.instance.openChildWindow("GuildGameMainWindow","1")
                }
            }.bind(this))
            req.Send();

            }else{
                // console.log("绑定FB");
                UIRoot.instance.openChildWindow("AccountBindWindow")
            }
        }, 100)
        AppKit.LogEventWrap.logEvent("menu_friends")
    }

});