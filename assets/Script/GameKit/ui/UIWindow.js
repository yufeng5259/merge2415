
//UI窗口基类

cc.Class({
    extends: cc.Component,

    properties: {
        _windowName: "",
    },

    ctor() {
        this.childWindows = []
        this.isChild = false
        this.parentWindow = null
        this.closeFuncs = []
    },

    //第一次显示时调用
    onShow() {},
    //隐藏后又显示时调用 或者已经有一个又显示时调用
    onShowBack() {},
    //关闭时调用
    onClose() {},

    show(showParams) {
        if (this.node != null) this.node.active = true
        if (this.onShowBack != null) this.onShowBack(showParams)
    },

    hide() {
        if (this.node != null) this.node.active = false
        if (this.onHide != null) this.onHide()
    },

    //关闭窗口
    close () {
        if (!this.node) return
        
        if (this.onClose != null) this.onClose()
        
        for (let i = this.childWindows.length - 1; i >= 0; i--) {
            let x = this.childWindows[i]
            if (x) x.close()
        }

        let closeFuncs = this.closeFuncs
        this._onWindowClose()  
        this.node.removeFromParent()
        this.node.destroy()

        for (let i = closeFuncs.length - 1; i >= 0; i--) {
            let x = closeFuncs[i]
            if (x != null) x()
        }

        if (GameKit.AutoWindowQueue) GameKit.AutoWindowQueue.drainLater()
    },
    
    //关闭所有子窗口
    closeAllChildren() {
        let childWindows = this.childWindows
        for (let i = childWindows.length - 1; i >= 0; i--) {
            let x = childWindows[i]
            x.closeAnim()
        }
    },

    _onAddChildWindow(wnd) {
        this.childWindows.push(wnd)
    },

    _onRemoveChildWindow(wnd) {
        this.childWindows.remove(wnd)
    },

    GetChildWindows() {
        return this.childWindows
    },

    _onWindowShow(showParams) {
        if (this.isChild) GameKit.BackKeyManager.registerBackEvent(() => {
            require("PlayAudio").playClose()
            this.closeAnim()
        })
        else if (showParams.isFirst !== false) GameKit.BackKeyManager.registerBackEvent()

        if (this.onShow != null) this.onShow(showParams)
    },

    _onWindowClose() {
        GameKit.BackKeyManager.unregisterBackEvent()
        UIRoot.instance.windowInstance[this._windowName] = null
        if (this.isChild && this.parentWindow != null && this.parentWindow.isValid) {
            this.parentWindow._onRemoveChildWindow(this)
        }
    },

    //添加窗口关闭回调
    addOnCloseFunc(func) {
        this.closeFuncs.push(func)
    },
    clearOnCloseFunc() {
        this.closeFuncs = []
    },

    closeAnim(callback) {
        if (!this.node) return
        if (this.closing) return
        this.closing = true
        let anims = this.getComponentsInChildren("EnterCloseAnim")

        UIRoot.instance.ShowCantClick(true)
        
        for (let i = 0; i < anims.length; i++) {
            if (i === 0) anims[i].closeAnim(function() {
                this.close()
                UIRoot.instance.CloseCantClick()
                if (callback != null && typeof callback == "function") callback()
            }.bind(this))
            else anims[i].closeAnim()
        }
        if (anims.length <= 0) {
            this.close()
            UIRoot.instance.CloseCantClick()
            if (callback != null) callback()
        }
    },

    // update (dt) {},
});
