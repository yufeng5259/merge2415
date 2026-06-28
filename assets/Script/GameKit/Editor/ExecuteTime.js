
cc.Class({
    extends: cc.Component,

    properties: {
        onloadString: "",
        startString: "",
        enableString: "",
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        console.log(this.onloadString, "onload")
    },

    start () {
        console.log(this.startString, "start")
    },

    onEnable () {
        console.log(this.enableString, "onEnable")
    },
});
