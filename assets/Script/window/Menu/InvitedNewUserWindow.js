

cce.Window({

    statics: {
        windowPath: "Menu/InvitedNewUserWindow",
    },

    properties: {

        spAvatar: cc.Sprite,

        labelSpin: cc.Label,
        labelDes: cc.Label,
    },

    onShow (showParams) {
        let data = showParams.data

        require("UserInfoModel").SetAvatar(this.spAvatar, new Game.User().updateData(data["user"]))

        let add = this.get_add_number()

        this.labelSpin.string = '+' + add.toString()

        let strkey = "NewUserInvitedDes"
        if (AppKit.SdkManager.IsNative()) strkey = "NewUserInvitedDesApp"
        this.labelDes.string = String.format(GameKit.i18n.t(strkey), data["user"]["name"], add.toString())
    },

    onClose() {
        
    },

    update (dt) {
        
    },

    callClose() {
        this.closeAnim()
    },
    
    get_add_number() {
        let data = G.GameConstance.spinsPerInvite
        let mapId = Game.SUserVillage.MapId()
        let is = 0
        for (let mid in data) {
            if (mapId >= parseInt(mid)) {
                is = data[mid]
            } else {
                break
            }
        }
        return is
    }

});
