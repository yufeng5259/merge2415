
cc.Class({
    extends: cc.Component,

    properties: {
        enabledNode: cc.Node,
        disabledNode: cc.Node,
    },


    start () {

    },

    enable() {
        this.enabledNode.active = true
        this.disabledNode.active = false
    },

    disable() {
        this.enabledNode.active = false
        this.disabledNode.active = true

    },

});
