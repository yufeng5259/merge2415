
cce.Window({

    statics: {
        windowPath: "Item/ContentDesWindow",
    },

    properties: {
        labelName: cc.Label,
        lebelDes: cc.Label,
        labelNum: cc.Label,
        icon: cc.Sprite,
    },

    onShow(showParams) {
        this.content = showParams.content

        this.labelName.string = this.content.Name()
        this.lebelDes.string = this.content.Desc()
        this.labelNum.string = this.content.Count() > 0 ? GameKit.i18n.t("multiplyx") + BigNumber.format(this.content.Count()) : ""
        this.content.Icon(this.icon)
    },

    onClose() {
        cce.releaseSpriteFrame(this.icon)
    },

    onConfirm() {
        this.close()
    },

});