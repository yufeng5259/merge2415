
cce.Window({

    statics: {
        windowPath: "Shop/CashShopWindow",
    },

    properties: {

        labelCash:          cc.Label,

        shopSVTool:        require("ScrollViewTool"),

        icons: [cc.SpriteFrame],

    },
    
    onShow (showParams) {
        this.shopItems = {}
        let metas = Meta.MetaManager.GetMetas(Meta.MetaType.CashShop)
        for (let id in metas) {
            let meta = metas[id]
            if (Game.SUserVillage.MapId() >= meta.MapId()) this.shopItems[id] = meta
        }

        this.SetCashNum()

        this.initShopPage()
    },

    
    onClose () {
        GameKit.GameEvent.UnRegisterEvent(GameKit.GameEvent.EventName.CashEvent, "CashShopWindow")
    },

    update(dt) {
        
    },
    
    callClose() {
        this.closeAnim()
    },

    initShopPage(){
        let ids = Object.keys(this.shopItems)
        this.shopSVTool.setItem(ids, this.initShopItem.bind(this))
    },

    initShopItem(index, id, itemHandle) {
        id = parseInt(id)
        let meta = this.shopItems[id]

        let icon = GameKit.ControllerTable.GetComponent(itemHandle, "icon", cc.Sprite)
        let label = GameKit.ControllerTable.GetComponent(itemHandle, "label", cc.Label)
        let labelPrice = GameKit.ControllerTable.GetComponent(itemHandle, "labelPrice", cc.Label)
        let btnBuy = GameKit.ControllerTable.GetNode(itemHandle, "btnBuy")

        icon.spriteFrame = this.icons[id - 1]
        require("fixedSizeRatio").fitByHeight(icon)

        let item = Game.Content.Merge(meta.Item())[0]
        if (item.Type() == Game.Content.Types.Ap) label.string = `${item.Count().toString()} ${item.Name()}`
        else if (item.Type() == Game.Content.Types.Coin) label.string = `${GameKit.StringUtil.formatNumber(item.Count())}`
        
        labelPrice.string = meta.Price().toString()

        btnBuy.on("click", () => {
            
            let price = meta.Price()
            if (Game.SUser.Cash() < price) {
                DialogWindow.Show(GameKit.i18n.t("CashShopNotEnough"), nullFunction)
                return
            }

            let req = SR.SRUserData.cashExchange(meta.Id())
            req.SetCallBack(function() {
                GameKit.SoundManager.playSound("item_purchased")
            }.bind(this))
            req.Send()
        }, this)
    },

    SetCashNum() {
        GameKit.GameEvent.RegisterEvent(GameKit.GameEvent.EventName.CashEvent, "CashShopWindow", function(data) {
            this.UpdateCashNum()
        }.bind(this))
        this.UpdateCashNum()
    },

    UpdateCashNum() {
        this.labelCash.string = (Math.floor(Game.SUser.Cash() * 100) / 100).toFixed(2)
    },

});
