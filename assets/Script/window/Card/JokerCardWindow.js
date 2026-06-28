const cardsNormalY = -162
const cardsSetsY = -133

cce.Window({

    statics: {
        windowPath: "Card/JokerCardWindow",
    },

    properties: {
        labelTimer: cc.Label,
        labelTimer2: cc.Label,

        btnChange: cc.Button,
        svt: require("ScrollViewTool"),

        spChooseOnly_off: cc.Node,
        spChooseOnly: cc.Node,

        panelClose: cc.Node,

        panelChose: cc.Node,
        choseCard: require("CardModel"),
        choseCardNew: cc.Node,
        choseCardLabel: cc.Label,
    },

    onShow (showParams) {
        this.chooseId = null
        this.chooseIndex = null
        this.chooseItemHandle = null

        this.showOnly = false
        this.spChooseOnly.active = this.showOnly
        this.spChooseOnly_off.active = !this.showOnly
        

        this.updateChangeButton()
        this.updateView()

        this.leftTime = 1
        this.panelClose.active = false
        this.panelChose.active = false
    },

    onClose() {
        
    },

    update (dt) {
        if (this.leftTime != null) {

            let currentTime = GameKit.TimeUtil.getCurrentTime()
            
            this.leftTime = Game.SUserCard.JokerTime() - currentTime

            this.labelTimer.string = GameKit.i18n.t("JokerCardTimeleft") + " " + GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, false)
            this.labelTimer2.string = GameKit.i18n.t("JokerCardTimeleft") + " " + GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, false)

            if (this.leftTime <= 0) {
                this.leftTime = null
                this.closeAnim()
            }
        }
    },

    /////////////////////////////////////
    // entity
    updateView() {
        this.CardThemeMeta=Game.ActivityManager.GetActiveGameActivityByType(Meta.ActivityMeta.SubTypes.CardTheme)

        this.Card_issue = this.CardThemeMeta.Card_issue()
        let cardMetas = Meta.CardSetsMeta.getCardMetasByIssue(this.Card_issue)
        let ids = Object.keys(cardMetas)
        let data = []
        let c = 0
        // let cardMetas2 = Meta.MetaManager.GetMetas(Meta.MetaType.SubjectCard)
        // let ids2=Object.keys(cardMetas2)
        // ids=ids.concat(ids2)
        ids.forEach(cid => {
            if (this.showOnly && Game.SUserCard.HaveCard(cid)) return
            let cardMeta = cardMetas[cid]
            if (cardMeta.MinVillage() > Game.SUserVillage.MapId() || cardMeta.SetMeta().MinVillage() > Game.SUserVillage.MapId()) return
            if (data.length > 0 && cardMeta.SetId() != data[data.length - 1].setId) c = 0
            if (c == 0) data.push({})
            data[data.length - 1].setId = cardMeta.SetId()
            if (data[data.length - 1].cards == null) data[data.length - 1].cards = []
            data[data.length - 1].cards.push(cardMeta)
            c++
            if (c == 3) c = 0
        })
        
        let svtids = []
        for (let i = 0; i < data.length; i++) {
            svtids.push(i)
        }

        this.svt.setItem(svtids, (index, id, node) => {
            // 获取子节点
            let bar = GameKit.ControllerTable.GetNode(node, "bar")
            let labelSetName = GameKit.ControllerTable.GetComponent(node, "labelSetName", cc.Label)
            let reward1 = GameKit.ControllerTable.GetComponent(node, "reward1", "ContentModel")
            let spPlus = GameKit.ControllerTable.GetNode(node, "spPlus")
            let reward2 = GameKit.ControllerTable.GetComponent(node, "reward2", "ContentModel")
            let card1 = GameKit.ControllerTable.GetNode(node, "card1")
            let card2 = GameKit.ControllerTable.GetNode(node, "card2")
            let card3 = GameKit.ControllerTable.GetNode(node, "card3")
            let cards = [card1, card2, card3]
            let setcomp1 = GameKit.ControllerTable.GetNode(node, "setcomp1")
            let setcomp2 = GameKit.ControllerTable.GetNode(node, "setcomp2")
            let setcomp3 = GameKit.ControllerTable.GetNode(node, "setcomp3")
            let setcomps = [setcomp1, setcomp2, setcomp3]
            let cardNew1 = GameKit.ControllerTable.GetNode(node, "cardNew1")
            let cardNew2 = GameKit.ControllerTable.GetNode(node, "cardNew2")
            let cardNew3 = GameKit.ControllerTable.GetNode(node, "cardNew3")
            let cardNews = [cardNew1, cardNew2, cardNew3]
            let cardChoose1 = GameKit.ControllerTable.GetNode(node, "cardChoose1")
            let cardChoose2 = GameKit.ControllerTable.GetNode(node, "cardChoose2")
            let cardChoose3 = GameKit.ControllerTable.GetNode(node, "cardChoose3")
            let cardChooses = [cardChoose1, cardChoose2, cardChoose3]

            let da = data[index]
            let shc = Game.SUserCard.SetHaveCards(da.setId)
            if (index > 0 && data[index - 1].setId == da.setId) {
                bar.active = false
                card1.y = cardsSetsY
                card2.y = cardsSetsY
                card3.y = cardsSetsY
            } else {
                bar.active = true
                card1.y = cardsNormalY
                card2.y = cardsNormalY
                card3.y = cardsNormalY

                let setMeta = Meta.MetaManager.GetMeta(Meta.MetaType.CardSets, da.setId)
                //bar.getComponent(cc.Sprite).spriteFrame = null
                cce.loadRes(`Card/common/jc_bar_${setMeta.Color()}`, cc.SpriteFrame, (err, res) => {
                    if (!err && bar) {
                        bar.getComponent(cc.Sprite).spriteFrame = res
                    }
                })
                labelSetName.string = `${setMeta.Name()} ${shc.length}/9`
                let rewards = setMeta.Reward()
                reward1.show(rewards[0])
                spPlus.active = rewards.length > 1
                reward2.node.active = rewards.length > 1
                if (rewards[1]) reward2.show(rewards[1])
            }

            let includeChoose = false
            for (let i = 0; i < 3; i++) {
                cards[i].active = false
                if (da.cards[i]) {
                    let cardMeta = da.cards[i]
                    cards[i].active = true
                    cards[i].getComponent("CardModel").show(cardMeta.Id(), "no-check")
                    cards[i].getComponent("CardModel").show_more_count("check")
                    setcomps[i].active = shc.length == 8 && !shc.includes(cardMeta.Id())
                    cardNews[i].active = Game.SUserCard.CardNum(cardMeta.Id()) <= 0
                    cardChooses[i].active = this.chooseId == cardMeta.Id()

                    cards[i].targetOff(this)
                    cards[i].on("click", function() {
                        this.updateChooseCard(cardMeta.Id(), i+1, node)
                        cardChooses[i].active = this.chooseId == cardMeta.Id()
                    }.bind(this), this)

                    if (cardMeta.Id() == this.chooseId) {
                        includeChoose = true
                        this.chooseItemHandle = node
                    }
                }
            }
            if (this.chooseItemHandle == node && !includeChoose) this.chooseItemHandle = null

        })
    },

    //兑换按钮
    updateChangeButton() {
        this.btnChange.interactable = this.chooseId != null
    },

    //选中卡片
    updateChooseCard(id, index, itemHandle) {
        if (this.chooseId == id) {
            if (this.chooseItemHandle != null) {
                let cardChoose = GameKit.ControllerTable.GetNode(this.chooseItemHandle, "cardChoose" + this.chooseIndex)
                cardChoose.active = false
            }
            this.chooseId = null
            this.chooseIndex = null
            this.chooseItemHandle = null
        } else {
            if (this.chooseItemHandle != null) {
                let cardChoose = GameKit.ControllerTable.GetNode(this.chooseItemHandle, "cardChoose" + this.chooseIndex)
                cardChoose.active = false
            }
            this.chooseId = id
            this.chooseIndex = index
            this.chooseItemHandle = itemHandle
        }
        this.updateChangeButton()
    },

    /////////////////////////////////////
    // call
    callClose() {
        this.closeAnim()
    },
    //提示过期
    callWantClose() {
        this.panelClose.active = true
        require("EnterCloseAnim").playEnter(this.panelClose)
    },
    callWantContinue() {
        this.panelClose.active = false
    },

    //兑换
    callChange() {
        this.panelChose.active = true
        require("EnterCloseAnim").playEnter(this.panelChose)
        this.choseCard.show(this.chooseId, "no-check")
        this.choseCard.show_more_count("check")
        this.choseCardNew.active = !Game.SUserCard.HaveCard(this.chooseId)
        let cardMeta = Meta.MetaManager.GetMeta(Meta.MetaType.Card, this.chooseId)
        if(!cardMeta){
            
        }
        this.choseCardLabel.string = String.format(GameKit.i18n.t("JokerCardChoseDes"), cardMeta.Name())
    },
    callChangeConfirm() {
        let req = SR.SRCard.changeJoker(this.chooseId)
        req.SetCallBack(() => {
            this.closeAnim()
            UIRoot.instance.openChildWindow("CardCollectWindow", {id: this.chooseId})
        })
        req.Send()
    },
    callChangeCancel() {
        this.panelChose.active = false
    },

    //修改是否只显示没有的卡
    callOnly() {
        this.showOnly = !this.showOnly
        this.spChooseOnly.active = this.showOnly
        this.spChooseOnly_off.active = !this.showOnly

        this.chooseItemHandle = null
        this.updateView()
        this.svt.ScrollToIndexByTime(0, 0.3)
    },

});
