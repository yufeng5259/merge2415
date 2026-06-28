
var setAliasTexParameters = cc.Class({
    extends: cc.Component,

    editor: CC_EDITOR && {
        executeInEditMode: true
    },

    properties: {
        
    },

    start() {
        if (this.getComponent(cc.Sprite) && this.getComponent(cc.Sprite).spriteFrame) {
            this.getComponent(cc.Sprite).spriteFrame.getTexture().setFilters(cc.Texture2D.Filter.NEAREST, cc.Texture2D.Filter.NEAREST)
            this.getComponent(cc.Sprite)._onTextureLoaded()
        }
    }
    
});

setAliasTexParameters.setSpriteFrame = function(spf) {
    if (spf) spf.getTexture().setFilters(cc.Texture2D.Filter.NEAREST, cc.Texture2D.Filter.NEAREST)
}