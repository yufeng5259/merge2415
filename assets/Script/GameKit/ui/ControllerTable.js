//不用有类 或 不用在类的properties声明 的 ccNode 列表
//加到节点的组建中， 可以将ccNode拖入 在代码中获取

var Item = cc.Class({
    name: 'Item',
    properties: {
        key: '',
        node: cc.Node,
    }
});

var ControllerTable = cc.Class({
    extends: cc.Component,

    editor: CC_EDITOR && {
        menu:"GameKit/Editor/ControllerTable",
    },

    properties: {
        //用 Node 的名字作为key
        controllers: {
            default: [],
            type: cc.Node,
        },
        //自定义key
        keyControllers: {
            default: [],
            type: Item,
        }
    },

    statics: {
        GetNode: function(root, name) {return root.getComponent(ControllerTable).getNode(name)},
        GetComponent: function(root, name, comp) {return root.getComponent(ControllerTable).getNode(name).getComponent(comp)},
    },

    init() {
        if (this.inited) return
        
        this.nodes = {}
        this.controllers.forEach(function(con) {
            if (con != null) this.nodes[con.name] = con
        }.bind(this))
        this.keyControllers.forEach(function(con) {
            if (con != null) this.nodes[con.key] = con.node
        }.bind(this))

        this.inited = true
    },

    getNode(name) {
        this.init()
        return this.nodes[name]
    },
});
ControllerTable.Item = Item