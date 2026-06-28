
cc.Class({
    extends: cc.Component,

    properties: {
        prefab: cc.Prefab
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        this.preNode = cc.instantiate(this.prefab)
        this.preNode.parent = this.node
        this.preNode.x=0,this.preNode.y=0
    },

    start () {

    },

    // update (dt) {},
});
