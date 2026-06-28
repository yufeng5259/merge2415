
var CardJoinGroupWindow = cce.Window({

    statics: {
        windowPath: "Card/CardJoinGroupWindow",
    },

    properties: {
        card1: require("CardModel"),
        card2: require("CardModel"),
    },

    onShow (showParams) {
        this.card1.show(607, "no-check")
        this.card1.show_more_count("reset")
        this.card2.show(407, "no-check")
        this.card2.show_more_count("reset")
    },

    onClose() {
        
    },

    //update (dt) {},

    callClose() {
        this.closeAnim()
    },

    callOpen() {
        cc.sys.openURL("https://www.facebook.com/groups/1146240922885406/")
        this.closeAnim()
    },
});

CardJoinGroupWindow.TryShow = function() {
    if (!G.GameConfig.fbGroupCard) return
    if (!Game.SUser.IsFacebook()) return
    let c = GameKit.DataCache.GetData("CardJoinGroupWindow_count")
    if (c == null) c = 2
    c++
    if (c >= 5) {
        setTimeout(() => {
            UIRoot.instance.openChildWindow("CardJoinGroupWindow")
        }, 100);
        c = 0
    }
    GameKit.DataCache.SetData("CardJoinGroupWindow_count", c)
}