//背景管理器
/*
    eg: 
    properties: {
        //bg2: cc.Node,
    },
    showMenu() {
        //this.bg2.runAction(cc.fadeIn(0.2))
    },
    showGame() {
        //this.bg3.runAction(cc.fadeOut(0.2))
    },

    用于某些背景在不同界面有不同显示逻辑
*/


var BackGroundManager = cc.Class({
    extends: cc.Component,

    properties: {
        
    },

    statics: {
        instance: null,
    },

    onLoad () {
        BackGroundManager.instance = this
    },

    showMenu() {
        
    },

    showGame() {
        
    },

});
