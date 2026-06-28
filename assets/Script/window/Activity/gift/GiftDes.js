const ContentModel = require("ContentModel")

cc.Class({
    extends: cc.Component,

    properties: {
        bgsSpriteFrames:[cc.SpriteFrame],
        reward_layout:cc.Node,
        item:cc.Node,
        bg:cc.Sprite
    },

    show(reward){
        let contents=[]
        this.reward_layout.destroyAllChildren()
        if(reward.ContentId()==Game.UserItems.ToolType.Muchui){
            contents=Game.Content.FromStrings(Meta.BuildingItemPackMeta.GetValueByLevel(Game.SUserVillage.MapId()).reward)

        }
        this.bg.spriteFrame=this.bgsSpriteFrames[reward.ContentId()-1]
        // let re= reward
        // let contents = showParams.contents
        // contents = Game.Content.Merge(contents)
        // this.oldCoin = showParams.oldCoin
        // this.noChest = showParams.noChest

        // this._icons = []
        // if(contents.length==0){

        // }else{

        // }
        for (let i = 0; i < contents.length; i++) {
            let content = Game.Content.FromContent(contents[i])
            let newItem = cc.instantiate(this.item)
            newItem.parent = this.reward_layout
            newItem.y=0
            // newItem.x = poses[count][i]
            newItem.active = true
            newItem.getComponent(ContentModel).show(content)
            // let newIcon = GameKit.ControllerTable.GetComponent(newItem, "icon", cc.Sprite)
            // let newCount = GameKit.ControllerTable.GetComponent(newItem, "count", cc.Label)
            // content.Icon(newIcon, () => {
            //     require("fixedSizeRatio").fitByHeight(newIcon, 125)
            // })
            // newCount.string = GameKit.StringUtil.formatNumber(content.Count())
        }

        

    },
});
