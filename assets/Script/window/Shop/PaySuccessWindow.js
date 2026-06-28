
cce.Window({

    statics: {
        windowPath: "Shop/PaySuccessWindow",
    },

    properties: {
        spCoin: cc.Node,
        spSpin: cc.Node,
        spPack: cc.Node,
        spTreat: cc.Node,
        spShield: cc.Node,
        spCard: cc.Node,
    },

    onShow (showParams) {
        this.spCoin.active = showParams.from == "coin"
        this.spSpin.active = showParams.from == "spin"
        this.spPack.active = showParams.from == "pack"
        this.spTreat.active = showParams.from == "treat"
        this.spShield.active = showParams.from == "shield"
        this.spCard.active = showParams.from == "card"

        require("CardChestOpenWindow").tryShow()
    },

    onClose() {
        
    },

    //update (dt) {},

    callClose() {
        this.closeAnim()
    },

});
