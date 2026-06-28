
cc.Class({
    extends: require("ResourceTextureLoader"),

    properties: {
        village: "",
    },

    onEnable () {
        this.vload()
    },

    vload() {
        this.path = "res/village/" + this.village + "/res/" + this.node.name
        this.load()
    }

    // update (dt) {},
});
