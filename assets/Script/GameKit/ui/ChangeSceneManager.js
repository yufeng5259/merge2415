
const EnterCloseAnim = require("EnterCloseAnim")

var ChangeSceneManager = cc.Class({
    extends: cc.Component,

    properties: {
        
    },

    statics: {
        instance: null,
    },
    editor: {
        executionOrder: -10,
    },

    onLoad: function () {
        ChangeSceneManager.instance = this
        
        this.node.width = UIRoot.instance.winSize.width
        this.node.height = UIRoot.instance.winSize.height

        EnterCloseAnim.playCloseImmediately(this.node)
    },

    start () {

    },

    show(callback) {
        UIRoot.instance.ShowCantClick(true)
        EnterCloseAnim.playEnter(this.node)
        this.scheduleOnce(() => {
            if (callback && typeof callback == "function") callback()
        }, 0.3)
        GameKit.SoundManager.playSound("swipe_clouds")
    },

    hide(callback) {
        UIRoot.instance.CloseCantClick()
        EnterCloseAnim.playClose(this.node)
        this.scheduleOnce(() => {
            if (callback && typeof callback == "function") callback()
        }, 0.25)
        GameKit.SoundManager.playSound("swipe_clouds_open")
    },
});

global.ChangeSceneManager = ChangeSceneManager