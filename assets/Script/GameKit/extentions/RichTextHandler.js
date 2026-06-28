/**
 * 与RichText一起用来触发文本点击事件
 * eg:1.在本脚本中key 设为 h1，点击事件设置对象、脚本与方法（onH1）
 *    2.<on click="handle" param="h1">click me!</on> 
 *      文本中param填上需要触发点击事件的key
 *    3.onH1(e, p) {console.log("h1", e, p)} 对应对象的该方法会被调用
 *      参数中e为点击event，p为设置的参数
 */
var RichTextHandleItem = cc.Class({
    name: 'RichTextHandleItem',
    properties: {
        key: '',
        handler: {
            default: null,
            type: cc.Component.EventHandler,
        },
    }
});

cc.Class({
    extends: cc.Component,

    properties: {
        handlers: [RichTextHandleItem],
    },

    start () {
        this.init()
    },

    init() {
        if (this.inited) return
        
        this._handlers = {}
        this.handlers.forEach(function(con) {
            if (con != null) this._handlers[con.key] = con.handler
        }.bind(this))

        this.inited = true
    },

    handle(e, key) {
        this.init()
        if (this._handlers[key]) {
            this._handlers[key].emit([e]);
        }
    }
});
