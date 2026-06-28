
cc.Class({
    extends: cc.Component,

    properties: {
        shopItemBg:{
            default:null,
            type:cc.SpriteFrame,
            tooltip:'商店中背景图',
        },
        desItemBg:{
            default:null,
            type:cc.SpriteFrame,
            tooltip:'箱子描述背景图',
        },
        cardBg:{
            default:null,
            type:cc.SpriteFrame,
            tooltip:'卡片背景框',
        },
        cardDiBg:{
            default:null,
            type:cc.SpriteFrame,
            tooltip:'卡片底图',
        },
        subject_4_image:{
            default:null,
            type:cc.SpriteFrame,
            tooltip:'4张卡箱子图',
        },
        subject_4_image_open:{
            default:null,
            type:cc.SpriteFrame,
            tooltip:'4张卡箱子打开图',
        },
        subject_8_image:{
            default:null,
            type:cc.SpriteFrame,
            tooltip:'8张卡箱子图',
        },
        subject_8_image_open:{
            default:null,
            type:cc.SpriteFrame,
            tooltip:'8张卡箱子打开图',
        },
    },
});
var CardLimitSkinAssetsSetting={}
CardLimitSkinAssetsSetting.isActive=false//是否开启限时卡牌
//限时卡牌箱子对应id
CardLimitSkinAssetsSetting.box = {
    '14':'subject_4_image',
    '14_open':'subject_4_image_open',
    '15':'subject_8_image',
    '15_open':'subject_8_image_open',
}
global.CardLimitSkinAssetsSetting = CardLimitSkinAssetsSetting
