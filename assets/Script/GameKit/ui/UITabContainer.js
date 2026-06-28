
cc.Class({
    extends: cc.Component,

    properties: {
        tabs: [require("UITabNode")]
    },


    start () {

    },

    onShow(func = null, defaultIndex = 0) {
        this.changeCallback = func
        this.index = defaultIndex || 0

        for (let i = 0; i < this.tabs.length; i++) {
            let tab = this.tabs[i]
            tab.index = i
            tab.disable()
            tab.node.on("click", () => {
                this.changeIndex(i)
            }, this)
        }

        this.enableIndex(this.index, true)
    },

    changeIndex(index) {
        if (this.index == index) return
        this.disableIndex(this.index)
        this.index = index
        this.enableIndex(this.index)
    },
    disableIndex(index) {
        this.tabs[index].disable()
    },
    enableIndex(index, first) {
        this.tabs[index].enable()
        if (this.changeCallback) this.changeCallback(index, this.tabs[index], first)
    },

    setChangeCallback(func) {
        this.changeCallback = func
    },
});
