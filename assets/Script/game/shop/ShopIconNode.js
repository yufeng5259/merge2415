
cc.Class({
    extends: cc.Component,

    properties: {
        spinIcons: [cc.SpriteFrame],
        coinIcons: [cc.SpriteFrame],
        chestIcons: [cc.SpriteFrame],
        treatIcons: [cc.SpriteFrame],
        gemIcons:[cc.SpriteFrame],
        saleIcons:[cc.SpriteFrame],
        hotIcons:[cc.SpriteFrame]
    },

    onLoad () {

    },

    //获取Spin图片
    getSpinSprite(index) {
        return this.spinIcons[index]
    },

    getCoinSprite(index){
        return this.coinIcons[index]
    },

    getChestSprite(index){
        return this.chestIcons[index]
    },

    getTreatSprite(index){
        return this.treatIcons[index]
    },
    getGemSprite(index){
         return this.gemIcons[index]
    },
    getSaleSprite(index){
        return this.saleIcons[index]
    },
    getHotSprite(index){
        return this.hotIcons[index]
    },
});
