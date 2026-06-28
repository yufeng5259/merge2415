
cc.Class({
    extends: cc.Component,

    properties: {
        t: 0,
    },

    start () {
        this.scheduleOnce(() => {this.node.destroy()}, this.t)
    },
});
