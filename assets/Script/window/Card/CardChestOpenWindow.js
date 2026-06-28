// fengyong-2019-6-5
// @ts-check
//let isActive=Game.SUserItems.ToolIsActive(Game.UserItems.ToolType.CardsBoom) 判定是否开启50%卡牌奖励

import CardModel from "./CardModel";

const { ccclass, property } = cc._decorator
const UIWindow = require("UIWindow")
const C = {
    ITEM_CARD_SCALE_BIG: 0.8,       // 一行2张卡牌时对应的item-card-scale 0.8
    ITEM_CARD_SCALE_MEDIUM: 0.6,    // 4张卡牌时对应的item-card-scale 0.6
    ITEM_CARD_SCALE_MEDIUM2: 0.5,   // 一行3张卡牌时对应的item-card-scale 0.5
    ITEM_CARD_SCALE_SMALL: 0.42,    // 一行4张卡牌时对应的item-card-scale 0.42
    SHOW_CARD_INTERVAL: 0,        // 显示单张卡片的时间间隔 0.3

    SOUND_FALL: "chest_fall",
    SOUND_OPEN: "chest_open",
    SOUND_CARD: "chest_card",
    SOUND_CARD_NEW: "chest_card_new",
    SOUND_CARD_GOLDEN: "chest_card_golden",

    itemsPos: {
        1: [{x:0, y:0}],
        2: [{x:-100, y:0}, {x:100, y:0}],
        3: [{x:-160, y:0}, {x:0, y:0}, {x:160, y:0}],
        4: [{x:-100, y:80}, {x:100, y:80}, {x:-100, y:-80}, {x:100, y:-80}],
    }
}

var IsChestShow=false
var IsAutoChestQueued=false

/**
 * 卡牌宝箱打开页面
 * - [注意] 暂时支持的(界面合理的)打开个数:1,2,4,6,8
 */
@ccclass
export default class CardChestOpenWindow extends UIWindow {

    static windowPath = "Card/CardChestOpenWindow";

    static enqueueShow = function(closeCallback=null,chestId=null) {
        if (IsAutoChestQueued) return true
        if (!this.hasPendingChest()) return false

        IsAutoChestQueued = true
        GameKit.AutoWindowQueue.enqueue("CardChestOpenWindow", {}, {
            stage: "runtime_reward",
            source: "card_chest",
            preshowCallback: function() {
                IsAutoChestQueued = false
                let showParams = CardChestOpenWindow.takeAutoShowParams(closeCallback, chestId)
                if (!showParams) return false

                IsChestShow = true
                return showParams
            }
        })
        return true
    }

    static hasPendingChest = function() {
        let chestArr = GameKit.DataCache.GetData("UserCardChestArr")||[]
        let randomPackArr = GameKit.DataCache.GetData("UserRandomPackArr")||[]
        return chestArr.length > 0 || randomPackArr.length > 0
    }

    static takeAutoShowParams = function(closeCallback=null,chestId=null) {
        if(IsChestShow){
            console.log('正在显示箱子，待会再来')
            return null
        }

        let chestCard = null
        let randomPack = null
        let chestArr = GameKit.DataCache.GetData("UserCardChestArr")||[]
        let randomPackArr = GameKit.DataCache.GetData("UserRandomPackArr")||[]
        if(chestArr.length==0&&randomPackArr.length==0){
            console.log('没有箱子')
            return null
        }

        if(!chestId){
            if(randomPackArr.length>0){
                randomPack=randomPackArr[0]
                chestId=this.findChestIdInRandomPack(randomPack)
                chestCard=this.findChestByChestId(chestArr,chestId)
            }else{
                if(chestArr&&chestArr.length>0){
                    chestCard=chestArr[0]
                }
            }
        }else{
            if(chestArr&&chestArr.length>0){
                chestCard=this.findChestByChestId(chestArr,chestId)
            }
        }

        console.log("randomPack:",randomPack,'chestCard:',chestCard,'chestId',chestId)

        if (randomPack || chestCard) {
            if(chestCard){
                this.deleteChestById(GameKit.DataCache.GetData("UserCardChestArr")||[],chestCard.type)
            }
            if(randomPack){
                this.deleteRandomPackByChestId(GameKit.DataCache.GetData("UserRandomPackArr")||[],randomPack.id)
            }
            chestArr = GameKit.DataCache.GetData("UserCardChestArr")||[]
            randomPackArr = GameKit.DataCache.GetData("UserRandomPackArr")||[]
            console.log("剩余普通箱子:",chestArr.length,"剩余随机箱子:",randomPackArr.length)
            return {chest: chestCard, randomPack: randomPack,closeCallback:closeCallback}
        }
        return null
    }

    static tryShow = function(closeCallback=null,chestId=null) {
        // chestId  卡牌箱子的id
        // randomPack里包含chestCard的值  删除randomPack的值时要同时删除chestCard
        if(IsChestShow){
            console.log('正在显示箱子，待会再来'); 
            return false
        }
        let chest = null
        let chestCard = null
        let randomPack = null
        let chestArr = GameKit.DataCache.GetData("UserCardChestArr")||[]
        let randomPackArr = GameKit.DataCache.GetData("UserRandomPackArr")||[]
        if(chestArr.length==0&&randomPackArr.length==0){
            console.log('没有箱子');
            //没有箱子
            return false   //true就是结束了
        }
        if(!chestId){
            //未知箱子id则从数据里第一个取
            if(randomPackArr.length>0){
                randomPack=randomPackArr[0]
                chestId=this.findChestIdInRandomPack(randomPack)
                chestCard=this.findChestByChestId(chestArr,chestId)
            }else{
                if(chestArr&&chestArr.length>0){
                    chestCard=chestArr[0]
                }
            }
            // console.log("randomPack:",randomPack,'chestCard:',chestCard,'chestId',chestId);
        }else{
            //已知箱子id,普通卡牌箱子
            if(chestArr&&chestArr.length>0){
                chestCard=this.findChestByChestId(chestArr,chestId)        //箱子数据
            }
        }

        console.log("randomPack:",randomPack,'chestCard:',chestCard,'chestId',chestId);
        
        if (randomPack || chest || chestCard) {
            IsChestShow=true
            UIRoot.instance.openChildWindow("CardChestOpenWindow", {chest: chestCard, randomPack: randomPack,closeCallback:closeCallback})
            if(chestCard){
                // [{type: 14, cards: Array(4)}]
                this.deleteChestById(GameKit.DataCache.GetData("UserCardChestArr")||[],chestCard.type)
            }
            if(randomPack){
                this.deleteRandomPackByChestId(GameKit.DataCache.GetData("UserRandomPackArr")||[],randomPack.id)
            }
            chestArr = GameKit.DataCache.GetData("UserCardChestArr")||[]
            randomPackArr = GameKit.DataCache.GetData("UserRandomPackArr")||[]
            console.log("限时活动"+CardLimitSkinAssetsSetting.isActive+"剩余普通箱子:",chestArr.length,"剩余随机箱子:",randomPackArr.length);
            return true
        }
        return false
    }
    //查看RandomPakc中是否有箱子，并返回箱子id
    static findChestIdInRandomPack(randomPack){
        let rewards=randomPack.rewards||randomPack.randomPack.rewards
        for (let j = 0; j < rewards.length; j++) {
            const reward = rewards[j];
            if(reward.type==Game.Content.Types.CardChest){
                return reward.cid
            }
        }
        return null
    }

    //根据箱子id获取箱子数据
    // [{type: 14, cards: Array(4)}]
    static findChestByChestId(chestArr,chestId){
        for (let index = 0; index < chestArr.length; index++) {
            const chest = chestArr[index].chest||chestArr[index];
            if(chest.type==chestId){
                return chest
            }
        }
        return null
    }
    //删除卡牌箱子
    static deleteChestById(chestArr,chestId){
        for (let index = 0; index < chestArr.length; index++) {
            const chest = chestArr[index].chest||chestArr[index];
            if(chest.type==chestId){
                chestArr.splice(index,1)
                GameKit.DataCache.SetData("UserCardChestArr", chestArr)
                return
            }
        }
    }
    //根据id删除RandomPack
    static deleteRandomPackByChestId(array,id){
        for (let index = 0; index < array.length; index++) {
            const element = array[index];
            if(element.id==id){
                array.splice(index,1)
                GameKit.DataCache.SetData("UserRandomPackArr", array)
                return
            }
            
        }
        return null
    }
    //根据箱子id查找RandomPack
    static findRandomPackByChestId(array,chestId){
        for (let index = 0; index < array.length; index++) {
            const element = array[index];
            for (let j = 0; j < element.rewards.length; j++) {
                const reward = element.rewards[j];
                if(reward.type==Game.Content.Types.CardChest){
                    if(reward.cid==chestId){
                        return element
                    }
                }
            }
            
        }
        return null
    }
    static getCardByType(chestArr,type){
        for (let index = 0; index < chestArr.length; index++) {
            const element = chestArr[index].chest||chestArr[index];
            if(element.type==type){
                chestArr.splice(index,1)
                GameKit.DataCache.SetData("UserCardChestArr", chestArr)
                return element
            }
        }
        return null
    }
    getSourceByType(chestArr,type,tname){
        for (let index = 0; index < chestArr.length; index++) {
            const element = chestArr[index]
            if(element.id==type){
                chestArr.splice(index,1)
                GameKit.DataCache.SetData(tname, chestArr)
                return element.source
            }
        }
        return null
    }
    logRandomPack(chest){
        if(!chest)return
        this.userChest_Source=null
        let tname="UserRandomPack_Source"
        let userChest_Source = this.getSourceByType(GameKit.DataCache.GetData(tname)||[],this.chestId)
        if(userChest_Source&&chest){
            this.userChest_Source=userChest_Source
            let obj={chest_id:this.chestId,chest_source:userChest_Source}
            this.randomPackReward.forEach(x => {
                let con = Game.Content.FromContent(x)
                if (con.Type() == Game.Content.Types.CardChest){
                    obj.chest_reward_card_list=chest.cards
                }else if(con.Type() == Game.Content.Types.Coin){
                    obj.chest_reward_coin=con.Count()
                }else if(con.Type() == Game.Content.Types.Ap){
                    obj.chest_reward_spin=con.Count()
                }else if(con.Type() == Game.Content.Types.Item){
                    let meta = Meta.MetaManager.GetMeta(Meta.MetaType.Item, con.ContentId())
                    if(meta){
                        if(meta.Icon()=='pet_xpPotion'){
                            obj.chest_reward_petexp=con.Count()
                        }else if(meta.Icon()=='pet_food'){
                            obj.chest_reward_petfood=con.Count()
                        }
                    }
                }
            })
//            AppMain.instance.ta.track('chest_sp',obj)
        //     // AppMain.instance.ta.track('chest_sp',{chest_id:this.chestId,
        //     //     chest_source:userChest_Source,chest_reward_spin:0,chest_reward_coin:0,chest_reward_petfood:0,chest_reward_petexp:0,
        //     //     chest_reward_card_list:[],chest_reward_card_joker:0})
        }
    }
    logChest(chest){
        let tname="UserChest_Source"
        let userChest_Source = this.getSourceByType(GameKit.DataCache.GetData(tname)||[],this.chestId)
        this.userChest_Source=null
        if(userChest_Source){
            this.userChest_Source=userChest_Source
            let obj={chest_id:this.chestId,chest_source:userChest_Source}
            obj.chest_reward_card_list=chest.cards
//            AppMain.instance.ta.track('chest',obj)
        }
        
    }
    onShow(showParams) {
        GameKit.BackKeyManager.registerBackEvent()
        this.closeCallback=showParams.closeCallback
        
        // console.log(showParams,'aa');
            // 预先获取一些数据
        let chest = showParams.chest
        if (chest) {
            this.chestId = chest.type
            this.chest_meta = Meta.MetaManager.GetMeta(Meta.MetaType.CardChest, this.chestId)
            this.chest_index = this.chest_meta.Id() - 1 // 当前chest的index
            this.card_meta_id_list = chest.cards
            this.card_meta_count = {}
            this.card_meta_id_list.forEach(metaId => {
                this.card_meta_count[metaId] = this.card_meta_count[metaId] || 0
                this.card_meta_count[metaId]++
            })
            //增加数量
            this.label_card_count.string = `${this.card_meta_id_list.length}`

            if(!showParams.randomPack){
                //普通箱子
                this.logChest(chest)
            }

            //用户反应购买箱子没有卡牌直接显示零 没法固定复现__老板决定不管购买的什么箱子直接放入八张卡牌(23_02_03)
            //一定要找到根本问题在改,不能老板让加就加,反而导致问题更严重
            if(this.card_meta_id_list.length <= 0 )
            {
                // let card_data = Object.keys(Game.SUserCard.CardData())
                // for (let i = 0; i < 8; i++) {
                //     const rIndex = ~~(Math.random() * card_data.length);
                //     console.log("rIndex============="+rIndex); 
                //     this.card_meta_id_list.push(card_data[rIndex]);
                //     card_data.splice(rIndex, 1);
                // }
                console.log("箱子为空")
            }
        }
        let randomPack = showParams.randomPack
        if (randomPack) {
            this.randomPackId = randomPack.id
            this.randomPackReward = randomPack.rewards
            this.logRandomPack(chest)  //小丑箱子
        }

        this.item_card.active = false
        this.card_count.scale = 0
        
        let isActive = Game.SUserItems.ToolIsActive(Game.UserItems.ToolType.CardsBoom)
        this.cardsBoom.active = isActive
        // console.log("isActive"+isActive);        

        // 创建并显示动画
        Promise.all([
            this.create_all_card(),
            this.create_all_items(),
            this.anima_show_chest(),
        ]).then(() => {
            this.state = "show"
            this.scheduleOnce(() => {
                this.anima_open_chest().then(() => {
                    this.scheduleOnce(() => {
                        if (this.randomPackReward) {
                            this.anima_show_all_items().then(() => { this.state = "itemsOver" })
                        } else {
                            this.anima_show_all_card().then(() => { this.state = "end" })
                        }
                    }, 0.3)
                })
            }, 0.3)
        })

    }

    onClose() {
        if (GameMainWindow.instance) GameMainWindow.instance.showStar()
        GameKit.BackKeyManager.unregisterBackEvent()

        if(this.closeCallback!=null){
            this.closeCallback()
            this.closeCallback=null
        }
        

        this.layout_card.getComponentsInChildren(CardModel).forEach(v => v.onClose())
        IsChestShow=false
        CardChestOpenWindow.enqueueShow()
    }

    /**
     * 界面状态
     * @type {"pre"|"show"|"end"|"itemsOver"}
     * - pre:准备状态,准备好所有的数据,显示宝箱掉落动画
     * - show:显示状态,卡牌显示动画中
     * - end:所有动画结束
     */
    state = "pre"
    /** 判断是否处于某一状态
     * @param {Array<"pre"|"show"|"end"|"itemsOver">} state_list
     */
    is_state(...state_list) {
        return state_list.includes(this.state)
    }

    /** @type {cc.Layout}  */
    @property({ tooltip: "card所在的layout", type: cc.Layout })
    layout_card = null

    /** @type {cc.Node} */
    @property({ tooltip: "card-item", type: cc.Node })
    item_card = null

    /** @type {cc.Node} */
    @property({ tooltip: "card-item", type: cc.Node })
    cardsBoom = null

    /** 创建所有的card
     * - 给layout分为2级,单行显示1~2个,单行显示4个可显示多行
     */
    create_all_card() {
        if (this.card_meta_id_list) {
            // 根据count,设定layout和item的配置信息
            let count = this.card_meta_id_list.length
            if (count <= 2) {
                this.item_card.scale = C.ITEM_CARD_SCALE_BIG
                this.layout_card.type = cc.Layout.Type.HORIZONTAL
            } else if (count <= 4) {
                this.item_card.scale = C.ITEM_CARD_SCALE_MEDIUM
                this.layout_card.type = cc.Layout.Type.GRID
                this.layout_card.node.width = Math.min(count, 2) * this.item_card.width * this.item_card.scale
            } else if (count <= 6) {
                this.item_card.scale = C.ITEM_CARD_SCALE_MEDIUM2
                this.layout_card.type = cc.Layout.Type.GRID
                this.layout_card.node.width = Math.min(count, 3) * this.item_card.width * this.item_card.scale
            } else {
                this.item_card.scale = C.ITEM_CARD_SCALE_SMALL
                this.layout_card.type = cc.Layout.Type.GRID
                this.layout_card.node.width = Math.min(count, 4) * this.item_card.width * this.item_card.scale
            }
            // 创建
            this.card_meta_id_list.forEach(card_meta_id => {
                let n = cc.instantiate(this.item_card)
                n.parent = this.layout_card.node
                n.position = cc.Vec2.ZERO
                n.active = true
                // 修改显示
                let sp_light = GameKit.ControllerTable.GetNode(n, "sp-light")       // 背景光效
                let sp_light_Golden = GameKit.ControllerTable.GetNode(n, "sp-light-golden")       // 金卡背景光效
                let card_back = GameKit.ControllerTable.GetNode(n, "card-back")     // 卡牌背面
                let card_front = GameKit.ControllerTable.GetNode(n, "card-front")   // 卡牌正面
                let sp_new = GameKit.ControllerTable.GetNode(n, "sp-new")           // 是否为新卡牌标记
                sp_light.scale = 0
                card_back.scale = 0
                card_front.scale = 0
                sp_light_Golden.scale = 0
                card_front.getComponent(CardModel).show(card_meta_id, "no-check")
                let isNew = Game.SUserCard.CardNum(card_meta_id) <= this.card_meta_count[card_meta_id]
                if (isNew) { this.card_meta_count[card_meta_id] = 0 }
                if (card_meta_id == Game.Content.JokerCardId) isNew = false
                sp_new.active = isNew
                if(card_front.getComponent(CardModel).card_meta&&card_front.getComponent(CardModel).card_meta.Golden()&&isNew){
                    if(this.userChest_Source){
                        let obj={card_id:card_meta_id,gold_card_source:2,random_gold_card_source:this.userChest_Source}
//                        AppMain.instance.ta.track('random_gold_card',obj)
                    }
                }
            })
            if(this.cardsBoom.active){
                this.layout_card.y = 125            
            }
            else{
                this.layout_card.y = 200
            }
            // console.log("this.cardsBoom.active"+this.cardsBoom.active);
            // console.log("this.layout_card.y"+this.layout_card.y);
        }
    }

    /** @type {cc.Sprite} */
    @property({ tooltip: "宝箱组件", type: cc.Sprite })
    sp_chest = null

    /** @type {cc.Node} */
    @property(cc.Node)
    card_count = null

    /** @type {cc.Label} */
    @property(cc.Label)
    label_card_count = null

    /** 动画:掉落箱子 */
    anima_show_chest() {
        return new Promise(res => {
            GameKit.SoundManager.playSound(C.SOUND_FALL)
            let sp = null
            if (this.randomPackId != null) {
                sp = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.RandomPack, this.randomPackId)
            } else if (this.chest_index != null&&this.spf_chest_close_list[this.chest_index]) {
                sp = this.spf_chest_close_list[this.chest_index]
            } else if (this.chest_index != null&&[15,16,17,18,19].includes(this.chest_index)) {
                sp = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.CardChest, this.chest_meta.Icon())
            }else{
                //限时卡牌箱子
                if(CommonAssets.instance.cardLimitSkinAssets){
                    let spName=CardLimitSkinAssetsSetting.box[this.chest_meta.Id().toString()]
                    sp=CommonAssets.instance.cardLimitSkinAssets[spName]
                }
                
            }
            this.sp_chest.spriteFrame = sp
            let chest_position = this.sp_chest.node.position
            cc.tween(this.sp_chest.node)
                .set({ position: chest_position.add(cc.v2(0, cc.winSize.height)) })
                .to(1, { position: chest_position }, { easing: "bounceOut" })
                .call(res)
                .start()
        })
    }

    /** 动画:打开box,显示card-count */
    anima_open_chest() {
        return new Promise(res => {
            GameKit.SoundManager.playSound(C.SOUND_OPEN)
            let sp = null
            if (this.randomPackId != null) {
                sp = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.RandomPack, this.randomPackId.toString() + "_open")
            } else if (this.chest_index != null&&this.spf_chest_open_list[this.chest_index]) {
                sp = this.spf_chest_open_list[this.chest_index]
            }else if (this.chest_index != null&&[15,16,17,18,19].includes(this.chest_index)) {
                sp = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.CardChest, this.chest_meta.Icon()+ "_open")
            }else{
                //限时卡牌箱子
                if(CommonAssets.instance.cardLimitSkinAssets){
                    let spName=CardLimitSkinAssetsSetting.box[this.chest_meta.Id().toString()+'_open']
                    sp=CommonAssets.instance.cardLimitSkinAssets[spName]
                }
                
            }
            this.sp_chest.spriteFrame = sp
            if (this.randomPackId) {
                res()
            } else {
                let card_count_position = this.card_count.position
                cc.tween(this.card_count)
                    .set({ position: cc.Vec2.ZERO, scale: 0 })
                    .to(0.3, { position: card_count_position, scale: 1 })
                    .call(res)
                    .start()
            }
        })
    }

    /** 动画:显示所有的卡牌
     * - [特别注意] 单张卡片在创建时初始化scale=0,这里需要重新赋值初始状态
     * - 单张卡牌的动画:从下方飞入,显示back,反转,显示front/light
     */
    anima_show_all_card() {
        let count = this.layout_card.node.childrenCount
        this.layout_card.node.children.forEach((n, index) => {
            let sp_light = GameKit.ControllerTable.GetNode(n, "sp-light")       // 背景光效
            let sp_light_Golden = GameKit.ControllerTable.GetNode(n, "sp-light-golden")       // 金卡背景光效
            let card_back = GameKit.ControllerTable.GetNode(n, "card-back")     // 卡牌背面
            let card_front = GameKit.ControllerTable.GetNode(n, "card-front")   // 卡牌正面
            let sp_new = GameKit.ControllerTable.GetNode(n, "sp-new")           // 是否为新卡牌标记
            // card-back动画
            let anima_card_back = () => new Promise(res => {
                cc.tween(card_back)
                    .delay(C.SHOW_CARD_INTERVAL * index)
                    .call(() => {
                        count -= 1
                        this.label_card_count.string = `${count}`
                        // 声音
                        if (card_front.getComponent(CardModel).joker || card_front.getComponent(CardModel).card_meta.Golden()) {
                            GameKit.SoundManager.playSound(C.SOUND_CARD_GOLDEN)
                        } else if (sp_new.active) {
                            GameKit.SoundManager.playSound(C.SOUND_CARD_NEW)
                        } else {
                            GameKit.SoundManager.playSound(C.SOUND_CARD)
                        }
                    })
                    .set({ position: n.convertToNodeSpaceAR(this.card_count.convertToWorldSpaceAR(cc.Vec2.ZERO)), scale: 0.25, })
                    .to(0.5, { position: cc.v2(0, 0), scale: 1 }, { easing: "expoOut" })
                    .to(0.1, { scaleX: 0 })
                    .call(() => {
                        if (card_front.getComponent(CardModel).joker) {
                            card_front.runAction(cc.sequence(cc.scaleTo(0.3, 1.1).easing(cc.easeSineOut()), cc.scaleTo(0.3, 1).easing(cc.easeSineIn())).repeatForever())
                        }
                    })
                    .call(res)
                    .start()
            })
            // card-front动画
            let anima_card_front = () => new Promise(res => {
                cc.tween(card_front)
                    .set({ scaleX: 0, scaleY: 1 })
                    .to(0.1, { scaleX: 1 })
                    .call(() => {
                        res()
                        sp_light.scale = 1
                        cc.tween(sp_light).repeatForever(cc.tween().by(5, { rotation: 360 })).start()
                        if (card_front.getComponent(CardModel).joker || card_front.getComponent(CardModel).card_meta.Golden()) {
                            sp_light_Golden.scale = 1
                            sp_light.scale = 0
                            cc.tween(sp_light_Golden).repeatForever(cc.tween().by(5, { rotation: 360 })).start()
                            cc.tween(sp_light_Golden).repeatForever(cc.tween().to(0.3, { scale: 1.1 }).to(0.3, { scale: 1 })).start()
                        }
                    })
                    .start()
            })
            // 顺序执行2个动画
            anima_card_back().then(() => {
                anima_card_front()
            })
        })
        return new Promise(res => { this.scheduleOnce(res, C.SHOW_CARD_INTERVAL * this.layout_card.node.childrenCount + 1) })
    }

    /** @type {cc.SpriteFrame[]} */
    @property({ tooltip: "公共资源:chest-open", type: cc.SpriteFrame })
    spf_chest_open_list = []

    /** @type {cc.SpriteFrame[]} */
    @property({ tooltip: "公共资源:chest-close", type: cc.SpriteFrame })
    spf_chest_close_list = []

    /** 点击事件:显示或者关闭界面 */
    event_show() {
        if (this.is_state("itemsOver")) {
            let card_count_position = this.card_count.position
            cc.tween(this.card_count)
                .set({ position: cc.Vec2.ZERO, scale: 0 })
                .to(0.3, { position: card_count_position, scale: 1 })
                .call(() => {
                    this.anima_show_all_card().then(() => { this.state = "end" })
                })
                .start()

            this.showItems.forEach((n, index) => {
                n.runAction(cc.scaleTo(0.25, 0))
            })
            this.state = "show"
        }
        else if (this.is_state("end")) {
            this.closeAnim()
        }
    }

    /** @type {cc.Node} */
    @property({ tooltip: "contentItem", type: cc.Node })
    contentItem = null
    /** 
     * 建立道具
    */
    create_all_items() {
        if (this.randomPackReward) {
            let allCount = this.randomPackReward.length
            if (this.chestId) allCount -= 1
            let count = 0
            this.showItems = []
            this.randomPackReward.forEach(x => {
                let con = Game.Content.FromContent(x)
                if (con.Type() == Game.Content.Types.CardChest) return
                let item = cc.instantiate(this.contentItem)
                item.parent = this.contentItem.parent
                item.active = true
                let pos = C.itemsPos[allCount][count]
                item.x = pos.x
                item.y = pos.y
                item.getComponent("ContentModel").show(con)
                item.scale = 0
                this.showItems.push(item)
                count ++
            })
        }
    }

    anima_show_all_items() {
        this.showItems.forEach((n, index) => {
            let dp = n.getWorldPosition().sub(this.sp_chest.node.getWorldPosition())
            n.setWorldPosition(this.sp_chest.node.getWorldPosition())
            n.runAction(cc.sequence(cc.delayTime(0.15 * index), cc.moveBy(0.3, dp).easing(cc.easeSineOut())))
            n.runAction(cc.sequence(cc.delayTime(0.15 * index), cc.scaleTo(0.3, 1)))
        })
        return new Promise(res => { this.scheduleOnce(res, 0.15 * this.showItems.length + 0.5) })
    }
}
