let ScrollViewItem = require('ScrollViewItem')
cce.Window({

    statics: {
        windowPath: "Card/CardChangeWindow",
    },

    properties: {
        //总星星数量
        starsNumLabel :cc.Label,

        starChestItem:cc.Node,
        starChestPageNode:cc.Node,
        chestIconNode:  [cc.SpriteFrame],
    },

    onShow (showParams) {
        this.params = showParams["res"]
        this.onShowStarsNum()
        this.onstarCardButton()
    },

    get_card_Allstar() {
        // 获取所有的card-meta-id
        let all_card_meta_id_list = Object.keys(Meta.MetaManager.GetMetas(Meta.MetaType.Card)).map((v) => {return parseInt(v)})
        //获取所有数量大于1的卡牌
        let StarNum = 0
        let able_card_meta_id_list = all_card_meta_id_list.filter(v => {
            let card_meta = Meta.MetaManager.GetMeta(Meta.MetaType.Card, v)
            if (Game.SUserCard.CardNum(card_meta.Id()) <= 1) { return false }
            StarNum += ((Game.SUserCard.CardNum(card_meta.Id()) - 1)*(card_meta.Rare()))
            return true
        })
        return StarNum
    },

    onShowStarsNum()
    {//展示可兑换总星星数量
        this.starsNumLabel.string = this.get_card_Allstar() + `card star`
    },

    onstarCardButton()
    {//星星宝箱
        let starSVData = new Array()
        for (let i = 0; i < 3; i++) {
            starSVData.push(i+1)
        }
        this.setItem(starSVData, this.initStarChest.bind(this),this.starChestItem,this.starChestPageNode)
    },

    initStarChest(id,node){
        let starItem = node.getComponent("CardChestItem")
        let icon = this.chestIconNode[id-1]
        starItem.onShow(id, icon,this.params)
    },

    setItem(data,initFunc,items,parent){
        this.item = items ? items.node : prefab
        if (this.item) this.item.node.active = false
        
        let index = 0
        data.forEach(function (id) {
            let itemHandle = cc.instantiate(this.item)
            itemHandle.active = true
            itemHandle.parent = parent

            let scItem = itemHandle.getComponent(ScrollViewItem)
            scItem.index = index
            scItem.id = id
            scItem.registerInit(initFunc)
            if (initFunc) initFunc(scItem.id, scItem.node)
            index++
        }.bind(this))
    },


    onClose() {
        
    },

    //update (dt) {},

    callClose() {
        this.closeAnim()
    },

});
