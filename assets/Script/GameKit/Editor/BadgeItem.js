
cc.Class({
    extends: cc.Component,

    properties: {
        label: cc.Label,
    },

    onLoad () {
        this.num = 0
    },

    SetNum(n) {
        this.label.string = n.toString()

        this.node.active = n > 0

        this.num = n
    }

});
