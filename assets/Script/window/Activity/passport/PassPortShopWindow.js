
var PassPortShopWindow = cce.Window({

    statics: {
        windowPath: "Activity/passport/PassPortShopWindow",
    },

    properties: {
        items:[cc.Node],
        // svt_reward: require('ScrollViewTool'),
    },

    onShow(showParams) {
        let metas=Meta.PassPortShopMeta.GetMetasByType(Meta.PassPortShopMeta.Type.Level)
        this.buy_item_list=[]
        for (let i = 0; i < this.items.length; i += 1) {
            let n = this.items[i]
            let m = metas[i]
            n.active = true
            let data = {
                node: n,
                btn_buy: GameKit.ControllerTable.GetNode(n, "Button - Pay").getComponent(cc.Button),
                label_buy_cost: GameKit.ControllerTable.GetNode(n, "label_buy_cost").getComponent(cc.Label),
                m:m,
            }
            let shopID=m.ShopID()
            let smeta=Meta.MetaManager.GetMeta(Meta.MetaType.Shop,shopID)
            data.label_buy_cost.string=smeta.PriceString()

            this.buy_item_list.push(data)
            data.btn_buy.clickEvents[0].customEventData = `${i}` // 保存按钮对应的buy-item-index
        }

        

        // let str="<color=#3AF80A>{0}</color> <color=#fff000>more level for free</color>"

        // this.UpdateRewardList()
    },
    // UpdateRewardList(){
    //     let metas=Meta.PassPortShopMeta.GetMetasByType(Meta.PassPortShopMeta.Type.Level)
    //     const keys=Object.keys(metas)
    //     let id_list = []
    //     for (let i = 1; i <= keys.length; i++) {
    //         id_list.push(i)
    //     }


    //     this.svt_reward.setItem(id_list, (index, id, node) => {
    //         let meta=metas[index]
    //         let btn_buy=GameKit.ControllerTable.GetNode(node, "Button - Pay").getComponent(cc.Button)
    //         let label_buy_cost=GameKit.ControllerTable.GetNode(node, "label_buy_cost").getComponent(cc.Label)
    //         let ishot=GameKit.ControllerTable.GetNode(node, "4hot")
    //         let des=GameKit.ControllerTable.GetNode(node, "des").getComponent(cc.Label)
    //         let pd=GameKit.ControllerTable.GetNode(node, "4pd")
    //         let info=GameKit.ControllerTable.GetNode(node, "Label - DesMore").getComponent(cc.RichText)

    //         let shopID=meta.ShopID()
    //         let smeta=Meta.MetaManager.GetMeta(Meta.MetaType.Shop,shopID)
    //         label_buy_cost.string=smeta.PriceString()
    //         // ishot.active=smeta.IsHot()
    //         // des

    //         // btn_buy.targetOff(this)
    //         // btn_buy.on("click", () => {
    //         //     if (GamePlay.instance.isBusy()) return
    //         //     // if (this.currentLevel < level) return
    //         //     // if (this.activityData.received_normal.contains(level)) return
    //         //     // let req = SR.SRActivityCollectFlag.CollectReward(level)
    //         //     // req.SetCallBack(function(res) {
    //         //     //     this.activityData.received_normal.push(level)
    //         //     //     receive.active = true
    //         //     //     receive.scale = 0.001
    //         //     //     cc.tween(receive).to(0.2, {scale:1}).start()
    //         //     //     light.active = false
    //         //     //     this.UpdateCollectButton()
    //         //     // }.bind(this))
    //         //     // req.Send()

    //         //     let sr = SR.SRActivityPassport.buyLevelPassport(smeta.AddLevel())
    //         //     sr.SetCallBack((res) => {
    //         //         UIRoot.instance.GetWindow("PassPortMainWindow").callPurchaseOver()
    //         //         GameKit.SoundManager.playSound("item_purchased")
    //         //         this.call_close()
    //         //     })
    //         //     sr.Send()
    //         // }, this)

    //     })
    // },
    callBuy(e, index){
        if (GamePlay.instance.isBusy()) return
        let data=this.buy_item_list[index]
        let shopmeta = Meta.MetaManager.GetMeta(Meta.MetaType.Shop, data.m.ShopID())
        AppKit.PaymentWrap.Pay(shopmeta.Name(), function(ok, res) {
            if (ok) {
                GameKit.SoundManager.playSound("item_purchased")
                let sr = SR.SRActivityPassport.buyLevelPassport(data.m.AddLevel())
                sr.SetCallBack((res) => {
                    // console.log(res);
                    UIRoot.instance.GetWindow("PassPortMainWindow").callPurchaseOver()
                    GameKit.SoundManager.playSound("item_purchased")
                    this.call_close()
                })
                sr.Send()

                AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"Passport", name: shopmeta.Name(), phase: 1})
            } else {
                AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"Passport", name: shopmeta.Name(), phase: -1})
            }
        }.bind(this))

        AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"Passport", name: shopmeta.Name(), phase: 0})
    },
    call_close() {
        this.closeAnim()
    },
});