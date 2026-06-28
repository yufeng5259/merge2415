// Learn cc.Class:
//  - https://docs.cocos.com/creator/manual/en/scripting/class.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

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
        mergePrefab: cc.Prefab,
    },
    loadMergeLevelMap(levelId, cb) {
        //1.先获取prefab
        //2.再根据数据重置tile分布
        if (this.mergeNodeUI) {
            this.mergeNodeUI.node.destroy()
            this.mergeNodeUI = null;
            this.mergeLevelNode = null;
        }
        // if (this.oldMergeLevelResName) {
        //     cce.releaseRes(this.oldMergeLevelResName, cc.Prefab);
        //     this.oldMergeLevelResName = null;
        // }

        let mergeNode = cc.instantiate(this.mergePrefab)
        mergeNode.x = 0, mergeNode.y = 0
        mergeNode.parent = this.node
        this.mergeNodeUI = mergeNode.getComponent("MergeUI")
        this.mergeLevelNode = this.mergeNodeUI.CreateMergeLevelNode()
        

        let self = this
        let isFirst = false;
        if (Object.keys(Game.SUserMerge.GetMergeMapData()).length == 0) {
            //没有数据是新地图，使用配置的数据
            isFirst = true;
        }
        self.mergeLevelNode.InitMergeMap(Game.SUserMerge.GetMergeMapData(), isFirst, () => {
            if (cb) {
                cb()
            }
        });

    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    start () {

    },

    // update (dt) {},
});
