
cc.Class({
    extends: cc.Component,

    properties: {
        titleKey: "",
        helpKey: "",
    },


    onEnable () {
        this.node.on(cc.Node.EventType.TOUCH_END, function() {
            if (this.node.getComponent(cc.Button) && !this.node.getComponent(cc.Button).interactable) return
            Game.HelpWindow.Show(GameKit.i18n.t(this.titleKey), this.helpKey)
        }.bind(this), this)
    },
    
    onDisable: function() {
        this.node.targetOff(this.node)
    },
});
