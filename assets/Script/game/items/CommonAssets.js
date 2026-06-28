var KeySprite = cc.Class({
    name: 'KeySprite',
    properties: {
        key: '',
        sprite: cc.SpriteFrame,
    }
});

class IconType{
    type_2="icon_coin"
}


///资源类型
// var ToolIconTypes=cc.Enum({
//     sprite:1,
//     spine:2,
//     atlas:3
// });
// var ToolIcon = cc.Class({
//     name: 'ToolIcon',
//     properties: {
//         spineUrl:sp.SkeletonData,
//         atlas:cc.SpriteAtlas,

//     }
// });

var SpineAnimation = cc.Class({
    name: 'SpineAnimation',
    properties: {
        spineUrl:sp.SkeletonData,
        animalName:{
            default:"",
            tooltip:"值为动画名称,含有多个动画用=分割"
        },
    }
});

var CommonAssets = cc.Class({
    extends: cc.Component,

    properties: {
        avatar_default: cc.SpriteFrame,//头像默认图
        icon_TaskPoint: cc.SpriteFrame,
        icon_exp: cc.SpriteFrame,
        icon_coin: cc.SpriteFrame,
        icon_coinB: cc.SpriteFrame,
        icon_cash: cc.SpriteFrame,
        icon_spin: cc.SpriteFrame,
        icon_spinB: cc.SpriteFrame,
        icon_shield: cc.SpriteFrame,
        icon_pack: cc.SpriteFrame,
        sp_cardmodel: cc.SpriteFrame,
        icon_share: cc.SpriteFrame,
        icon_raid: cc.SpriteFrame,
        icon_attack: cc.SpriteFrame,
        icon_build: cc.SpriteFrame,

        atlas_item: cc.SpriteAtlas,
        atlas_symbol: cc.SpriteAtlas,
        atlas_activity_item: cc.SpriteAtlas,
        atlas_cardchest: cc.SpriteAtlas,
        atlas_randomPack: cc.SpriteAtlas,
        atlas_presentPack: cc.SpriteAtlas,
        atlas_guildBadge:cc.SpriteAtlas,
        atlas_mergeIcon:cc.SpriteAtlas,//棋子图集
        atlas_mergeIconBg:cc.SpriteAtlas,//棋子背景图集

        type_20_1:cc.SpriteFrame,//限时老虎机双倍金币道具
        type_20_2:cc.SpriteFrame,//限时村庄完成建造奖励
        type_20_3:cc.SpriteFrame,//限时建造村庄折扣
        toolSpineAnimation:[SpineAnimation],    //道具素材动画
        toolSpineAtlas:cc.SpriteAtlas,//道具素材图集
        bossRankIcon:cc.SpriteFrame,
        avatarFrames:cc.SpriteAtlas,//头像帧图集
        avatars:cc.SpriteAtlas,//头像图集
    },

    statics: {
        instance: null,
    },

    onLoad: function () {
        CommonAssets.instance = this
    },

    onDestroy() {
        CommonAssets.instance = null
    },

    update() {
        
    },

    getByAtlas(atlas, name) {
        return this[atlas].getSpriteFrame(name)
    },

    getToolSpineAnimationByKey(key){
        for (let index = 0; index < this.toolSpineAnimation.length; index++) {
            const toolAnim = this.toolSpineAnimation[index];
            const nameArr=toolAnim.animalName.split("=");
            if(nameArr.indexOf(key.toString())>-1){
                return toolAnim
            }
        }
        return null
    }
});

CommonAssets.Atlases = {
    Item: "atlas_item",
    SlotSymbol: "atlas_symbol",
    ActivityItem: "atlas_activity_item",
    CardChest: "atlas_cardchest",
    RandomPack: "atlas_randomPack",
    PresentPack: "atlas_presentPack",
    GuildBadge:"atlas_guildBadge",
    toolSpineAtlas:"toolSpineAtlas",
    MergeIcon:"atlas_mergeIcon",
    MergeIconBg:"atlas_mergeIconBg",
    AvatarFrames:"avatarFrames",
}

// CommonAssets.ToolIconTypes=ToolIconTypes

///

global.CommonAssets = CommonAssets