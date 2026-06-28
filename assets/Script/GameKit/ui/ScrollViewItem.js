var hasTouchInScrollViewClass = [cc.Button, "EventListener"]

//作为scrollViewTool 元件上添加的脚本
cc.Class({
    extends: cc.Component,

    properties: {
        // foo: {
        //     // ATTRIBUTES:
        //     default: null,        // The default value will be used only when the component attaching
        //                           // to a node for the first time
        //     type: cc.SpriteFrame, // optional, default is typeof default
        //     serializable: true,   // optional, default is true
        // },
        // bar: {
        //     get () {
        //         return this._bar;
        //     },
        //     set (value) {
        //         this._bar = value;
        //     }
        // },
        index: 0,
        id: 0,
    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    start () {
        hasTouchInScrollViewClass.forEach(c => {this.getComponentsInChildren(c).forEach(x => {x.inScrollView = true})})
        
        this.update(0)
    },

    registerInit(func) {
        this.initFunc = func
    },

    update (dt) {
        if (!this.inited && this.scrollViewTool) {
            if (this.id === null || this.id === undefined) {
                this.node.active = false
                this.inited = true
                return
            }
            if (this.noLazy || this.scrollViewTool.isItemInView(this.index)) {
                this.inited = true
                if (this.initFunc) this.initFunc(this.index, this.id, this.node)
            }
        }
    },

    setData(index, id) {
        this.index = index
        this.id = id
        this.inited = false
        if (this.id !== null && this.id !== undefined) this.node.active = true
    },

    refresh() {
        this.inited = false
        if (this.id !== null && this.id !== undefined) this.node.active = true
        this.update(0)
    }
});
