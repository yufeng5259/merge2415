cce.Window({

    statics: {
        windowPath: "Card/CardTradeWindow",
    },

    properties: {
        //卡牌
        carditem: cc.Node,
        //父级
        itemParent:cc.Node,
        //选取进度条
        ProgressBar : cc.Sprite,
        //进度条Label
        ProgressBarLabel:  cc.Label,
        //宝箱图标
        ChestICon : cc.Sprite,
        //选中框
        SelectIcon : cc.Node,

        TradeButton:cc.Button,

        Scroll : require("ScrollViewTool")
    },

    onShow (showParams) {
        this.showAuto = false
        this.ID = showParams.id
        this.ChestICon.spriteFrame = showParams.icon
        require("fixedSizeRatio").fitByHeight(this.ChestICon)     
        this.changeNum =  showParams.changeNum
        this.CardNum = 0        
        this.CardItem = {}
        //所有卡牌
        this.autoSelectList = new Array()
        //所有卡牌单个
        this.aloneCardList = new Array()
        //当前选择列表
        this.ManuallyCardList = new Array()
        this.onCardPage()
        this.onAutoSelect()
        this.onShowCard()

        this.ProgressBarLabel.string = `${this.CardNum}/${this.changeNum}`
        this.ProgressBar.fillRange = this.CardNum/this.changeNum
    },

    get_card_AllSurplus() {
        // 获取所有的card-meta-id
        let all_card_meta_id_list = Object.keys(Meta.MetaManager.GetMetas(Meta.MetaType.Card)).map((v) => {return parseInt(v)})
        //获取所有数量大于1的卡牌
        let StarNum = 0
        let able_card_meta_id_list = all_card_meta_id_list.filter(v => {
            let card_meta = Meta.MetaManager.GetMeta(Meta.MetaType.Card, v)
            if (Game.SUserCard.CardNum(card_meta.Id()) <= 1) return false 
            return true
        })
        able_card_meta_id_list.sort(function(a,b){
            let card_meta_a = Meta.MetaManager.GetMeta(Meta.MetaType.Card, a)
            let card_meta_b = Meta.MetaManager.GetMeta(Meta.MetaType.Card, b)
            return card_meta_a.Rare()-card_meta_b.Rare()})
        return able_card_meta_id_list
    },

    onCardPage() {
        //所有可选卡牌展示
        this.surplusCardList = this.get_card_AllSurplus()
        let j =0
        this.surplusCardList.forEach(x => {
            this.CardItem[x] = 0
            //生成每张卡的记录
            let card_meta = Meta.MetaManager.GetMeta(Meta.MetaType.Card, x)
            for (let i = 0; i < Game.SUserCard.CardNum(card_meta.Id())-1; i++) {
                this.aloneCardList[j] = x
                j++
            }
        })
        //单个卡牌的排序
        this.aloneCardList.sort(function(a,b){
            let card_meta_a = Meta.MetaManager.GetMeta(Meta.MetaType.Card, a)
            let card_meta_b = Meta.MetaManager.GetMeta(Meta.MetaType.Card, b)
        return card_meta_a.Rare()-card_meta_b.Rare()})
    },
    //排除已经选择过的卡牌
    deleteRepetition(){
        let deleteRepetitionList = this.aloneCardList.slice()
        this.ManuallyCardList.forEach(x=>{
            if (deleteRepetitionList.includes(x)) {
                let pos = deleteRepetitionList.indexOf(x)
                deleteRepetitionList.splice(pos,1)
            }
        })
        deleteRepetitionList.sort(function(a,b){
            let card_meta_a = Meta.MetaManager.GetMeta(Meta.MetaType.Card, a)
            let card_meta_b = Meta.MetaManager.GetMeta(Meta.MetaType.Card, b)
        return card_meta_a.Rare()-card_meta_b.Rare()})
        return deleteRepetitionList
    },

    //自动选择
    onAutoSelect(){
        //自动选择，记录选择卡牌，取消时按记录取消
        this.showAuto = !this.showAuto
        this.SelectIcon.node.active = this.showAuto
        let add = 0
        if(this.showAuto)  this.autoSelect()    
        this.autoSelectList.forEach(x=>{
            //通知卡牌自身进行变化
            let card_meta = Meta.MetaManager.GetMeta(Meta.MetaType.Card, x)
            
            if(this.showAuto) 
                add = 1                
            else
                add = -1  
            this.onManualSelect(add,x)
        })
        if (!this.showAuto){
            this.autoSelectList=[]
        }
        this.Scroll.flushData()        
    },

    //计算自动选择的卡牌
    autoSelect(){        
        //选出兑换数量的卡牌
        let surplusCard = this.deleteRepetition()
        let needStar = this.changeNum - this.CardNum
        let num = 0
        let i = 0        
        while ((num < needStar) && (i < surplusCard.length)) {            
            let id = surplusCard[i]
            let cardmeta = Meta.MetaManager.GetMeta(Meta.MetaType.Card, id)
            let cardRare = num + cardmeta.Rare()
            num = cardRare
            this.autoSelectList.push(id)
            i++   
            if (cardRare >= needStar) {
                return
            }
        }        
    },
    //手动选择时取消复选框，清空自动选择列表
    onManuallyClick(){        
        this.showAuto = false
        this.SelectIcon.node.active = this.showAuto                
        this.autoSelectList = []
    },

    //所有可选卡牌展示
    onShowCard() {        
        this.id_list = []        
        this.Scroll.clear()
        let index = 0;
        this.newArray = [];
        
        while(index < this.surplusCardList.length) {
            this.newArray.push(this.surplusCardList.slice(index, index+=3));
        }
        for (i = 0; i <this.newArray.length; i++) {
            this.id_list.push(i)
        }
        this.Scroll.setItem(this.id_list, this.initItem.bind(this))
    },

    initItem(index, id, node){
        let meta = this.newArray[id]
        for (let i = 0; i < 3; i++) {            
            let spinItem = GameKit.ControllerTable.GetNode(node, "item"+(i+1).toString())
            if(!meta[i]){
                spinItem.active= false
                return
            }
            spinItem.active = true
            let meta_item = meta[i]
            spinItem.getComponent("CardChangeStarItem").show(meta_item, this.CardItem[meta_item])
        }
    },

    onManualSelect(num,id){
        //选择(item实现，这只更新进度条显示)
        this.CardNum += num*Meta.MetaManager.GetMeta(Meta.MetaType.Card, id).Rare()
        this.ProgressBarLabel.string = `${this.CardNum}/${this.changeNum}`
        this.ProgressBar.fillRange = this.CardNum/this.changeNum
        let pos = this.ManuallyCardList.indexOf(id)
        if (num >0) {
            this.ManuallyCardList.push(id)
        }
        else{
            this.ManuallyCardList.splice(pos,1)
        }
        this.CardItem[id] += num
        this.TradeButton.interactable = !(this.CardNum < this.changeNum)
    },

    
    onBuy() {
        //兑换按钮
        let self = this
        let req = SR.SRCard.changeStar(this.ID,this.ManuallyCardList)
        req.SetCallBack(function(res){
            //只兑换奖励跳转至主场景
            require("CardChestOpenWindow").tryShow()      
            self.callClose()
        })        
        req.Send()
    },

    onClose() {
        
    },

    callClose() {
        this.closeAnim()
    },

});
