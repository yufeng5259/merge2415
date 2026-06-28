cce.Window({

    statics: {
        windowPath: "Quest/CashTaskWindow",
    },

    properties: {
        svt: require("ScrollViewTool"),

        labelCash: cc.Label,

        imgs: [cc.SpriteFrame],
        
        modelCantOpen: cc.Node,
        modelCantOpenLabel: cc.Label,

        labelTimer: cc.Label,
    },

    onShow (showParams) {
        this.images = {}
        this.imgs.forEach(img => {
            this.images[img.name] = img
        });

        this.labelCash.string = (Math.floor(Game.SUser.Cash() * 100) / 100).toFixed(2)

        let taskOver = [0]
        this.showItems = {}
        let metas = Meta.MetaManager.GetMetas(Meta.MetaType.CashTask)
        let lastShop = null
        for (let id in metas) {
            let meta = metas[id]
            if (Game.SUserVillage.MapId() >= meta.MapId()) taskOver.push(parseInt(id))
            if ((!taskOver.includes(parseInt(id)) || meta.Item().toString().includes("shop")) && taskOver.includes(meta.NeedId())) this.showItems[id] = meta
            if (Game.SUserVillage.MapId() >= meta.MapId() && meta.Item().toString().includes("shop")) {
                if (lastShop) {
                    delete this.showItems[lastShop]
                } 
                lastShop = id
            }
        }
        
        let ids = Object.keys(this.showItems)
        this.svt.setItem(ids, (index, id, itemHandle) => {
            let icon = GameKit.ControllerTable.GetComponent(itemHandle, "icon", cc.Sprite)
            let btn = GameKit.ControllerTable.GetNode(itemHandle, "btn")
            let labelDesc = GameKit.ControllerTable.GetComponent(itemHandle, "labelDesc", cc.Label)
            let badge = GameKit.ControllerTable.GetNode(itemHandle, "badge")
            let labelbadge = GameKit.ControllerTable.GetComponent(itemHandle, "labelbadge", cc.Label)
            let badgeShop = GameKit.ControllerTable.GetNode(itemHandle, "badgeShop")
            let labelbadgeShop = GameKit.ControllerTable.GetComponent(itemHandle, "labelbadgeShop", cc.Label)

            let meta = this.showItems[id]
            icon.spriteFrame = this.images[meta.Img()]
            btn.targetOff(this)
            btn.active = false
            if (meta.Item().toString().includes("shop")) {
                btn.active = true
                btn.on("click", () => {
                    this.callOpenShop(meta.MapId())
                }, this)
            }
            labelDesc.string = GameKit.i18n.sel(meta.Description())
            badge.active = !meta.Item().toString().includes("shop")
            labelbadge.string = String.format(GameKit.i18n.t("CashTaskBadge1"), meta.MapId())
            badgeShop.active = meta.Item().toString().includes("shop") && meta.MapId() > Game.SUserVillage.MapId()
            labelbadgeShop.string = String.format(GameKit.i18n.t("CashTaskBadgeShop"), meta.MapId())
        })

        this.leftTime = 0
        this.update(0)
    },

    onClose() {
        
    },

    update (dt) {
        if (this.leftTime != null) {

            let currentTime = GameKit.TimeUtil.getCurrentTime()
            
            this.leftTime = 1604376000 - currentTime

            this.labelTimer.string = GameKit.i18n.t("ActivityTimeleft") + " " + GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, false)

            if (this.leftTime <= 0) {
                this.leftTime = null
                let sw = UIRoot.instance.GetWindow("CashShopWindow")
                if (sw != null) sw.close()
                this.close()
            }
        }
    },

    callClose() {
        this.closeAnim()
    },

    callOpenShop(mapId) {
        if (Game.SUserVillage.MapId() < mapId) {
            this.modelCantOpen.active = true
            this.modelCantOpen.stopAllActions()
            this.modelCantOpen.scale = 0.001
            this.modelCantOpen.runAction(cc.scaleTo(0.2, 1))
            this.modelCantOpenLabel.string = String.format(GameKit.i18n.t("CashTaskShopTip"), mapId.toString())
            return
        }
        UIRoot.instance.openChildWindow("CashShopWindow")
    },

    callCloseModel() {
        this.modelCantOpen.active = false
    },
});
