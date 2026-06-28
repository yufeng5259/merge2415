
cc.Class({
    extends: cc.Component,

    properties: {
        zAdd: 0,
    },

    start () {
        this.node.zIndex = this.zAdd;
    },

});
