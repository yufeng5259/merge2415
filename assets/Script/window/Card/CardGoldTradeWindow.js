
cce.Window({

    statics: {
        windowPath: "Card/CardGoldTradeWindow",
    },

    properties: {
        card1: require("CardModel"),
        cardNew1: cc.Node,
        card2: require("CardModel"),
        cardNew2: cc.Node,

        labelName: cc.Label,
        labelTimer: cc.Label,
    },

    onShow (showParams) {
        this.meta = showParams.meta

        let cardId1 = this.meta.Param().cardId1
        this.card1.show(cardId1, "no-check")
        this.card1.show_more_count("check")
        let cardMeta1 = Meta.MetaManager.GetMeta(Meta.MetaType.Card, cardId1)
        this.cardNew1.active = Game.SUserCard.CardNum(cardId1) <= 0

        let cardId2 = this.meta.Param().cardId2
        this.card2.show(cardId2, "no-check")
        this.card2.show_more_count("check")
        let cardMeta2 = Meta.MetaManager.GetMeta(Meta.MetaType.Card, cardId2)
        this.cardNew2.active = Game.SUserCard.CardNum(cardId2) <= 0
        
        this.labelName.string = cardMeta1.Name() + " & " + cardMeta2.Name()

        this.leftTime = 0
        this.update(0)
    },

    onClose() {
        
    },

    //update (dt) {},

    callClose() {
        this.closeAnim()
    },

    callGo() {
        this.closeAnim(() => {
            if (!this.childWindowChain) {
                UIRoot.instance.openChildWindow("CardAllSetWindow")
            }
        })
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

});
