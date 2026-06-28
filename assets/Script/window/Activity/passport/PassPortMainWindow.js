const shopId = 1401

var PassPortMainWindow=cce.Window({

    statics: {
        windowPath: "Activity/passport/PassPortMainWindow",
        pocker:{
            'PassPortMainWindow':'Activity/passport/pocker/PassPortMainWindow',
            'PassPortDesWindow':'Activity/passport/pocker/PassPortDesWindow',
            'PassPortHelpWindow':'Activity/passport/pocker/PassPortHelpWindow',
        }
    },

    properties: {
        // daily_page: require('QuestDailyPage'),

        labelLevel1: cc.Label,
        quest_progress:cc.ProgressBar,
        buyLevelButton:cc.Button,
        hoverBg:cc.Node,
        hoverLine:cc.Node,
        // labelLevel2: cc.Label,
        // barPros: [cc.Sprite],
        // barFlags: [cc.Node],

        labelActive: cc.Label,
        // spPayFlash: cc.Node,
        // btnCollect: cc.Button,
        maxRewardItem:cc.Node,
        buyPassportButton:cc.Button,
        reward_item:cc.Node,
        svt_reward: require('ScrollViewTool'),

        labelTimer: cc.Label,

        animFlagFly: cc.Node,
    },

    onShow (showParams) {
        this.activityMeta=showParams.meta

        this.activityId = this.activityMeta.Id()

        this.hoverBg.width=cc.winSize.width
        this.hoverBg.height=cc.winSize.height
        this.hoverBg.x=0
        
        this.UpdateBar()


        this.quest_progress.node.on(cc.Node.EventType.TOUCH_END, (e) => {
            let parent = this.quest_progress.node.parent
            let dpos = this.node.convertToNodeSpaceAR(parent.convertToWorldSpaceAR(cc.Vec2.ZERO))
            require("PassPortDesWindow").Show(this.content, {parent:this.node, pos:dpos, height:parent.height})
            e.stopPropagation()
        
        }, this)

        this.UpdateRewardList()
        this.updateLine()
        this.leftTime = 0
    },
    event_buy_level(){
        if (GamePlay.instance.isBusy()) return
        UIRoot.instance.openChildWindow("PassPortShopWindow")
    },
    event_buy_passport(){
        if (GamePlay.instance.isBusy()) return
        if(!this.activityData.buyPassport){
            UIRoot.instance.openChildWindow("PassPortTicketWindow")
        }else{
            //一键收集
            this.UpdateData()
            this.UpdateActiveButton()

            let req = SR.SRActivityPassport.collectAllReward(this.unReceive_freeLevels,this.unReceive_buyLevels)
            req.SetCallBack(function(res) {
                this.collectOver()
            }.bind(this))
            req.Send()
        }
    },
    event_open_Info(){

    },
    event_open_Help(){
        UIRoot.instance.openChildWindow("PassPortHelpWindow")
    },
    onClose() {
        
    },

    update (dt) {
        if (this.leftTime != null) {

            let currentTime = GameKit.TimeUtil.getCurrentTime()
            
            this.leftTime = this.activityMeta.EndTime() - currentTime

            this.labelTimer.string = GameKit.i18n.t("ActivityTimeleft") + ": " + GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, true)

            if (this.leftTime <= 0) {
                this.leftTime = null
            }
        }

        
        this.updateLine()
    },
    updateLine(){
        let ity=this.svt_reward.startPos - (this.curLv+1) * this.svt_reward.itemSize
        let p1=this.svt_reward.itemsContent.convertToWorldSpaceAR(cc.v2(0,ity))
        let p2=this.hoverLine.parent.convertToNodeSpaceAR(p1)
        this.hoverLine.y=p2.y

        if(!this.checkInView(this.hoverLine)){
            if(this.checkDown(this.hoverLine)){
                this.hoverBg.height=100
                return
            }else{
                p1=this.svt_reward.itemsContent.parent.parent.convertToWorldSpaceAR(cc.v2(0,0))
            }
        }
        let p3=this.hoverBg.parent.convertToNodeSpaceAR(cc.v2(0,0))
        this.hoverBg.y=p3.y
        
        let p4=this.hoverBg.parent.convertToWorldSpaceAR(this.hoverBg.position)
        let dist = this.getDistance(p1,p4)
        this.hoverBg.height=dist
    },
    checkInView(n){
        let offset = this.svt_reward.scrollView.getScrollOffset()
        let max = -offset.y
        let min = -offset.y - this.svt_reward.scrollView.node.height

        let p1=n.parent.convertToWorldSpaceAR(n.position)
        let p2=this.svt_reward.itemsContent.convertToNodeSpaceAR(p1)
        let itemMax=p2.y
        let itemMin = itemMax - 0


        let csize = 2
        if (itemMax > min - csize && itemMin < max + csize) { return true }
        return false
    },
    checkDown(n){
        let offset = this.svt_reward.scrollView.getScrollOffset()
        let max = -offset.y
        let min = -offset.y - this.svt_reward.scrollView.node.height

        let p1=n.parent.convertToWorldSpaceAR(n.position)
        let p2=this.svt_reward.itemsContent.convertToNodeSpaceAR(p1)
        let itemMax=p2.y
        let itemMin = itemMax - 0


        let csize = 2
        // if (itemMax > min - csize && itemMin < max + csize) { return true }
        return (itemMax < min - csize)
    },
    getDistance(start, end){
        var pos = cc.v2(start.x - end.x, start.y - end.y);
        var dis = Math.sqrt(pos.x*pos.x + pos.y*pos.y);
        return dis;
    },

    UpdateData() {
        this.activityData = Game.SUserActivity.GetPassportCollectFlagData()
        if (this.activityData.activityId != this.activityId) {
            this.activityData = {activityId:this.activityId,freeLevel:0,buyLevel:-1, exp:0, buyPassport:false, received_passport:[], received_free:[]}
        }
    },

    UpdateBar() {
        this.UpdateData()

        let metas= Meta.MetaManager.GetMetas(Meta.MetaType.PassPort)
        // let freeLevel=this.activityData.freeLevel
        let buyLevel=this.activityData.buyLevel
        let levelExp=this.activityData.exp   

        const ids=Object.keys(metas)
        let lv=0
        let meta=null
        for (let i = 0; i < ids.length; i++) {
            const id=ids[i]
            meta=metas[id]
            if(levelExp>=meta.Exp()){
                levelExp-=meta.Exp()
                // lv=meta.Level()
                lv++
            }
        }
        
        while (levelExp>=meta.Exp()) {
            levelExp-=meta.Exp()
            lv++
        }
        
        ///--------------------------------------------------------进度条
        // console.log(lv,'zzz');
        //当前剩余经验
        let curExp=levelExp
        this.activityData.freeLevel=lv
        let curLv=lv

        let curMeta=Meta.PassPortMeta.GetMetaByLevel(curLv)
        
        let progress=curExp/curMeta.Exp()
        this.quest_progress.node.getChildByName("quest-progress-string").getComponent(cc.Label).string=curExp+"/"+curMeta.Exp()
        this.quest_progress.progress=progress

        this.curLv=Math.max(curLv,buyLevel)
        let nextLv=this.curLv+1
        

        // console.log(parseInt(this.labelLevel1.string),"ssss");
        let fromNum;
        if(!parseInt(this.labelLevel1.string)){
            this.labelLevel1.string=nextLv.toString()
        }else{
            fromNum=parseInt(this.labelLevel1.string)||0
            let result=nextLv
            let ati=Math.max(0.6, Math.min(1.5, (result-fromNum)*0.02))
            this.labelLevel1.getComponent("NumAnim").playAnim(fromNum, result, ati)
        }
        //----------------------------------------------------------------

        // this.buyLevelButton.interactable=this.activityData.buyPassport
        if(!this.activityData.buyPassport){
            this.labelActive.string="Activate"
        }else{
            this.labelActive.string="Collect"
            this.UpdateActiveButton()
            this.buyPassportButton.interactable=(this.unReceive_freeLevels.length>0||this.unReceive_buyLevels.length>0)
        }

        ///------------------------------------------------------
        

        //当前10关的奖励
        let next10Lv=this.curLv
        do {
            next10Lv++
        } while ((next10Lv%10)!=0)
            
        meta=Meta.PassPortMeta.GetMetaByLevel(next10Lv)
        let reward_layout_buy=this.maxRewardItem.getChildByName("bkg-light").getChildByName("reward-layout-buy")
        let buyRewards = Meta.ShopRewardsMeta.GetRewardsByPackId(meta.BuyRewardID())
        reward_layout_buy.destroyAllChildren()
        buyRewards.forEach((reward,idx) => {
            let reward_node = cc.instantiate(this.reward_item)
            reward_node.y=0
            reward_node.parent = reward_layout_buy
            reward_node.active = true
            reward_node.getComponent("ContentModel").show(reward)
        });

        let reward_layout_free=this.maxRewardItem.getChildByName("bkg-light").getChildByName("reward-layout-free")
        let freeRewards = Meta.ShopRewardsMeta.GetRewardsByPackId(meta.FreeRewardID())
        reward_layout_free.destroyAllChildren()
        freeRewards.forEach((reward,idx) => {
            let reward_node = cc.instantiate(this.reward_item)
            reward_node.y=0
            reward_node.parent = reward_layout_free
            reward_node.active = true
            reward_node.getComponent("ContentModel").show(reward)
        });
        let clctBonus_badge_label=this.maxRewardItem.getChildByName("clctBonus_badge").getChildByName("labelLevel").getComponent(cc.Label)
        clctBonus_badge_label.string=next10Lv.toString()
    },

    UpdateActiveButton(){
        this.unReceive_freeLevels=[]
        for (let index = 0; index <= this.curLv; index++) {
            if(!this.activityData.received_free.contains(index)){
                this.unReceive_freeLevels.push(index)
            }
        }
        this.unReceive_buyLevels=[]
        for (let index = 0; index <= this.curLv; index++) {
            if(!this.activityData.received_passport.contains(index)){
                this.unReceive_buyLevels.push(index)
            }
        }

        GameKit.GameEvent.DispatcherEvent("passortCollect", (this.unReceive_freeLevels.length>0||this.unReceive_buyLevels.length>0))

        // if(GameMainWindow.instance){
        //     const badge=GameMainWindow.instance.SetBadgeNum(this.activityMeta.Id())
        //     if(badge){
        //         let bb=badge.node.getChildByName("badge")
        //         bb.active=(this.unReceive_freeLevels.length>0||this.unReceive_buyLevels.length>0)
        //         console.log(bb.active);
        //     }
        // }
    },
    UpdateRewardList() {
        const metas=Meta.MetaManager.GetMetas(Meta.MetaType.PassPort)
        const ids=Object.keys(metas)

        //超过配置数据则按实际等级去处理
        let id_list = []
        let i=0
        let id=0
        let idx=0
        for (i = 0; i < ids.length; i++) {
            id=ids[i]
            id_list.push(id)
            idx=i
        }
        // console.log(idx,'aaa',ids.length,this.curLv,id);
        let next10Lv=idx
        if(this.curLv>=idx){
            next10Lv=idx
            do {
                next10Lv++
                id_list.push(id)
            } while ((next10Lv%10)!=0||this.curLv>=next10Lv)
        }

        this.svt_reward.setItem(id_list, (index, id, node) => {
            let meta=metas[id]

            let level = index
            // let level = meta.Level()
            let clctBonus_badge=GameKit.ControllerTable.GetNode(node, 'clctBonus_badge')
            let reward_item=GameKit.ControllerTable.GetNode(node, "reward-item")
            reward_item.active=false
            let labelLevel = GameKit.ControllerTable.GetComponent(node, 'labelLevel', cc.Label)
            let labelIcon = GameKit.ControllerTable.GetNode(node, 'labelIcon')
            labelIcon.active=false

            let buyItem=GameKit.ControllerTable.GetNode(node, 'buy_item')
            let buy_icon_state=GameKit.ControllerTable.GetNode(buyItem, 'icon_state')
            let buy_lock=GameKit.ControllerTable.GetNode(buyItem, 'buy-lock')
            let buy_lock_particle=GameKit.ControllerTable.GetComponent(buyItem, 'buy_lock_particle', cc.ParticleSystem)
            let buy_reward_layout=GameKit.ControllerTable.GetNode(buyItem, "reward-layout")
            let buy_quest_btn=GameKit.ControllerTable.GetNode(buyItem, "quest-btn")
            buy_quest_btn.active=false
            buy_icon_state.active=false
            buy_lock.active=true
            buy_lock_particle.node.active=false

            // let lv=Math.max()

            if(level<=this.curLv){
                if(this.activityData.received_passport.contains(level)){
                    //已经领取了
                    buy_lock.active=false
                    buy_quest_btn.active=false
                    buy_icon_state.active=true
                }else{
                    //待领取
                    if(this.activityData.buyPassport){
                        buy_lock.active=false
                        buy_quest_btn.active=true
                        buy_icon_state.active=false
                    }else{
                        buy_lock.active=true
                        buy_quest_btn.active=false
                        buy_icon_state.active=false
                    }
                }
                
            }else{
                //未激活
                buy_lock.active=true
                buy_quest_btn.active=false
                buy_icon_state.active=false
            }
            // if(this.activityData.received_passport.contains(level)){
            //     //已经领取了
            //     buy_lock.active=false
            //     buy_quest_btn.active=false
            //     buy_icon_state.active=true
            // }else{
            //     buy_icon_state.active=false
            //     //未领取

            //     console.log(level,"aaaa",this.activityData.buyLevel);
            //     if(level<=this.activityData.buyLevel){
            //         //待领取
            //         buy_lock.active=false
            //         buy_quest_btn.active=true
            //     }else{
            //         //未激活
            //         buy_lock.active=true
            //         buy_quest_btn.active=false
            //     }
            // }

            let buyRewards = Meta.ShopRewardsMeta.GetRewardsByPackId(meta.BuyRewardID())
            buy_reward_layout.destroyAllChildren()
            buyRewards.forEach((reward,idx) => {
                let reward_node = cc.instantiate(reward_item)
                reward_node.y=0
                reward_node.parent = buy_reward_layout
                reward_node.active = true
                reward_node.getComponent("ContentModel").show(reward)
            });

            buy_quest_btn.targetOff(this)
            buy_quest_btn.on("click", () => {
                if (GamePlay.instance.isBusy()) return
                let req = SR.SRActivityPassport.collectPassportReward(level,meta.BuyRewardID())
                req.SetCallBack(function(res) {
                    this.collectOver()
                }.bind(this))
                req.Send()
            }, this)



            let freeItem=GameKit.ControllerTable.GetNode(node, 'free_item', cc.Node)
            let free_icon_state=GameKit.ControllerTable.GetNode(freeItem, 'icon_state')
            let free_lock=GameKit.ControllerTable.GetNode(freeItem, 'buy-lock')
            let free_lock_particle=GameKit.ControllerTable.GetComponent(freeItem, 'buy_lock_particle', cc.ParticleSystem)
            let free_reward_layout=GameKit.ControllerTable.GetNode(freeItem, "reward-layout")
            let free_quest_btn=GameKit.ControllerTable.GetNode(freeItem, "quest-btn")
            
            free_lock.active=false
            free_lock_particle.node.active=false
            if(level<=this.curLv){
                if(this.activityData.received_free.contains(level)){
                    free_lock.active=false
                    free_quest_btn.active=false
                    free_icon_state.active=true
                }else{
                    //待领取
                    free_lock.active=false
                    free_quest_btn.active=true
                    free_icon_state.active=false
                }
            }else{
                //未激活
                free_lock.active=true
                free_quest_btn.active=false
                free_icon_state.active=false
            }


            // if(this.activityData.received_free.contains(level)){
            //     //已经领取了
            //     free_lock.active=false
            //     free_quest_btn.active=false
            //     free_icon_state.active=true
            // }else{
            //     free_icon_state.active=false
            //     //未领取
            //     console.log(level,"bbbb",this.activityData.buyLevel);
            //     if(level<=this.activityData.freeLevel){
            //         //待领取
            //         free_lock.active=false
            //         free_quest_btn.active=true
            //     }else{
            //         //未激活
            //         free_lock.active=true
            //         free_quest_btn.active=false
            //     }
            // }

            let freeRewards = Meta.ShopRewardsMeta.GetRewardsByPackId(meta.FreeRewardID())
            free_reward_layout.destroyAllChildren()
            freeRewards.forEach((reward,idx) => {
                let reward_node = cc.instantiate(reward_item)
                reward_node.y=0
                reward_node.parent = free_reward_layout
                reward_node.active = true
                reward_node.getComponent("ContentModel").show(reward)
            });

            if(level!=this.curLv){
                labelLevel.string = level
                labelIcon.active=false
            }else{
                labelLevel.string = ""
                labelIcon.active=true
            }

            free_quest_btn.targetOff(this)
            free_quest_btn.on("click", () => {
                if (GamePlay.instance.isBusy()) return
                let req = SR.SRActivityPassport.cllectFreeReward(level,meta.FreeRewardID())
                req.SetCallBack(function(res) {
                    this.collectOver()
                }.bind(this))
                req.Send()
            }, this)
        })

        this.svt_reward.DirectToIndex(this.curLv)
    },
    ArrSubtraction(arr1, arr2) {
        let a=arr1.concat()
        let b=arr2.concat()
        for (let index = 0; index < b.length; index++) {
            a.shift()
        }
        return a
    },
    AddRewardList() {
        const metas=Meta.MetaManager.GetMetas(Meta.MetaType.PassPort)
        const ids=Object.keys(metas)

        //超过配置数据则按实际等级去处理
        let id_list = []
        let i=0
        let id=0
        let idx=0
        for (i = 0; i < ids.length; i++) {
            id=ids[i]
            id_list.push(id)
            idx=i
        }
        // console.log(idx,'aaa',ids.length,this.curLv,id);
        let next10Lv=idx
        if(this.curLv>=idx){
            next10Lv=idx
            do {
                next10Lv++
                id_list.push(id)
            } while ((next10Lv%10)!=0||this.curLv>=next10Lv)
        }

        let exist_list=this.svt_reward.data;
        let newList=this.ArrSubtraction(id_list,exist_list)
        // console.log(newList);
        
        if(newList.length==0)return

        // console.log(id_list,'zzz');

        this.svt_reward.addItem(newList, (index, id, node) => {
            let meta=metas[id]

            let level = index
            // let level = meta.Level()
            let clctBonus_badge=GameKit.ControllerTable.GetNode(node, 'clctBonus_badge')
            let reward_item=GameKit.ControllerTable.GetNode(node, "reward-item")
            reward_item.active=false
            let labelLevel = GameKit.ControllerTable.GetComponent(node, 'labelLevel', cc.Label)
            let labelIcon = GameKit.ControllerTable.GetNode(node, 'labelIcon')
            labelIcon.active=false

            let buyItem=GameKit.ControllerTable.GetNode(node, 'buy_item')
            let buy_icon_state=GameKit.ControllerTable.GetNode(buyItem, 'icon_state')
            let buy_lock=GameKit.ControllerTable.GetNode(buyItem, 'buy-lock')
            let buy_lock_particle=GameKit.ControllerTable.GetComponent(buyItem, 'buy_lock_particle', cc.ParticleSystem)
            let buy_reward_layout=GameKit.ControllerTable.GetNode(buyItem, "reward-layout")
            let buy_quest_btn=GameKit.ControllerTable.GetNode(buyItem, "quest-btn")
            buy_quest_btn.active=false
            buy_icon_state.active=false
            buy_lock.active=true
            buy_lock_particle.node.active=false


            if(level<=this.curLv){
                if(this.activityData.received_passport.contains(level)){
                    //已经领取了
                    buy_lock.active=false
                    buy_quest_btn.active=false
                    buy_icon_state.active=true
                }else{
                    //待领取
                    if(this.activityData.buyPassport){
                        buy_lock.active=false
                        buy_quest_btn.active=true
                        buy_icon_state.active=false
                    }else{
                        buy_lock.active=true
                        buy_quest_btn.active=false
                        buy_icon_state.active=false
                    }
                }
                
            }else{
                //未激活
                buy_lock.active=true
                buy_quest_btn.active=false
                buy_icon_state.active=false
            }
            // if(this.activityData.received_passport.contains(level)){
            //     //已经领取了
            //     buy_lock.active=false
            //     buy_quest_btn.active=false
            //     buy_icon_state.active=true
            // }else{
            //     buy_icon_state.active=false
            //     //未领取

            //     console.log(level,"aaaa",this.activityData.buyLevel);
            //     if(level<=this.activityData.buyLevel){
            //         //待领取
            //         buy_lock.active=false
            //         buy_quest_btn.active=true
            //     }else{
            //         //未激活
            //         buy_lock.active=true
            //         buy_quest_btn.active=false
            //     }
            // }

            let buyRewards = Meta.ShopRewardsMeta.GetRewardsByPackId(meta.BuyRewardID())
            buy_reward_layout.destroyAllChildren()
            buyRewards.forEach((reward,idx) => {
                let reward_node = cc.instantiate(reward_item)
                reward_node.y=0
                reward_node.parent = buy_reward_layout
                reward_node.active = true
                reward_node.getComponent("ContentModel").show(reward)
            });

            buy_quest_btn.targetOff(this)
            buy_quest_btn.on("click", () => {
                if (GamePlay.instance.isBusy()) return
                let req = SR.SRActivityPassport.collectPassportReward(level,meta.BuyRewardID())
                req.SetCallBack(function(res) {
                    this.collectOver()
                }.bind(this))
                req.Send()
            }, this)



            let freeItem=GameKit.ControllerTable.GetNode(node, 'free_item', cc.Node)
            let free_icon_state=GameKit.ControllerTable.GetNode(freeItem, 'icon_state')
            let free_lock=GameKit.ControllerTable.GetNode(freeItem, 'buy-lock')
            let free_lock_particle=GameKit.ControllerTable.GetComponent(freeItem, 'buy_lock_particle', cc.ParticleSystem)
            let free_reward_layout=GameKit.ControllerTable.GetNode(freeItem, "reward-layout")
            let free_quest_btn=GameKit.ControllerTable.GetNode(freeItem, "quest-btn")
            
            free_lock.active=false
            free_lock_particle.node.active=false
            if(level<=this.curLv){
                if(this.activityData.received_free.contains(level)){
                    free_lock.active=false
                    free_quest_btn.active=false
                    free_icon_state.active=true
                }else{
                    //待领取
                    free_lock.active=false
                    free_quest_btn.active=true
                    free_icon_state.active=false
                }
            }else{
                //未激活
                free_lock.active=true
                free_quest_btn.active=false
                free_icon_state.active=false
            }


            // if(this.activityData.received_free.contains(level)){
            //     //已经领取了
            //     free_lock.active=false
            //     free_quest_btn.active=false
            //     free_icon_state.active=true
            // }else{
            //     free_icon_state.active=false
            //     //未领取
            //     console.log(level,"bbbb",this.activityData.buyLevel);
            //     if(level<=this.activityData.freeLevel){
            //         //待领取
            //         free_lock.active=false
            //         free_quest_btn.active=true
            //     }else{
            //         //未激活
            //         free_lock.active=true
            //         free_quest_btn.active=false
            //     }
            // }

            let freeRewards = Meta.ShopRewardsMeta.GetRewardsByPackId(meta.FreeRewardID())
            free_reward_layout.destroyAllChildren()
            freeRewards.forEach((reward,idx) => {
                let reward_node = cc.instantiate(reward_item)
                reward_node.y=0
                reward_node.parent = free_reward_layout
                reward_node.active = true
                reward_node.getComponent("ContentModel").show(reward)
            });

            if(level!=this.curLv){
                labelLevel.string = level
                labelIcon.active=false
            }else{
                labelLevel.string = ""
                labelIcon.active=true
            }

            free_quest_btn.targetOff(this)
            free_quest_btn.on("click", () => {
                if (GamePlay.instance.isBusy()) return
                let req = SR.SRActivityPassport.cllectFreeReward(level,meta.FreeRewardID())
                req.SetCallBack(function(res) {
                    this.collectOver()
                }.bind(this))
                req.Send()
            }, this)
        })

        this.svt_reward.DirectToIndex(this.curLv)
    },

    GetOneFlag() {
        // let animNode = cc.instantiate(this.animFlagFly)
        // animNode.active = true
        // animNode.parent = this.animFlagFly.parent

        // this.activityData.score++
        // this.currentScore++

        // let currentScore = this.currentScore
        // this.scheduleOnce(() => {
        //     GameKit.SoundManager.playSound("spins_bar")
        //     if (currentScore > 1) this.barPros[currentScore - 2].node.runAction(cce.fillIn(0.2))
        //     cc.tween(this.barFlags[currentScore - 1]).delay(currentScore > 1?0.15:0).to(0.2, {scale:1}).delay(0.6).call(() => {
        //         if (currentScore >= 5) {
        //             GameKit.SoundManager.playSound("steal_perfect")
        //             this.UpdateBar()
        //             this.UpdateCollectButton()
        //             this.svt_reward.flushData()
        //         }
        //     }).start()
        // }, 1)
    },

    //////////////////////////////////////
    callClose() {
        this.closeAnim()
    },

    callPurchaseOver() {
        this.UpdateBar()

        this.AddRewardList()
        this.updateLine()

        this.svt_reward.flushData()
        this.svt_reward.ScrollToIndex(this.curLv)
        
        // let id = this.shopMeta.Name()
        // AppKit.PaymentWrap.Pay(id, function(ok, res) {
        //     if (ok) {
        //         GameKit.SoundManager.playSound("item_purchased")

        //         this.activityData.buyKing = true
        //         this.UpdateBuyButton()

        //         AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"kingPassport", name: id, phase: 1})
        //     } else {
        //         AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"kingPassport", name: id, phase: -1})
        //     }
        // }.bind(this))

        // AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"kingPassport", name: id, phase: 0})
    },

    collectOver() {
        this.UpdateData()
        this.UpdateActiveButton()
        this.buyPassportButton.interactable=(this.unReceive_freeLevels.length>0||this.unReceive_buyLevels.length>0)
        this.svt_reward.flushData()

    },

    callOpenPurchase() {
        // if (this.activityData.buyKing) return
        // UIRoot.instance.openChildWindow("CollectFlagPurchaseWindow")
    },

});
//设置皮肤
PassPortMainWindow.SetSkin = function(meta) {
    let skin=meta.ShortName()
    let object=PassPortMainWindow[skin]
    if(object){
        for (const key in object) {
            if (Object.hasOwnProperty.call(object, key)) {
                const element = object[key];
                if(require(key)){
                    require(key).windowPath=element
                }
            }
        }
    }
}
