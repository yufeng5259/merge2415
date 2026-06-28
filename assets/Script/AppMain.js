
require('./GameKit/index')

var lastErrorLog = {}

window.AppMain = cc.Class({
    extends: cc.Component,

    properties: {
        spriteLoad: [cc.SpriteFrame],
    },

    statics: {
        instance: null,
        inited: false,
    },

    // LIFE-CYCLE CALLBACKS:
    onLoad () {
        if (AppMain.inited) return
        AppMain.instance = this
        cc.game.addPersistRootNode(this.node);
        
        Game.OUser = new Game.User();
        Game.SUser = new Game.User();
        Game.SUserStory = new Game.UserStory(Game.SUser.UserId());
        Game.SUserMap = new Game.UserMap(Game.SUser.UserId())
        //输出等级
        Logs.m_Level = Logs.Level.Log;
        //是否输出debug消息
        Logs.enableDebug = false;

        //脚本错误时 重新登陆
        if (!CC_DEBUG) {
            if (AppKit.SdkManager.IsNative()) {
                window['__errorHandler'] = function (url, line, msg, stack) {
                    if (!this.HasError) {
                        if (msg && msg.contains && msg.contains("fullscreen")) return
                        console.log("~~## ERROR ##~~", "onerror", Game.SUser!=null?Game.SUser.UserId():"", msg, url, line)
                        this.logerror({msg:JSON.stringify(msg), url:url, line:line, stack:stack})
                        if (!url || !url.contains("cocos2d")) {
                            UIRoot.instance.openChildWindow("DialogWindow", {msg:GameKit.i18n.t("ErrorNormal"), confirmFunc:function() {
                                AppGame.instance.logout()
                            }})
                        }
                        this.HasError = true
                    }
                }.bind(this)
            } else {
                window.onerror = function(msg, url, line) {
                    if (!this.HasError) {
                        if (msg && msg.contains && msg.contains("fullscreen")) return true
                        console.log("~~## ERROR ##~~", "onerror", Game.SUser!=null?Game.SUser.UserId():"", msg, url, line)
                        this.logerror({msg:JSON.stringify(msg), url:url, line:line})
                        UIRoot.instance.openChildWindow("DialogWindow", {msg:GameKit.i18n.t("ErrorNormal"), confirmFunc:function() {
                            AppGame.instance.logout()
                        }})
                        this.HasError = true
                    }
                    return true
                }.bind(this)
                window.onunhandledrejection = function (event) {
                    console.log(event)
                    let reason = event.reason || {}
                    let [msg, url, line] = [reason.stack || reason.message || "", "", 0]
                    if (!this.HasError) {
                        if (msg && msg.contains && msg.contains("fullscreen")) return true
                        console.log("~~## ERROR ##~~", "onerror unhandledrejection", Game.SUser!=null?Game.SUser.UserId():"", msg, url, line)
                        this.logerror({msg:JSON.stringify(msg), url:url, line:line})
                        UIRoot.instance.openChildWindow("DialogWindow", {msg:GameKit.i18n.t("ErrorNormal"), confirmFunc:function() {
                            AppGame.instance.logout()
                        }})
                        this.HasError = true
                    }
                    return true
                }.bind(this)
            }
        }

        //关闭抗锯齿
        //cc.view.enableAntiAlias(false)

        //调试信息
        if (cc.debug != null) cc.debug.setDisplayStats(false)
			
		global.deviceId = GameKit.PlayerPrefs.GetString("deviceId", "unknown")
        AppKit.NativeWrap.call("SDKHandleClass", "GetDeviceId", null, function(info) {
            global.deviceId = info.deviceId || "unknown"
            GameKit.PlayerPrefs.SetString("deviceId", info.deviceId)
        })

        //ios 30帧
        if (AppKit.SdkManager.IsNative() && AppKit.SdkManager.IsIos()) {
            let sw_lb = require("SettingWindow").getLowBatterySwitch()
            if (sw_lb) cc.game.setFrameRate(30)
        }
    },

    logerror(msg) {
        if (lastErrorLog.msg===msg.msg.toString()&&lastErrorLog.url===msg.url.toString()&&lastErrorLog.line===msg.line.toString()) return
        if (wxTools.usewx) {
            let req = new GameKit.NetRequest(G.GameConfig.server + "/logerror")
            req.SetSilence(true)
            req.SetRequestBody("userId", Game.SUser.UserId())
            req.SetRequestBody("msg", msg.msg.toString())
            req.SetRequestBody("url", msg.url.toString())
            req.SetRequestBody("line", msg.line.toString())
            req.Send()
        }
        AppKit.LogEventWrap.logEvent("logerror", {
            msg: (msg.msg || "").toString(),
            url: (msg.url || "").toString(),
            line: (msg.line || "").toString(),
            stack: (msg.stack || "").toString(),
        })
        lastErrorLog.msg = msg.msg.toString()
        lastErrorLog.url = msg.url.toString()
        lastErrorLog.line = msg.line.toString()
    },

    start () {
        if (AppMain.inited) return
        AppMain.inited = true
        AppKit.LogEventWrap.logEvent("app_start")
        
        GameKit.SoundManager.init()
        GameKit.BackKeyManager.init()
        Object.keys(cc.assetManager.assets._map).forEach(x=>cce.DepList[x] = 1)
        
        AppGame.instance.logout()
    },

    onDestroy () {
        
    },
    // update (dt) {},
});

AppMain.RestartApp = function() {
    AppMain.inited = false
    cc.audioEngine.stopAll()
    clearAllTimeout()
    clearAllInterval()
    cc.assetManager.releaseAll()
    cc.game.restart()
}