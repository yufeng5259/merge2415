/**合成临时数据 */
let ContentModel = require("ContentModel")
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
        icon:cc.Sprite,
        reward_item:ContentModel,
        dotLabel:cc.Label,
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        this.mergeId = -1
        this.envStatus = -1
        this.addtionId = -1
        this.mergeDataStr = null
    },

    ShowIcon (mergeDataStr) {
        if(mergeDataStr==null){
            this.node.active=false
            return
        }
        this.node.active=true
        this.dotLabel.string=Game.SUserMerge.GetPendingRewardsCount()

        // t:piece=>棋子
        // t:content=>所有的道具,方便后续扩展
        // t:cardChest=>卡牌箱子


        let d=mergeDataStr.d;
        let t=mergeDataStr.t;
        // console.log(t,'piece',d);
        
        
        this.mergeDataStr = mergeDataStr
        console.log(mergeDataStr,"数据",d);
        
        if(t=='piece'){
            let arr = d.split('_')
            this.mergeId = parseInt(arr[0])
            this.envStatus = parseInt(arr[1])
            this.addtionId = parseInt(arr[2])
            let meta = Meta.MetaManager.GetMeta(Meta.MetaType.MergeElements, this.mergeId)
            this.icon.spriteFrame = GamePlay.instance.mergeRoot.mergeLevelNode.iconAtlas.getSpriteFrame(meta.Icon())
        }else if(t=='content'||t=='pack'){
            let rewards =  Game.Content.FromString(d)
            this.reward_item.show(rewards)
        }else if(t=='cardChest'){
            let rewards =  Game.Content.FromString(d)
            this.reward_item.show(rewards)
        }
    },
    GetMergeType(){
        return this.mergeDataStr.t
    },
    GetMergeDataStr(){
        return this.mergeDataStr.d
    },

    // update (dt) {},
});
