let levelIds = {
    1: [1, 49],
    2: [50, 99],
    3: [100, 149],
    4: [150, 199],
    5: [200, 249],
    6: [250, 299],
    7: [300, 349],
}

let LevelBonusWindow = cce.Window({

    statics: {
        windowPath: "Quest/LevelBonusWindow",
    },

    properties: {
        svt: require("ScrollViewTool"),
        btnBuy: cc.Node,
        labelBuy: cc.Label,
        labelLevel: cc.Label,
        spTitles: [cc.Node],
    },

    onShow (showParams) {
        this.showLevel = LevelBonusWindow.getShowLevel()

        this.shopMeta = Meta.MetaManager.GetMeta(Meta.MetaType.Shop, 1300 + this.showLevel)

        this.labelBuy.string = this.shopMeta.PriceString()
        this.btnBuy.active = Game.SUserStatus.LevelBonusOpens() < this.showLevel
        this.labelLevel.string = `${GameKit.i18n.t("village_news_tab1")} ${LevelBonusWindow.getShowLevelString()}`

        this.spTitles.forEach((x, i) => {
            x.active = this.showLevel == i + 1
        })

        let metas = Meta.MetaManager.GetMetas(Meta.MetaType.LevelBonus)
        let ids = []
        for (let id in metas) {
            let meta = metas[id]
            if (meta.Level() == this.showLevel) {
                ids.push(id)
            }
        }
        this.svt.setItem(ids, (index, _id , itemHandle) => {
            let labelDes = GameKit.ControllerTable.GetComponent(itemHandle, "labelDes", cc.Label)
            let content = GameKit.ControllerTable.GetComponent(itemHandle, "content", "ContentModel")
            let btn = GameKit.ControllerTable.GetComponent(itemHandle, "btn", cc.Button)
            let labelLevel = GameKit.ControllerTable.GetComponent(itemHandle, "labelLevel", cc.RichText)
            let spCollected = GameKit.ControllerTable.GetNode(itemHandle, "spCollected")
            
            let id = parseInt(_id)
            let meta = Meta.MetaManager.GetMeta(Meta.MetaType.LevelBonus, id)
            let needMapId = meta.MapId()
            labelDes.string = String.format(GameKit.i18n.t("LevelBonusItemDes"), needMapId)
            content.show(meta.Reward())
            btn.interactable = Game.SUserStatus.LevelBonusOpens() >= meta.Level() && (Game.SUserVillage.MapId() >= needMapId) && !Game.SUserStatus.LevelBonusGet().contains(id)
            btn.node.targetOff(this)
            btn.node.on("click", () => {
                let req = SR.SRStatus.getLevelBonusReward(id)
                req.SetCallBack(() => {
                    btn.node.active = false
                    labelLevel.string = ""
                    spCollected.active = true

                    if (LevelBonusWindow.getShowLevel() != this.showLevel) {
                        this.onShow()
                    }
                })
                req.Send()
            }, this)
            btn.node.active = !Game.SUserStatus.LevelBonusGet().contains(id)
            labelLevel.string = `(<color=f74430>${Game.SUserVillage.MapId()}</color>/${needMapId} )`
            if (Game.SUserVillage.MapId() >= needMapId) labelLevel.string = `(<color=f74430>${Game.SUserVillage.MapId()}</color>/${needMapId} )`
            if (Game.SUserStatus.LevelBonusGet().contains(id)) labelLevel.string = ""
            spCollected.active = Game.SUserStatus.LevelBonusGet().contains(id)
        })
    },

    onClose() {
        
    },
    

    callClose() {
        this.closeAnim()
    },

    callBuy() {
        let id = this.shopMeta.Name()
        AppKit.PaymentWrap.Pay(id, function(ok, res) {
            if (ok) {
                GameKit.SoundManager.playSound("item_purchased")

                this.btnBuy.active = false
                this.svt.flushData()

                AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"levelBonus", name: id, phase: 1})
            } else {
                AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"levelBonus", name: id, phase: -1})
            }
        }.bind(this))

        AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"levelBonus", name: id, phase: 0})
    },

});


LevelBonusWindow.getShowLevel = () => {
    let showLevel = 1
    while(1) {
        if (Game.SUserStatus.LevelBonusOpens() < showLevel) break
        let fullGet = true
        for (let i = levelIds[showLevel][0]; i <= levelIds[showLevel][1]; i++) {
            if (!Game.SUserStatus.LevelBonusGet().includes(i)) {
                fullGet = false
                break
            }
        }
        if (fullGet) {
            showLevel ++
        } else {
            break
        }
    }
    return showLevel
}
LevelBonusWindow.getShowLevelString = () => {
    return `${Meta.MetaManager.GetMeta(Meta.MetaType.LevelBonus, levelIds[LevelBonusWindow.getShowLevel()][0]).MapId()}-${Meta.MetaManager.GetMeta(Meta.MetaType.LevelBonus, levelIds[LevelBonusWindow.getShowLevel()][1]).MapId()}`
}