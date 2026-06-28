
//UI 根节点

var canMultiWindow = ["DialogWindow", "GetRewardWindow", "SimpleRewardWindow","MergeTypeWindow"]

window.UIRoot = cc.Class({
    extends: cc.Component,

    properties: {

        cantClick: require("UICantClick"),

        loadingWindow: cc.Node,

        mainCamera: cc.Camera,

        bl_top: cc.Node,
        bl_bottom: cc.Node,
        bl_left: cc.Node,
        bl_right: cc.Node,
    },

    // LIFE-CYCLE CALLBACKS:

    statics: {
        instance: null,
    },

    onLoad() {
        let ssize = cc.winSize
        this.winSize = cc.rect(ssize.x, ssize.y, ssize.width, ssize.height)
        if (ssize.height / ssize.width > 1136 / 640) {
            this.node.getComponent(cc.Canvas).fitHeight = false
            this.node.getComponent(cc.Canvas).fitWidth = true
            // this.node.getComponent(cc.Canvas).alignWithScreen()
            this.winSize = cc.rect(this.node.x, this.node.y, this.node.width, this.node.height)
            if (ssize.height / ssize.width > 1386 / 640) {
                this.winSize.height = 1386 * ssize.width / 640
            }
        } else if (ssize.height / ssize.width < 1136 / 640) {
            // this.node.getComponent(cc.Canvas).alignWithScreen()
            this.winSize = cc.rect(this.node.x, this.node.y, this.node.width, this.node.height)
            if (ssize.height / ssize.width < 1136 / 852) {
                this.winSize.width = 852 * ssize.height / 1136
            }
        }
        this.bl_top.active = true
        this.bl_bottom.active = true
        this.bl_top.y = (ssize.height + this.winSize.height) / 2
        this.bl_top.x = ssize.width / 2
        this.bl_bottom.y = (ssize.height - this.winSize.height) / 2
        this.bl_bottom.x = ssize.width / 2
        this.bl_left.active = true
        this.bl_right.active = true
        this.bl_left.x = (ssize.width - this.winSize.width) / 2
        this.bl_left.y = ssize.height / 2
        this.bl_right.x = (ssize.width + this.winSize.width) / 2
        this.bl_right.y = ssize.height / 2

        UIRoot.instance = this

        this.loadOver = true
        this.winPres = {}

        this.windowInstance = {}
        this.toastInstance = {}

        this.currentWindowName = ""
        this.currentWindow = null
    },
    
    start() {

    },

    getOrAddWindowComponent(wnd, windowName) {
        var windowClass = require(windowName)
        var windowC = wnd.getComponent(windowClass)
        if (!windowC) windowC = wnd.addComponent(windowClass)
        return windowC
    },
    
    preloadWindow(windowName, callback) {
        if (AppKit.SdkManager.IsNative()) return
        let windowPath = windowName
        if (require(windowName).windowPath) windowPath = require(windowName).windowPath
        let resName = 'window/' + windowPath
        cce.loadRes(resName, cc.Prefab, function (err, winPre) {
            if (err || !winPre) return
            let wnd = cc.instantiate(winPre)
            wnd.parent = this.node
            wnd.x = 3000
            wnd.y = 3000
            wnd.width = 2
            wnd.height = 2
            wnd.active = true
            AppMain.instance.scheduleOnce(() => {
                wnd.active = false
                wnd.destroy()
                cce.releaseRes(resName, cc.Prefab)
            }, 0.8)
            if (callback != null) callback(wnd)
        }.bind(this));
    },

    //显示主窗口
    openWindow(windowName, showParams) {
        showParams = showParams || {}
        if (this.currentWindowName === windowName) {
            let _showParams = showParams || {}
            _showParams.isFirst = false
            if (showParams != null && showParams.preshowCallback != null) showParams.preshowCallback()
            this.currentWindow._onWindowShow(_showParams)
            if (showParams != null && showParams.showCallback != null) showParams.showCallback(this.currentWindow)
            return
        }

        this.ShowCantClick()
        
        let showWindow = function(winPre) {

            if (this.currentWindow != null) {
                this.currentWindow.close()
                this.currentWindow = null
                if (wxTools.usewx) wx.triggerGC()
            }

            this.currentWindowName = windowName

            if (showParams != null && showParams.preshowCallback != null) showParams.preshowCallback()
            let wnd = cc.instantiate(winPre)
            let windowC = this.getOrAddWindowComponent(wnd, this.currentWindowName)
            this.currentWindow = windowC
            this.windowInstance[this.currentWindowName] = windowC
            wnd.parent = this.node
            wnd.width = this.winSize.width
            wnd.height = this.winSize.height
            windowC._windowName = this.currentWindowName
            wnd.active = true
            windowC._onWindowShow(showParams)
            if (showParams != null && showParams.showCallback != null) showParams.showCallback(windowC)
            this.CloseCantClick()
            Logs.Debug("Main Window Show", windowName, wnd.uuid)
        }.bind(this)
        
        if (this.winPres.hasOwnProperty(windowName)) {
            showWindow(this.winPres[windowName])
        } else {
            let windowPath = windowName
            
            /**处理多个皮肤的活动 */
            if(showParams.meta){
                try {
                    //设置皮肤
                    if(typeof require(windowName)['SetSkin'] === 'function'){
                        //有多皮肤窗体则在SetSkin方法内设置即可
                        require(windowName)['SetSkin'](showParams.meta)
                    }
                } catch (error) {
                    
                }
            }
            /** */
            if (require(windowName).windowPath) windowPath = require(windowName).windowPath
            let resName = 'window/' + windowPath
            cce.loadRes(resName, cc.Prefab, function (err, winPre) {
                
                if (err) {
                    Logs.Error("openWindow windowPath" + windowPath + (err.message || err));
                    DialogWindow.Show(GameKit.i18n.t("loadResError"), function() {
                        this.openWindow(windowName, showParams)
                    }.bind(this))
                    this.CloseCantClick()
                    return;
                }
                if (winPre == null) {
                    this.CloseCantClick()
                    return
                }

                winPre.data.active = false
                if (!AppKit.SdkManager.IsNative()) this.winPres[windowName] = winPre

                showWindow(winPre)
            }.bind(this));
        }

    },

    //显示子窗口
    openChildWindow(windowName, showParams) {
        showParams = showParams || {}
                
        if (!~canMultiWindow.indexOf(windowName) && this.windowInstance[windowName] != null) {
            let _showParams = showParams || {}
            _showParams.isFirst = false
            if (showParams != null && showParams.preshowCallback != null) showParams.preshowCallback()
            this.windowInstance[windowName].show(_showParams)
            if (showParams != null && showParams.showCallback != null) showParams.showCallback(this.windowInstance[windowName])
            return this.windowInstance[windowName]
        }

        this.windowInstance[windowName] = {isFake:true, show:function(){},close:function(){}}
        this.ShowCantClick()

        let showWindow = function(winPre) {
            
            if (this.stopShowWindow) {
                this.CloseCantClick()
                return
            }
            
            if (showParams != null && showParams.preshowCallback != null) showParams.preshowCallback()
            let wnd = cc.instantiate(winPre)
            let windowC = this.getOrAddWindowComponent(wnd, windowName)
            this.windowInstance[windowName] = windowC
            this.currentWindow._onAddChildWindow(windowC)
            wnd.parent = this.node
            wnd.width = this.winSize.width
            wnd.height = this.winSize.height
            windowC._windowName = windowName
            windowC.isChild = true
            windowC.parentWindow = this.currentWindow
            wnd.active = true
            windowC._onWindowShow(showParams)
            if (showParams != null && showParams.showCallback != null) showParams.showCallback(windowC)
            this.CloseCantClick()
            Logs.Debug("Child Window Show", windowName, wnd.uuid)
        }.bind(this)

        if (this.winPres.hasOwnProperty(windowName)) {
            showWindow(this.winPres[windowName])
        } else {
            let windowPath = windowName
            
            /**处理多个皮肤的活动 */
            if(showParams.meta){
                try {
                    //设置皮肤
                    if(typeof require(windowName)['SetSkin'] === 'function'){
                        //有多皮肤窗体则在SetSkin方法内设置即可
                        require(windowName)['SetSkin'](showParams.meta)
                    }
                } catch (error) {
                    
                }
            }
            //*** */
            if (require(windowName).windowPath) windowPath = require(windowName).windowPath
            let resName = 'window/' + windowPath
            cce.loadRes(resName, cc.Prefab, function (err, winPre) {
                
                if (err) {
                    Logs.Error("openChildWindow windowPath" + windowPath + (err.message || err));
                    DialogWindow.Show(GameKit.i18n.t("loadResError"), function() {
                        this.openChildWindow(windowName, showParams)
                    }.bind(this), nullFunction)
                    this.CloseCantClick()
                    return;
                }
                if (winPre == null) {
                    this.CloseCantClick()
                    return
                }

                winPre.data.active = false
                if (!AppKit.SdkManager.IsNative()) this.winPres[windowName] = winPre

                showWindow(winPre)
            }.bind(this))
        }
    },
    
    //显示模版窗口
    openModelWindow(windowName, showParams) {
        showParams = showParams || {}
        if (!~canMultiWindow.indexOf(windowName) && this.windowInstance[windowName] != null) {
            let _showParams = showParams || {}
            _showParams.isFirst = false
            if (showParams != null && showParams.preshowCallback != null) showParams.preshowCallback()
            this.windowInstance[windowName].show(_showParams)
            if (showParams != null && showParams.showCallback != null) showParams.showCallback(this.windowInstance[windowName])
            return this.windowInstance[windowName]
        }

        this.windowInstance[windowName] = {isFake:true, show:function(){},close:function(){}}
        this.ShowCantClick()

        let showWindow = function(winPre) {
            
            if (this.stopShowWindow) {
                this.CloseCantClick()
                return
            }
            
            if (showParams != null && showParams.preshowCallback != null) showParams.preshowCallback()
            let wnd = cc.instantiate(winPre)
            let windowC = this.getOrAddWindowComponent(wnd, windowName)
            this.windowInstance[windowName] = windowC
            wnd.parent = this.node
            wnd.width = this.winSize.width
            wnd.height = this.winSize.height
            windowC._windowName = windowName
            windowC.isChild = true
            wnd.active = true
            windowC._onWindowShow(showParams)
            if (showParams != null && showParams.showCallback != null) showParams.showCallback(windowC)
            this.CloseCantClick()
            Logs.Debug("Model Window Show", windowName, wnd.uuid)
        }.bind(this)

        if (this.winPres.hasOwnProperty(windowName)) {
            showWindow(this.winPres[windowName])
        } else {
            let windowPath = windowName
            if (require(windowName).windowPath) windowPath = require(windowName).windowPath

            let resName = 'window/' + windowPath
            cce.loadRes(resName, cc.Prefab, function (err, winPre) {
                
                if (err) {
                    Logs.Error("openModelWindow windowPath" + windowPath + (err.message || err));
                    DialogWindow.Show(GameKit.i18n.t("loadResError"), function() {
                        this.openModelWindow(windowName, showParams)
                    }.bind(this), nullFunction)
                    this.CloseCantClick()
                    return;
                }
                if (winPre == null) {
                    this.CloseCantClick()
                    return
                }

                winPre.data.active = false
                if (!AppKit.SdkManager.IsNative()) this.winPres[windowName] = winPre

                showWindow(winPre)
            }.bind(this))
        }
    },

    //关闭子窗口
    closeChildWindow(windowName) {
        if (this.windowInstance.hasOwnProperty(windowName)) {
            if (this.windowInstance[windowName] != null) {
                this.windowInstance[windowName].close()
            }
        }
    },

    GetWindow(windowName) {
        if (this.windowInstance.hasOwnProperty(windowName)) {
            if (this.windowInstance[windowName] != null) {
                return this.windowInstance[windowName]
            }
        }
        return null
    },

    ShowCantClick(noloading) {
        this.cantClick.show(noloading)
    },
    CloseCantClick() {
        this.cantClick.close()
    },


    ScreenShake() {
        let t = 0.03
        let d = 6

        GamePlay.instance.node.runAction(cc.sequence(cc.moveBy(t, d, -d),cc.moveBy(t, -d, -d),cc.moveBy(t, -d, d),cc.moveBy(t, d, d),cc.moveBy(t, d, -d),cc.moveBy(t, -d, -d),cc.moveBy(t, -d, d),cc.moveBy(t, d, d),cc.moveBy(t, d, -d),cc.moveBy(t, -d, -d),cc.moveBy(t, -d, d),cc.moveBy(t, d, d),cc.moveBy(t, d, -d),cc.moveBy(t, -d, -d),cc.moveBy(t, -d, d),cc.moveBy(t, d, d)))
    },
    /**
     * 只负责加载/实例化并调用 IToast.show(message, params)；关闭与销毁由 Toast 视图完成。
     * @param {string} message 文案
     * @param {Object} [params] 第二参，如 { duration }，透传给 Toast.show
     * @param {string} [toastViewName] 模块名，默认 ToastWindow
     */
    ShowToast(message, params, toastViewName) {
        if (message === undefined || message === null || String(message) === "") return;
        params = params || {};
        var windowName = toastViewName || "ToastWindow";

        var existing = this.toastInstance[windowName];
        if (existing && (!existing.node || !cc.isValid(existing.node))) {
            this.toastInstance[windowName] = null;
            existing = null;
        }
        if (existing && existing.show && !existing.isFake) {
            existing.show(String(message), params);
            return existing;
        }

        var ToastCls = require(windowName);
        var resName = ToastCls.prefabResPath || "toast/ToastWindow";
        var self = this;

        var mountAndShow = function (winPre) {
            var wnd = cc.instantiate(winPre);
            wnd.parent = self.node;
            wnd.width = self.winSize.width;
            wnd.height = self.winSize.height;
            var comp = wnd.getComponent(ToastCls);
            if (!comp) {
                comp = wnd.getComponent("ToastWindow");
            }
            if (!comp) {
                wnd.destroy();
                return;
            }
            self.toastInstance[windowName] = comp;
            wnd.active = true;
            comp.show(String(message), params);
        };

        if (this.winPres.hasOwnProperty(windowName)) {
            mountAndShow(this.winPres[windowName]);
        } else {
            cce.loadRes(resName, cc.Prefab, function (err, winPre) {
                if (err || !winPre) {
                    if (err) {
                        Logs.Error("ShowToast load " + resName, err.message || err);
                    }
                    return;
                }
                winPre.data.active = false;
                if (!AppKit.SdkManager.IsNative()) {
                    self.winPres[windowName] = winPre;
                }
                mountAndShow(winPre);
            });
        }
    },

    // update (dt) {},
});
