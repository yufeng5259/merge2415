let SpriteItem=require('SpriteItem')
cc.Class({
    extends: cc.Component,

    properties: {
        
    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    start () {
        let subjectMeta=Game.ActivityManager.GetActiveActivity(Meta.ActivityMeta.Types.Pay,Meta.ActivityMeta.SubTypes.SubjectCard)
        if(!subjectMeta)return

        this.node.getComponent(cc.Sprite).spriteFrame=CommonAssets.instance.cardLimitSkinAssets.cardBg
    },
});
