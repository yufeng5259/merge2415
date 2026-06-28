cc.Class({
    extends: cc.Component,

    ctor(){
        this.oldY = 0
        this.oldX = 0
    },

    properties: {
        offsetX : 0,
        offsetY : 0,
        button : { default: null,  type: cc.Button},
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        var self = this
        self.button.node.offsetAnim = self
        self.oldY = this.node.y
        self.oldX = this.node.x
    },

    onEnable: function() {
        // 随着按钮按下和释放，偏移位置
        var self = this
        
        self.button.node.on(cc.Node.EventType.TOUCH_START, self.onButtonPress, this)

        self.button.node.on(cc.Node.EventType.TOUCH_END, self.onButtonRelease, this)
        self.button.node.on(cc.Node.EventType.TOUCH_CANCEL, self.onButtonRelease, this)

    },
    
    onDisable: function() {
        this.node.targetOff(this.node)
    },

    start () {

    },

    onButtonPress: function(event){
        var self = this
        self.node.x = self.oldX + self.offsetX
        self.node.y = self.oldY + self.offsetY
    },

    onButtonRelease: function(event){
        if (!event.simulate) {
            var self = this
            self.node.x = self.oldX
            self.node.y = self.oldY
        }
    }
    // update (dt) {},
});
