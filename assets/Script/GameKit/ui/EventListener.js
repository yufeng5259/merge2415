// 时间监听 主要用来监听 按下 抬起事件
// 会回调列表里的函数 参数(e, pressed) e:event事件 pressed:true为按下 false为抬起

cc.Class({
    extends: cc.Component,

    properties: {
        
        clickEvents: {
            default: [],
            type: cc.Component.EventHandler,
        },
        
        pressEvents: {
            default: [],
            type: cc.Component.EventHandler,
        },

        inScrollView: false
    },

    onEnable: function () {
        this._registerEvent();
    },

    _registerEvent: function () {
        this.node.on(cc.Node.EventType.TOUCH_START, this._onTouchBegan, this);
        this.node.on(cc.Node.EventType.TOUCH_MOVE, this._onTouchMove, this);
        this.node.on(cc.Node.EventType.TOUCH_END, this._onTouchEnded, this);
        this.node.on(cc.Node.EventType.TOUCH_CANCEL, this._onTouchCancel, this);
    },

    // touch event handler
    _onTouchBegan: function (event) {
        this._pressed = true;

        cc.Component.EventHandler.emitEvents(this.pressEvents, event, true);
        this.node.emit('press', this);
        
        if (!this.inScrollView) event.stopPropagation();
    },

    _onTouchMove: function (event) {
        if (!this._pressed) return;
        // mobile phone will not emit _onMouseMoveOut,
        // so we have to do hit test when touch moving
        var touch = event.touch;
        var hit = this.node._hitTest(touch.getLocation());

        if (!this.inScrollView) event.stopPropagation();
    },

    _onTouchEnded: function (event) {

        if (this._pressed) {
            cc.Component.EventHandler.emitEvents(this.clickEvents, event);
            this.node.emit('click', this);

            cc.Component.EventHandler.emitEvents(this.pressEvents, event, false);
        }
        this._pressed = false;
        if (!this.inScrollView) event.stopPropagation();
    },

    _onTouchCancel: function (event) {
        if (!event.simulate) {
            if (this._pressed) {
                cc.Component.EventHandler.emitEvents(this.pressEvents, event, false);
            }
            this._pressed = false;
        }
    },

    onDisable: function() {
        this._pressed = false;

        this.node.off(cc.Node.EventType.TOUCH_START, this._onTouchBegan, this);
        this.node.off(cc.Node.EventType.TOUCH_MOVE, this._onTouchMove, this);
        this.node.off(cc.Node.EventType.TOUCH_END, this._onTouchEnded, this);
        this.node.off(cc.Node.EventType.TOUCH_CANCEL, this._onTouchCancel, this);
    },
});
