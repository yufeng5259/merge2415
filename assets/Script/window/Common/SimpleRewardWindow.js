
const poses = {
    [1]: [0],
    [2]: [-120, 120],
    [3]: [-160, 0, 160],
}

cce.Window({

    statics: {
        windowPath: "Common/SimpleRewardWindow",
    },

    properties: {
        item: cc.Node,

        labelTime: cc.Label,
        btnOk: cc.Node,
    },

    onShow(showParams) {
        let contents = showParams.contents
        contents = Game.Content.Merge(contents)

        this.item.active = false

        let count = Math.min(3, contents.length)

        this._icons = []
        this.activityItems = []
        for (let i = 0; i < count; i++) {
            let content = Game.Content.FromContent(contents[i])
            let newItem = cc.instantiate(this.item)
            newItem.parent = this.item.parent
            newItem.x = poses[count][i]
            newItem.active = true

            let newIcon = GameKit.ControllerTable.GetComponent(newItem, "icon", cc.Sprite)
            let newCount = GameKit.ControllerTable.GetComponent(newItem, "count", cc.Label)
            content.Icon(newIcon, () => {
                if (!newIcon || !newIcon.node) return
                require("fixedSizeRatio").fitByHeight(newIcon, 125)
            })
            this._icons.push(newIcon)
            let countstr = GameKit.StringUtil.formatNumber(content.Count())
            newCount.string = GameKit.i18n.t("multiplyx") + countstr

            if (content.Type() == Game.Content.Types.Cash) {
                this.cashItem = newItem
                countstr = (Math.floor(content.Count() * 100) / 100).toFixed(2)
                newCount.string = GameKit.i18n.t("multiplyx") + countstr
            } else if (content.Type() == Game.Content.Types.ActivityItem ) {
                this.activityItems.push(newItem)
            }
        }

        this.time = showParams.time || 1
        this.labelTime.string = "(" + Math.ceil(this.time) + ")"

        require("PlayAudio").playOk()
    },

    onClose(){
        this._icons.forEach(x=>{cce.releaseSpriteFrame(x)})
    },

    update(dt) {
        if (this.time <= 0) return
        this.time -= dt

        this.labelTime.string = "(" + Math.ceil(this.time) + ")"
        if (this.time <= 0) {
            this.close_window()
        }
    },

    close_window() {
        //Cash
        if (this.cashItem && GameMainWindow.instance) {
            let newItem = cc.instantiate(this.cashItem)
            newItem.parent = GameMainWindow.instance.node
            newItem.setWorldPosition(this.cashItem.getWorldPosition())
            GameKit.ControllerTable.GetComponent(newItem, "count", cc.Label).string = ""
            let dpos = newItem.position.add(GameMainWindow.instance.btnCash.getWorldPosition().sub(newItem.getWorldPosition()))
            newItem.runAction(cc.sequence(cc.delayTime(0.3), cc.spawn(cc.scaleTo(0.7, 0.1).easing(cce.CCEaseTypes.GetEasing(cce.CCEaseTypes.Types.easeSineIn)), cc.jumpTo(0.7, dpos.x, dpos.y, 120, 1)), cc.callFunc(() => {
                newItem.destroy()
                GameMainWindow.instance.btnCash.runAction(cc.sequence(cc.rotateBy(0.08, -10), cc.rotateBy(0.08, 10), cc.rotateBy(0.08, -10), cc.rotateBy(0.08, 10)))
            })))
        }
        //ActivityItem
        if (this.activityItems.length > 0 && GameMainWindow.instance) {
            this.activityItems.forEach(activityItem => {
                let newItem = cc.instantiate(activityItem)
                newItem.parent = GameMainWindow.instance.node
                newItem.setWorldPosition(activityItem.getWorldPosition())
                GameKit.ControllerTable.GetComponent(newItem, "count", cc.Label).string = ""
                let dpos = newItem.position.add(GameMainWindow.instance.btnActivityCenter.getWorldPosition().sub(newItem.getWorldPosition()))
                newItem.runAction(cc.sequence(cc.delayTime(0.3), cc.spawn(cc.scaleTo(0.7, 0.1).easing(cce.CCEaseTypes.GetEasing(cce.CCEaseTypes.Types.easeSineIn)), cc.jumpTo(0.7, dpos.x, dpos.y, 120, 1)), cc.callFunc(() => {
                    newItem.destroy()
                })))
            })
        }
        this.closeAnim()
    },

});
