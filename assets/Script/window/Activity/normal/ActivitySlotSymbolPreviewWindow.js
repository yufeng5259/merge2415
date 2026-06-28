
cce.Window({

    properties: {
        nodes: [cc.Node],
        spBg: cc.Sprite,
        labelTimer: cc.Label,
        bars:[cc.Node],
        list:cc.Node,
        maxNode:cc.Node,
        item1:cc.Node,
        item2:cc.Node,
        bgSprites:[cc.SpriteFrame],
        // addItem:require("ActivityAttackMasterAdd"),
        // barNode:cc.Node,
        // barTiaoNode:cc.Node,
    },

    statics: {
        windowPath: "Activity/normal/ActivitySlotSymbolPreviewWindow",
    },

    onShow(showParams) {
        this.meta = showParams.meta
        this.metaParam = this.meta.Param()
        this.userdata = Game.SUserActivity.GetActivityData(this.meta.Id())

        // this.userdata.limitedTime=GameKit.TimeUtil.getCurrentTime()+10
        // this.userdata.currentId=38

        this.symbolId = this.metaParam.symbolId || this.metaParam.showSymbolId
       

        //Set Nodes
        let rawNames = []
        this.nodes.forEach(x => {
            CCTools.SetNodeByParam(x, this.metaParam[x.name])
            rawNames.push(x.name)
        })
        // for (let name in this.metaParam) {
        //     if (rawNames.contains(name)) continue;
        //     if (name == "badgeTime" || name == "oldPriceShopId") continue;
        //     let nnode = new cc.Node(name)
        //     nnode.parent = this.spDecoration
        //     CCTools.SetNodeByParam(nnode, this.metaParam[name])
        // }

        // Set Image
        let img = this.meta.Image()
        if(img){
            if (img.startsWith("http")) {
                cce.loaderLoad({url: img, type: "png"}, function (err, v) {
                    if (err != null) { Logs.Warning(err); return }
                    if (!this.spBg || !this.node) return
                    this.spBg.spriteFrame = new cc.SpriteFrame(v)
                }.bind(this))
            } else {
                let resName = 'res/Activity/images/' + img
                cce.loadRes(resName, cc.SpriteFrame, function (err, v) {
                    if (err != null) { Logs.Warning(err); return }
                    if (!this.spBg || !this.node) return
                    this.spBg.spriteFrame = v
                }.bind(this))
            }
        }
        

        this.activityId = this.meta.Id()
        this.userdata = Game.SUserActivity.GetActivityData(this.activityId)


        this.updateView()

        
        this.leftTime = 0
        this.update(0)
    },
    refreshView(){
        let self=this
        let maxId=Game.ActivityManager.Constance.slotCollectMaxId

        let typeLimtStr = Meta.ActivityParamsMeta.Types.SlotCollectLimitedReward;
        let typeStr = Meta.ActivityParamsMeta.Types.SlotCollectReward;
        if (this.meta.SubType() === Meta.ActivityMeta.SubTypes.AttackMaster) {
            typeStr=Meta.ActivityParamsMeta.Types.AttackMasterReward
            typeLimtStr = Meta.ActivityParamsMeta.Types.AttackMasterLimitedReward
            maxId=Game.ActivityManager.Constance.attackMasterMaxId
        } else if (this.meta.SubType() === Meta.ActivityMeta.SubTypes.RaidMaster) {
            typeStr=Meta.ActivityParamsMeta.Types.RaidMasterReward
            typeLimtStr = Meta.ActivityParamsMeta.Types.RaidMasterLimitedReward
            maxId=Game.ActivityManager.Constance.raidMasterMaxId
        }




        let currentId = this.userdata.currentId || 1
        let minId=currentId
        let lastId=currentId
        for (let index = 0; index < 5; index++) {
            let nextId=lastId+1
            if(nextId>maxId){
                minId--
            }else{
                lastId=nextId
            }
            
        }
        minId=Math.max(1,minId)

        // console.log(minId,lastId);
        let newSpItem;
        let rewardNodeModel;
        let limitRewardNodeModel
        let kbgSpr
        let limitItem

        



        let rewardReward = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(typeStr, maxId))
        let rewardLimt = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(typeLimtStr, maxId))
        let bgSpr = GameKit.ControllerTable.GetNode(this.maxNode, "bg").getComponent(cc.Sprite)
        let kitem1=GameKit.ControllerTable.GetNode(this.maxNode, "item1")
        let kitem2=GameKit.ControllerTable.GetNode(this.maxNode, "item2")
        // rewardNodeModel.show(rewardReward)
        let timeOver=false
        if(maxId==currentId){
            this.currentLimtTime = this.userdata.limitedTime||0;
            let currentTime = GameKit.TimeUtil.getCurrentTime()
            if(this.currentLimtTime-currentTime<0){
                timeOver=true
            }
        }
        if(rewardLimt&&timeOver==false){
            kitem1.active=false
            kitem2.active=true

            rewardNodeModel = GameKit.ControllerTable.GetNode(kitem2, "item").getComponent("ContentModel")
            kbgSpr = GameKit.ControllerTable.GetNode(kitem2, "bg").getComponent(cc.Sprite)
            limitRewardNodeModel = GameKit.ControllerTable.GetNode(kitem2, "limit").getComponent("ContentModel")

            rewardNodeModel.show(rewardReward)
            limitRewardNodeModel.show(rewardLimt)
        }else{
            kitem1.active=true
            kitem2.active=false
            rewardNodeModel = GameKit.ControllerTable.GetNode(kitem1, "item").getComponent("ContentModel")
            rewardNodeModel.show(rewardReward)
        }

        if(currentId==maxId){
            bgSpr.spriteFrame=this.bgSprites[3]
            if(kbgSpr){
                kbgSpr.spriteFrame=this.bgSprites[1]
            }
        }else{
            bgSpr.spriteFrame=this.bgSprites[2]
            if(kbgSpr){
                kbgSpr.spriteFrame=this.bgSprites[0]
            }
        }


        if(currentId==maxId)return

        let idx=0
        for(let i=minId;i<lastId;i++){

            rewardReward = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(typeStr, i))
            rewardLimt = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(typeLimtStr, i))
            let newSpItem;
            if(i==currentId){
                let oldItem=this.list.children[idx]
                oldItem.removeFromParent()

                newSpItem = cc.instantiate(this.item1)
                newSpItem.parent = this.list;newSpItem.active = true
                rewardNodeModel = GameKit.ControllerTable.GetNode(newSpItem, "item").getComponent("ContentModel")
                bgSpr = GameKit.ControllerTable.GetNode(newSpItem, "bg").getComponent(cc.Sprite)
                newSpItem.setSiblingIndex(idx)
                rewardNodeModel.show(rewardReward)

                bgSpr.spriteFrame=this.bgSprites[1]

                let EnterCloseAnim = newSpItem.getComponent("EnterCloseAnim")
                EnterCloseAnim.enterAnim()
            }
            idx++
        }
    },
    updateView(){
        let self=this
        let maxId=Game.ActivityManager.Constance.slotCollectMaxId
        let typeLimtStr = Meta.ActivityParamsMeta.Types.SlotCollectLimitedReward;
        let typeStr = Meta.ActivityParamsMeta.Types.SlotCollectReward;
        if (this.meta.SubType() === Meta.ActivityMeta.SubTypes.AttackMaster) {
            typeStr=Meta.ActivityParamsMeta.Types.AttackMasterReward
            typeLimtStr = Meta.ActivityParamsMeta.Types.AttackMasterLimitedReward
            maxId=Game.ActivityManager.Constance.attackMasterMaxId
        } else if (this.meta.SubType() === Meta.ActivityMeta.SubTypes.RaidMaster) {
            typeStr=Meta.ActivityParamsMeta.Types.RaidMasterReward
            typeLimtStr = Meta.ActivityParamsMeta.Types.RaidMasterLimitedReward
            maxId=Game.ActivityManager.Constance.raidMasterMaxId
        }



        let currentId = this.userdata.currentId || 1
        let minId=currentId
        let lastId=currentId
        for (let index = 0; index < 5; index++) {
            let nextId=lastId+1
            if(nextId>maxId){
                minId--
            }else{
                lastId=nextId
            }
            
        }
        minId=Math.max(1,minId)

        // console.log(minId,lastId);
        let newSpItem;
        let rewardNodeModel;
        let limitRewardNodeModel
        let kbgSpr
        let limitItem

        let rewardReward = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(typeStr, maxId))
        let rewardLimt = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(typeLimtStr, maxId))
        let bgSpr = GameKit.ControllerTable.GetNode(this.maxNode, "bg").getComponent(cc.Sprite)
        let kitem1=GameKit.ControllerTable.GetNode(this.maxNode, "item1")
        let kitem2=GameKit.ControllerTable.GetNode(this.maxNode, "item2")
        // rewardNodeModel.show(rewardReward)
        let timeOver=false
        if(currentId==null){
            this.currentLimtTime = this.userdata.limitedTime||0;
            let currentTime = GameKit.TimeUtil.getCurrentTime()
            if(this.currentLimtTime-currentTime<0){
                timeOver=true
            }
        }
        if(rewardLimt&&timeOver==false){
            kitem1.active=false
            kitem2.active=true

            rewardNodeModel = GameKit.ControllerTable.GetNode(kitem2, "item").getComponent("ContentModel")
            kbgSpr = GameKit.ControllerTable.GetNode(kitem2, "bg").getComponent(cc.Sprite)
            limitRewardNodeModel = GameKit.ControllerTable.GetNode(kitem2, "limit").getComponent("ContentModel")
            limitItem=limitRewardNodeModel.node.parent
            limitItem.getComponent("ActivityLimitReward").setSlotCollectMeta(this.meta,maxId,maxId==currentId?()=>{self.refreshView();console.log("----")}:null)

            rewardNodeModel.show(rewardReward)
            limitRewardNodeModel.show(rewardLimt)
        }else{
            kitem1.active=true
            kitem2.active=false
            rewardNodeModel = GameKit.ControllerTable.GetNode(kitem1, "item").getComponent("ContentModel")
            rewardNodeModel.show(rewardReward)
        }

        if(currentId==maxId){
            bgSpr.spriteFrame=this.bgSprites[3]
            if(kbgSpr){
                kbgSpr.spriteFrame=this.bgSprites[1]
            }
        }else{
            bgSpr.spriteFrame=this.bgSprites[2]
            if(kbgSpr){
                kbgSpr.spriteFrame=this.bgSprites[0]
            }
        }

        this.list.removeAllChildren()
        let idx=0
        for(let i=minId;i<lastId;i++){
            let md=this.bars[idx]
            
            let micon=GameKit.ControllerTable.GetNode(md, "icon").getComponent(cc.Sprite)
            let spFx=GameKit.ControllerTable.GetNode(md, "spFx")
            let lock=GameKit.ControllerTable.GetNode(md, "lock")
            let circle=GameKit.ControllerTable.GetNode(md, "circle")

            rewardReward = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(typeStr, i))
            rewardLimt = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(typeLimtStr, i))

            let timeOver=false
            if(i==currentId){
                this.currentLimtTime = this.userdata.limitedTime||0;
                let currentTime = GameKit.TimeUtil.getCurrentTime()
                if(this.currentLimtTime-currentTime<=0){
                    timeOver=true
                }
            }

            if(i<currentId){
                md.active=false
            }else{
                md.active=true
            }
            
            // &&i>=currentId
            if(rewardReward&&rewardLimt&&timeOver==false){
                newSpItem = cc.instantiate(this.item2)
                newSpItem.parent = this.list;newSpItem.active = true
                rewardNodeModel = GameKit.ControllerTable.GetNode(newSpItem, "item").getComponent("ContentModel")
                bgSpr = GameKit.ControllerTable.GetNode(newSpItem, "bg").getComponent(cc.Sprite)
                limitRewardNodeModel = GameKit.ControllerTable.GetNode(newSpItem, "limit").getComponent("ContentModel")
                // limitBgSpr = GameKit.ControllerTable.GetNode(this.maxNode, "limitBg").getComponent(cc.Sprite)
                limitItem=limitRewardNodeModel.node.parent
                limitItem.getComponent("ActivityLimitReward").setSlotCollectMeta(this.meta,i,i==currentId?()=>{self.refreshView(currentId)}:null)

                rewardNodeModel.show(rewardReward)
                limitRewardNodeModel.show(rewardLimt)
            
            }else{
                newSpItem = cc.instantiate(this.item1)
                newSpItem.parent = this.list;newSpItem.active = true
                rewardNodeModel = GameKit.ControllerTable.GetNode(newSpItem, "item").getComponent("ContentModel")
                bgSpr = GameKit.ControllerTable.GetNode(newSpItem, "bg").getComponent(cc.Sprite)

                rewardNodeModel.show(rewardReward)
            }

            if(i==currentId){
                micon.node.active=true
                spFx.active=true
                lock.active=false
                circle.active=true
                bgSpr.spriteFrame=this.bgSprites[1]

                let sp;
                if (this.meta.SubType() === Meta.ActivityMeta.SubTypes.AttackMaster) {
                    sp=this.bgSprites[4]
                } else if (this.meta.SubType() === Meta.ActivityMeta.SubTypes.RaidMaster) {
                    sp=this.bgSprites[5]
                }else if (this.meta.SubType() === Meta.ActivityMeta.SubTypes.SlotCollect) {
                    sp = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.SlotSymbol, this.symbolId.toString())
                }
                let height = micon.node.height
                micon.spriteFrame = sp
                require("fixedSizeRatio").fitByHeight(micon,height)
            }else{
                micon.node.active=false
                spFx.active=false
                lock.active=true
                circle.active=false
                bgSpr.spriteFrame=this.bgSprites[0]
            }
            idx++
        }
    },

    onClose() {
        cce.releaseSpriteFrame(this.spBg)
    },

    update() {
        if (this.leftTime != null) {

            let currentTime = GameKit.TimeUtil.getCurrentTime()
            this.leftTime = 0
            
            this.leftTime = this.meta.EndTime() - currentTime

            this.labelTimer.string = GameKit.i18n.t("ActivityTimeleft") + " " + GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, true)

            if (this.leftTime <= 0) {
                this.leftTime = null
            }
        }
    },

    close_window() {
        this.closeAnim()
    },

    callBuy() {
        // if (this.childWindowChain) {
        //     this.closeAnim()
        //     return
        // }
        // this.closeAnim(() => {GamePlay.instance.changeScene(GamePlay.Scenes.Slot)})
    }
});