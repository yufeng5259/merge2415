
const poses = {
    [1]: [0],
    [2]: [-120, 120],
    [3]: [-160, 0, 160],
}

cce.Window({

    statics: {
        windowPath: "Common/GetRewardWindow",
    },

    properties: {
        item: cc.Node,
        labelDes: cc.RichText,
    },

    onShow(showParams) {
        let contents = showParams.contents
        contents = Game.Content.Merge(contents)
        this.oldCoin = showParams.oldCoin
        this.noChest = showParams.noChest
        
        this.item.active = false

        let rewardStr = ""
        let count = Math.min(3, contents.length)
        
        /*let addAps = 0
        let addCoins = 0
        contents.forEach(reward => {
            if (reward.Type() == Game.Content.Types.Ap) {
                addAps += reward.Count()
            } else if (reward.Type() == Game.Content.Types.Coin) {
                addCoins += reward.Count()
            }
        })
        if (addCoins > 0 && GameMainWindow.instance) {
            this.oldCoin = Game.SUser.Coin() - addCoins
            GameMainWindow.instance.userinfo.changeCoin(this.oldCoin, this.oldCoin, 0)
        }
        if (addAps > 0 && GamePlay.instance.slotNode) {
            this.oldAp = Game.SUser.Ap() - addAps
            GamePlay.instance.slotNode.getComponent("UserInfoModel").stopApAt(this.oldAp)
        }*/
        this.chestCard=[]
        this.randomPackChest=[]

        this._icons = []
        for (let i = 0; i < count; i++) {
            let content = Game.Content.FromContent(contents[i])
            let newItem = cc.instantiate(this.item)
            newItem.parent = this.item.parent
            newItem.x = poses[count][i]
            newItem.active = true

            let newIcon = GameKit.ControllerTable.GetComponent(newItem, "icon", cc.Sprite)
            let newCount = GameKit.ControllerTable.GetComponent(newItem, "count", cc.Label)
            content.Icon(newIcon, () => {
                require("fixedSizeRatio").fitByHeight(newIcon, 125)
            })
            this._icons.push(newIcon)
            newCount.string = GameKit.StringUtil.formatNumber(content.Count())
            if(content.Type() == Game.Content.Types.CardChest){
                this.chestCard.push(content.Id())

            }else if(content.Type() == Game.Content.Types.RandomPack){
                this.randomPackChest.push(content.Id())
            }

            let nameadd = ""
            if (i != 0) {
                if (i == count - 1) nameadd = " " + GameKit.i18n.t("and") + " "
                else nameadd = ", "
            }
            rewardStr += nameadd + content.ColorCode() + content.Name() + "</color>"
        }

        this.labelDes.string = String.format(GameKit.i18n.t("GetRewardWindowDes"), rewardStr)

        GameKit.BackKeyManager.registerBackEvent()

        GameKit.SoundManager.playSound("slot_item_win")
    },

    onClose() {
        GameKit.BackKeyManager.unregisterBackEvent()
        
        this._icons.forEach(x=>{cce.releaseSpriteFrame(x)})
        
        if (this.oldCoin != null) {
            if (GameMainWindow.instance) GameMainWindow.instance.userinfo.changeCoin(this.oldCoin, Game.SUser.Coin(), 0.8)
        }
    },

    update() {
        
    },

    close_window() {
        if (Game.MergeTutorialManager && Game.MergeTutorialManager.EmitNodeClick) {
            Game.MergeTutorialManager.EmitNodeClick('level_reward_button')
        }
        if(this.chestCard.length>0){
            if (!this.noChest && require("CardChestOpenWindow").tryShow(null,this.chestCard&&this.chestCard.length>0?this.chestCard.shift():null)) {
                return
            }
        }else if(this.randomPackChest.length>0){
            if (!this.noChest && require("CardChestOpenWindow").tryShow()) {
                this.randomPackChest=[]
                return
            }
        }
        
        this.closeAnim()
        
        /*if (this.oldCoin != null && GameMainWindow.instance) {
            GameMainWindow.instance.playAddCoinAnim()
            GameMainWindow.instance.scheduleOnce(() => {
                GameMainWindow.instance.userinfo.changeCoin(this.oldCoin, Game.SUser.Coin(), 0.8)
            }, 1)
        }
        if (this.oldAp != null && GamePlay.instance.slotNode) {
            let slot = GamePlay.instance.slotNode
            slot.isSpining = true
            slot.getComponent("UserInfoModel").playApAnim(function(){
                slot.makeIdle()
            })
            slot.showSpinAddNumAnim(Game.SUser.Ap() - this.oldAp)
        }*/
    },

});
