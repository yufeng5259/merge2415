
cc.Class({
    extends: cc.Component,

    properties: {
        close_key: "",
    },

    onLoad () {
        if (!this.close_key) return

        this.node.active = !global[this.close_key]
    },

});
