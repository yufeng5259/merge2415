const shopIdVIPWeek = 1101
const shopIdVIPMonth = 1102
const shopIdVIPYear = 1103

cce.Window({

    statics: {
        windowPath: "VIP/VIPGetWindow",
    },

    properties: {
        labelReward100M: cc.Label,
        labelRewardRate: cc.Label,

        spDailyItem: require("ContentModel"),
        spDailyItemParent: cc.Node,
        labelDailyApMax1: cc.Label,
        labelDailyApMax2: cc.Label,
        labelDailyApRec1: cc.Label,
        labelDailyApRec2: cc.Label,

        spButtonNormal: cc.Node,
        spButtonTrial: cc.Node,

        labelPriceWeek: cc.Label,
        labelPriceMonth: cc.Label,
        labelPriceYear: cc.Label,
        labelPriceWeek2: cc.Label,
        labelPriceMonth2: cc.Label,
        labelPriceYear2: cc.Label,
    },

    onShow (showParams) {
        this.labelReward100M.string = BigNumber.format(100000000)
        this.labelRewardRate.string = "+" + Math.round(G.GameConstance.vipSlotActivityAdd * 100) + "%"

        this.spDailyItemParent.destroyAllChildren()
        let rewards = Game.Content.FromStrings(G.GameConstance.vipDailyReward)
        rewards.forEach(reward => {
            let itemHandle = cc.instantiate(this.spDailyItem.node)
            itemHandle.parent = this.spDailyItemParent
            itemHandle.getComponent("ContentModel").show(reward)
        })
        this.labelDailyApMax1.string = G.GameConstance.apMax.toString()
        this.labelDailyApMax2.string = G.GameConstance.vipApMax.toString()
        this.labelDailyApRec1.string = G.GameConstance.apRecoverSpins.toString()
        this.labelDailyApRec2.string = G.GameConstance.vipApRecoverSpins.toString()

        this.shopMetaWeek = Meta.MetaManager.GetMeta(Meta.MetaType.Shop, shopIdVIPWeek)
        this.shopMetaMonth = Meta.MetaManager.GetMeta(Meta.MetaType.Shop, shopIdVIPMonth)
        this.shopMetaYear = Meta.MetaManager.GetMeta(Meta.MetaType.Shop, shopIdVIPYear)
        this.labelPriceWeek.string = this.shopMetaWeek.PriceString()
        this.labelPriceMonth.string = this.shopMetaMonth.PriceString()
        this.labelPriceYear.string = this.shopMetaYear.PriceString()
        this.labelPriceWeek2.string = this.shopMetaWeek.PriceString()
        this.labelPriceMonth2.string = String.format(GameKit.i18n.t("VipGetTrialButtonDes2"), this.shopMetaMonth.PriceString())
        this.labelPriceYear2.string = this.shopMetaYear.PriceString()

        if (!AppKit.SdkManager.IsNative() || !AppKit.SdkManager.IsAndroid() || Game.SUserStatus.data.trial || (Game.SUserStatus.data.vipToken != null && Game.SUserStatus.data.vipToken != "")) {
            this.spButtonNormal.active = true
            this.spButtonTrial.active = false
        } else {
            this.spButtonNormal.active = false
            this.spButtonTrial.active = true
        }
    },

    onClose() {
        
    },

    callClose() {
        this.closeAnim()
    },

    onClickInfoSub() {
        if (AppKit.SdkManager.IsIos())
            cc.sys.openURL("https://getcoingang.com/scription_ios.html")
        else 
            cc.sys.openURL("https://getcoingang.com/scription_and.html")
    },

    onClickInfoPri() {
        cc.sys.openURL("https://getcoingang.com/privacy.html")
    },

    onClickWeek() {
        this.BuySubscription(this.shopMetaWeek.Name())
    },

    onClickMonth() {
        this.BuySubscription(this.shopMetaMonth.Name())
    },

    onClickYear() {
        this.BuySubscription(this.shopMetaYear.Name())
    },

    BuySubscription(id) {
        AppKit.PaymentWrap.Pay(id, function(ok, res) {
            if (ok) {
                GameKit.SoundManager.playSound("item_purchased")

                this.closeAnim()
                if (res.vipDailyReward) {
                    UIRoot.instance.openChildWindow("VIPDailyRewardWindow", {vipDailyReward:res.vipDailyReward})
                }

                AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"vip", name: id, phase: 1})
            } else {
                AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"vip", name: id, phase: -1})
            }
        }.bind(this))

        AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"vip", name: id, phase: 0})
    },
});
