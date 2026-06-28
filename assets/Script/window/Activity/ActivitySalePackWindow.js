
cce.Window({

    properties: {
        nodes: [cc.Node],

        items: [require("ContentModel")],

        labelPrice: cc.Label,
        labelOldPrice: cc.Label,
        labelOldPriceLine: cc.Node,
        labelTimer: cc.Label,
        labelOff: cc.Label,
        spBg: cc.Sprite,

        spDecoration: cc.Node,
    },

    statics: {
        windowPath: "Activity/ActivitySalePackWindow",
    },

    onShow(showParams) {
        this.meta = showParams.meta
        this.metaParam = this.meta.Param()
        
        this.shopId = this.meta.ShopId()
        this.shopMeta = Meta.MetaManager.GetMeta(Meta.MetaType.Shop, this.shopId)
        this.contents = Game.Content.Merge(this.shopMeta.Content().Contents())

        this.items.forEach((x, i) => {
            x.show(this.contents[i])
            if (!this.contents[i]) x.node.active = false
        })
        
        this.labelPrice.string = this.shopMeta.PriceString()

        if (this.shopMeta.Type() == Meta.ShopMeta.Types.DynamicPack) {
            let packMeta = Meta.DynamicPackMeta.FindMeta(this.shopMeta.Content().Id(), Game.SUserVillage.MapId(), Game.SUserRecord.GetPurchaseMoney())
            if (packMeta.OldPriceShopId()) {
                let oldPriceShopMeta = Meta.MetaManager.GetMeta(Meta.MetaType.Shop, packMeta.OldPriceShopId())
                if (oldPriceShopMeta) {
                    this.labelOldPrice.string = oldPriceShopMeta.PriceString()
                } else {
                    if (!this.metaParam.oldPriceLine) this.metaParam.oldPriceLine = {}
                    this.metaParam.oldPriceLine.width = 0
                    this.labelOldPrice.string = ""
                }
            } else {
                if (!this.metaParam.oldPriceLine) this.metaParam.oldPriceLine = {}
                this.metaParam.oldPriceLine.width = 0
                this.labelOldPrice.string = ""
            }
        } else {
            if (this.metaParam.oldPriceShopId) {
                let oldPriceShopMeta = Meta.MetaManager.GetMeta(Meta.MetaType.Shop, this.metaParam.oldPriceShopId)
                if (oldPriceShopMeta) {
                    this.labelOldPrice.string = oldPriceShopMeta.PriceString()
                } else {
                    if (!this.metaParam.oldPriceLine) this.metaParam.oldPriceLine = {}
                    this.metaParam.oldPriceLine.width = 0
                    this.labelOldPrice.string = ""
                }
            } else {
                if (!this.metaParam.oldPriceLine) this.metaParam.oldPriceLine = {}
                this.metaParam.oldPriceLine.width = 0
                this.labelOldPrice.string = ""
            }
        }

        let rawNames = []
        this.nodes.forEach(x => {
            CCTools.SetNodeByParam(x, this.metaParam[x.name])
            rawNames.push(x.name)
        })
        for (let name in this.metaParam) {
            if (rawNames.contains(name)) continue;
            if (name == "badgeTime" || name == "oldPriceShopId") continue;
            let nnode = new cc.Node(name)
            nnode.parent = this.spDecoration
            CCTools.SetNodeByParam(nnode, this.metaParam[name])
        }

        if (this.shopMeta.Type() == Meta.ShopMeta.Types.DynamicPack) {
            let packMeta = Meta.DynamicPackMeta.FindMeta(this.shopMeta.Content().Id(), Game.SUserVillage.MapId(), Game.SUserRecord.GetPurchaseMoney())
            this.labelOff.string = Math.round(packMeta.Off() * 100).toString() + "%"
        } else {
            this.labelOff.string = Math.round(this.shopMeta.Off() * 100).toString() + "%"
        }

        let img = this.meta.Image()
        if (img.startsWith("http")) {
            cce.loaderLoad({url: img, type: "png"}, function (err, v) {
                if (err != null) { Logs.Warning(err); return }
                if (!this.spBg || !this.node) return
                this.spBg.spriteFrame = new cc.SpriteFrame(v)
            }.bind(this))
        } else {
            let resName = 'res/Activity/images/' + img
            cce.loadRes(resName, cc.SpriteFrame, function (err, v) {
                if (err != null) { Logs.Warning(err); return }
                if (!this.spBg || !this.node) return
                this.spBg.spriteFrame = v
            }.bind(this))
        }

        this.leftTime = 0
        this.update(0)
    },

    update() {
        if (this.leftTime != null) {

            let currentTime = GameKit.TimeUtil.getCurrentTime()
            
            this.leftTime = this.meta.EndTime() - currentTime

            this.labelTimer.string = GameKit.i18n.t("ActivityTimeleft") + " " + GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, false)

            if (this.leftTime <= 0) {
                this.leftTime = null
            }
        }
    },

    close_window() {
        this.closeAnim()
    },

    callBuy() {
        let shopmeta = this.shopMeta
        let congrats = Game.SUserStatus.DoubleTicketTime()
        let congratsR = Game.SUserStatus.DoubleTicketRate()
        AppKit.PaymentWrap.Pay(shopmeta.Name(), function(ok) {
            if (ok) {
                GameKit.SoundManager.playSound("item_purchased")

                UIRoot.instance.openChildWindow("PaySuccessWindow", {from:"pack", showCallback: (wnd) => {
                    wnd.addOnCloseFunc(() => {
                        if (this.node) this.closeAnim()
                    })
                }})

                let purchasedActivityId = GameKit.PlayerPrefs.GetObject("purchasedActivityId", [])
                purchasedActivityId.push(this.meta.Id())
                GameKit.PlayerPrefs.SetObject("purchasedActivityId", purchasedActivityId)
                GameMainWindow.instance.RemoveActivityBadge(this.meta.Id())
                Game.ActivityManager.logined()

                AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"pack", name: shopmeta.Name(), phase: 1})

                if (congrats > GameKit.TimeUtil.getCurrentTime()) {
                    AppKit.LogEventWrap.logEvent("CongratsDetail", {id: shopmeta.Name(), rate: congratsR, leftTime: congrats-GameKit.TimeUtil.getCurrentTime()})
                }
            } else {
                AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"pack", name: shopmeta.Name(), phase: -1})
            }
        }.bind(this))

        AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"pack", name: shopmeta.Name(), phase: 0})
    }
});