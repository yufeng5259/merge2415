// 设置这个脚本的对象 在播放完动画后会被销毁
cc.Class({
    extends: cc.Component,

    properties: {
    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    start () {
        this.getComponent(cc.Animation).on("finished", function() {this.node.destroy()}, this)
    },
});
