
//物品弹出商店

cce.Window({

    statics: {
        windowPath: "Shop/SimpleItemBuyWindow",
    },

    properties: {
        contentModel: require("ContentModel"),
        labelPrice: cc.Label,
    },

    onShow (showParams) {
        this.itemId = showParams.itemId

        let shopMetaId = Meta.ShopMeta.Types.Item * 100 + this.itemId
        this.shopMeta = Meta.MetaManager.GetMeta(Meta.MetaType.Shop, shopMetaId)
        if (!this.shopMeta) {
            this.close()
            return
        }

        this.labelPrice.string = this.shopMeta.PriceString()

        this.contentModel.show(this.shopMeta.Content())
    },

    onClose() {
        
    },

    update (dt) {
    },

    callClose() {
        this.closeAnim()
    },

    callBuy() {
        AppKit.PaymentWrap.Pay(this.shopMeta.Name(), function(ok) {
            if (ok) {
                this.closeAnim()
                GameKit.SoundManager.playSound("item_purchased")

                AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"item", name: this.shopMeta.Name(), phase: 1})
            } else {
                AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"item", name: this.shopMeta.Name(), phase: -1})
            }
        }.bind(this))

        AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"item", name: this.shopMeta.Name(), phase: 0})
    },

});
