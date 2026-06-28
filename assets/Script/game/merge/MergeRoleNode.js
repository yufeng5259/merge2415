cc.Class({
    extends: cc.Component,

    properties: {
        ske: sp.Skeleton,

        nameIdle: "idle",
        nameHappy: "happy",
        nameLeave: "leave",
        nameShow: "show",
    },

    onLoad() {
        if (!this.ske) {
            this.ske = this.getComponent(sp.Skeleton)
        }
    },

    start() {
    },

    _play(name, loop, nextName, nextLoop) {
        if (!this.ske || !name) return
        this.ske.setAnimation(0, name, !!loop)
        if (nextName) {
            this.ske.addAnimation(0, nextName, !!nextLoop)
        }
    },

    playIdle() {
        this._play(this.nameIdle, true)
    },

    playHappy() {
        this._play(this.nameHappy, false, this.nameIdle, true)
    },

    playLeave() {
        this._play(this.nameLeave, false)
    },

    playShow() {
        this._play(this.nameShow, false, this.nameIdle, true)
    },

    playComplete() {
        this.playHappy()
    },
});
