
cc.Class({
    extends: cc.Component,

    properties: {
        card1: require("CardModel"),
        cardNew1: cc.Node,
        card2: require("CardModel"),
        cardNew2: cc.Node,

    },

    Show (centerWindow, activityMeta) {
        this.meta = activityMeta
        this.activityId = activityMeta.Id()
        
        let cardId1 = this.meta.Param().cardId1
        this.card1.show(cardId1, "no-check")
        this.card1.show_more_count("check")
        this.cardNew1.active = Game.SUserCard.CardNum(cardId1) <= 0

        let cardId2 = this.meta.Param().cardId2
        this.card2.show(cardId2, "no-check")
        this.card2.show_more_count("check")
        this.cardNew2.active = Game.SUserCard.CardNum(cardId2) <= 0
    },

});
