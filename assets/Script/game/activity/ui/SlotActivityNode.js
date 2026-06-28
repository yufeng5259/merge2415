
const RewardNodePos = {
    x:100,
    y:354,
    scaleX:0.4,
    scaleY:0.4,
}
cc.Class({
    extends: cc.Component,

    properties: {
        attackMaster: cc.Node,
        raidMaster: cc.Node,
        slotCollect: cc.Node,

        rewardPanel: cc.Node,
        vipRewardPanel: cc.Node,
        allRewardPanel:cc.Node,

        animHammerRank: cc.Node,
        animHammerBossRank:cc.Node,
        
        activityAdd:cc.Prefab,

        bossRankIcon:cc.SpriteFrame,
        bossRankNode:cc.Node,
        bossRankCount:cc.Label,
    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    start () {

    },

    // update (dt) {},

    hideAll() {
        this.playAnim = false
        this.part1Anim = false
        this.playAnim1 = false
        this.playSlotAllRewardsAni=false
        this.activityMeta = null
        this.scActivityMeta = null
        this.gbActivityMeta = null

        this.attackMaster.active = false
        this.raidMaster.active = false
        this.slotCollect.active = false

        this.rewardPanel.active = false
        this.vipRewardPanel.active = false

        this.currentCount = null
        this.currentId = null

        this.collectRankScore = null
        this.bossRankScore = null

        if (this.addItemCom) {
            this.addItemCom.node.destroy()
            this.addItemCom = null
        }
        
        this.rewardLimt = null
        this.preOldTime = null
        this.currentAddItem = null

        //GameKit.GameEvent.UnRegisterEvent(GameKit.GameEvent.EventName.ActivityEvent, "SlotActivityNode")
    },

    showActivity() {
        this.hideAll()

        this.slotNode = GamePlay.instance.slotNode
        this.updateActivity()

        //GameKit.GameEvent.RegisterEvent(GameKit.GameEvent.EventName.ActivityEvent, "SlotActivityNode", function(data) {
            //this.updateActivity()
        //}.bind(this))
    },

    updateActivity() {
        return;

        if (!G.IsMergeTutorialFinished()) {
            return
        }

        //检测限时卡牌开启
        Game.ActivityManager.checkSubjectCard()

        if (this.activityMeta && !this.activityMeta.IsActive()) {
            this.hideAll()
        } else if (this.scActivityMeta && !this.scActivityMeta.IsActive()) {
            this.hideAll()
        }
        
        var meta = Game.ActivityManager.GetActiveSlotActivity()
        if (meta) {
            this.activityMeta = meta

            if (meta.SubType() === Meta.ActivityMeta.SubTypes.AttackMaster) {
                this.currentAllRewards=[]
                this.showAttackMaster()
            } else if (meta.SubType() === Meta.ActivityMeta.SubTypes.RaidMaster) {
                this.currentAllRewards=[]
                this.showRaidMaster()
            } else if (meta.SubType() === Meta.ActivityMeta.SubTypes.SlotCollect) {
                this.currentAllRewards=[]
                this.showSlotCollect()
            }
        }

        this.part1Anim = false
        if (this.playAnim) {
            this.part1Anim = true
            
        }else{
            this.updateActivity2()
        }
        
        this.updateActivity3()
    },
    
    updateActivity2() {
        if(this.playSlotAllRewardsAni){
            return
        }
        var scmeta = Game.ActivityManager.GetActiveSlotCollectRankActivity()
        if (scmeta) {
            this.scActivityMeta = scmeta
            this.updateCollectRank()
        }
    },
    updateActivity3() {
        if(this.playSlotAllRewardsAni){
            return
        }
        var scmeta = Game.ActivityManager.GetActiveActivity(Meta.ActivityMeta.Types.Other,Meta.ActivityMeta.SubTypes.GuildBoss)
        if (scmeta) {
            this.gbActivityMeta = scmeta
            console.log("工会活动="+scmeta);
            this.updateBosstRank()
        }
    },
    showResultList(){

    },
    checkActivity() {
        if (this.activityMeta && !this.activityMeta.IsActive()) {
            this.updateActivity()
        } else if (this.scActivityMeta && !this.scActivityMeta.IsActive()) {
            this.updateActivity()
        }
    },

    isAnim() {
        return this.playAnim||this.playAnim1||this.playSlotAllRewardsAni
    },

    //Attack Master
    showAttackMaster() {

        this.userdata = Game.SUserActivity.GetActivityData(this.activityMeta.Id())

        let currentCount = this.userdata.currentCount || 0
        let currentId = this.userdata.currentId || 1
        let currentNeed = Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.AttackMaster, currentId)
        let currentGet = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.AttackMasterReward, currentId)).Contents()[0]
        
        let currentGetLimt =Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.AttackMasterLimitedReward, currentId));
        if (currentGetLimt) currentGetLimt = currentGetLimt.Contents()[0]
        let currentLimtTime = this.userdata.limitedTime||0
        let limtTime = currentLimtTime-GameKit.TimeUtil.getCurrentTime()

        if ((!this.currentId || this.currentId == currentId) && (!this.currentCount || this.currentCount == currentCount) && 
                currentId === Game.ActivityManager.Constance.attackMasterMaxId && currentCount === currentNeed) {
            this.attackMaster.active = false
            return
        }

        let itemHandle = this.attackMaster
        let labelProgress = GameKit.ControllerTable.GetNode(itemHandle, "labelProgressNode").getComponent(cc.Label)
        let spProgress = GameKit.ControllerTable.GetNode(itemHandle, "spProgressNode").getComponent(cc.ProgressBar)
        let spSymbol = GameKit.ControllerTable.GetComponent(itemHandle, "spSymbol", cc.Sprite)
        let rewardNode = GameKit.ControllerTable.GetNode(this.rewardPanel, "rewardNode").getComponent("ContentModel")
        let labelVipReward = GameKit.ControllerTable.GetNode(this.rewardPanel, "labelVipReward").getComponent(cc.Label)
        let animHammer = GameKit.ControllerTable.GetNode(itemHandle, "animHammer")

        let rewardNodeAdd = GameKit.ControllerTable.GetNode(this.rewardPanel, "Spriteconadd").getComponent("ContentModel")
        let addItem = GameKit.ControllerTable.GetNode(itemHandle, "activityAttackMasterAdd")
        
        this.initReward()

        /**
         * 2022-3-2
         * qi
         */
         spSymbol.node.targetOff(this)
         spSymbol.node.on("click", () => {
             if (!G.IsMergeTutorialFinished()) return
             if (GamePlay.instance.isBusy()) return
             if(this.activityMeta&&this.activityMeta.SubType() === Meta.ActivityMeta.SubTypes.AttackMaster){
                 UIRoot.instance.openChildWindow("ActivitySlotSymbolPreviewWindow", {meta:this.activityMeta,showCallback: (wnd) => {
                 }})
             }
             
         },this)
         /** */

        var _showAttackMaster = function() {
            this.ShowAllRewards()
            if (this.part1Anim) {
                this.updateActivity2()
            }
            if (this.currentId == currentId && currentId === Game.ActivityManager.Constance.attackMasterMaxId && currentCount === currentNeed) {
                this.attackMaster.active = false
                this.currentCount = null
                this.currentId = null
                return
            }
            labelProgress.string = currentCount.toString() + " / " + currentNeed
            spProgress.progress = currentCount/currentNeed
            rewardNode.show(currentGet)
            this.rewardReward = currentGet

            rewardNodeAdd.show(currentGetLimt)
            this.rewardLimt = currentGetLimt;
            
            this.currentAddItem = addItem;
            if(addItem){
                if(!this.addItemCom){
                    let tempAddItem = cc.instantiate(this.activityAdd)
                    tempAddItem.parent = addItem;tempAddItem.x=0;tempAddItem.y=0;tempAddItem.active = true
                    this.addItemCom = tempAddItem.getComponent("ActivityAttackMasterAdd")
                }
                this.addItemCom.setAttackMeta(this.activityMeta)
            }
        }.bind(this)

        var _playAnim = (animCount, cuCount, need) => {
            this.playAnim = true
            let cct = cuCount

            let animStep = Math.ceil(animCount / 20)
            let animTimes = Math.ceil(animCount/animStep)
            let animDelay = Math.max(0.1, 0.3 - Math.max(0, animCount-5)*0.03)
            for (let i = 0; i < animTimes; i++) {
                this.scheduleOnce(() => {
                    let newAnimHammer = cc.instantiate(animHammer)
                    newAnimHammer.parent = animHammer.parent;newAnimHammer.x=0;newAnimHammer.y=0;newAnimHammer.active = true
                    GameKit.SoundManager.playSound("HammersThrow-01")
                }, i * animDelay)
                
                this.scheduleOnce(() => {
                    let cc1 = Math.min(cct + (i + 1)*animStep, need)
                    labelProgress.string = cc1.toString() + " / " + need
                    spProgress.progress = cc1/need
                }, (i + 1) * animDelay + 0.3)
            }
            return animTimes * animDelay + 0.3
        }

        let oldCurrentId = this.currentId
        let oldCurrentCount = this.currentCount
        var showAdd = () => {
            if (oldCurrentId != null && (oldCurrentId !== currentId || (oldCurrentId == currentId && currentCount == currentNeed))) {
                let lastNeed = Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.AttackMaster, oldCurrentId)
                let animCount = lastNeed - oldCurrentCount

                let animTime = _playAnim(animCount, oldCurrentCount, lastNeed)
                this.scheduleOnce(() => {
                    this.playAnim = false
                    oldCurrentId++
                    oldCurrentCount = 0
                    if (oldCurrentId > Game.ActivityManager.Constance.attackMasterMaxId) {
                        this.rewardNewReward = null
                        oldCurrentId=null
                        oldCurrentCount=null
                    } else {
                        let nextGet = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.AttackMasterReward, oldCurrentId)).Contents()[0]
                        let nextLimtGet = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.AttackMasterLimitedReward, oldCurrentId))
                        if (nextLimtGet) nextLimtGet = nextLimtGet.Contents()[0]
                        
                        this.rewardNewReward = nextGet
                        this.rewardNewLimt = nextLimtGet
                    }
                    this.ShowRewardNoAnim(() => {
                    // this.ShowReward(() => {
                        let need = Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.AttackMaster, oldCurrentId)
                        labelProgress.string = "0 / " + need
                        spProgress.progress = 0
                        this.rewardReward = this.rewardNewReward
                        this.rewardLimt = this.rewardNewLimt;
                        //console.log("old:"+this.slotNode.oldTimeLimt+"xxxxxx"+this.preOldTime,"tf"+this.slotNode.oldTimeLimt<this.preOldTime);
                        this.preOldTime = this.userdata.limitedTime||0;
                        showAdd()
                    })
                    
                }, animTime)

            } else if (oldCurrentCount != null && oldCurrentCount !== currentCount) {
                let animCount = currentCount - oldCurrentCount

                let animTime = _playAnim(animCount, oldCurrentCount, currentNeed)
                this.scheduleOnce(() => {
                    this.playAnim = false
                    _showAttackMaster()
                }, animTime)
            } else {
                _showAttackMaster()
            }
        }
        showAdd()

        this.currentCount = currentCount
        this.currentId = currentId
        this.attackMaster.active = true
    },
    
    //Raid Master
    showRaidMaster() {

        this.userdata = Game.SUserActivity.GetActivityData(this.activityMeta.Id())

        let currentCount = this.userdata.currentCount || 0
        let currentId = this.userdata.currentId || 1
        let currentNeed = Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.RaidMaster, currentId)
        let currentGet = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.RaidMasterReward, currentId)).Contents()[0]
        let currentLimtTime = this.userdata.limitedTime||0
        let limtTime = currentLimtTime-GameKit.TimeUtil.getCurrentTime()
      
        let currentGetLimt =Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.RaidMasterLimitedReward, currentId));
        if (currentGetLimt) currentGetLimt = currentGetLimt.Contents()[0]
      
        if ((!this.currentId || this.currentId == currentId) && (!this.currentCount || this.currentCount == currentCount) && 
                currentId === Game.ActivityManager.Constance.raidMasterMaxId && currentCount === currentNeed) {
            this.raidMaster.active = false
            return
        }

        let itemHandle = this.raidMaster
        let labelProgress = GameKit.ControllerTable.GetNode(itemHandle, "labelProgressNode").getComponent(cc.Label)
        let spProgress = GameKit.ControllerTable.GetNode(itemHandle, "spProgressNode").getComponent(cc.ProgressBar)
        let spSymbol = GameKit.ControllerTable.GetComponent(itemHandle, "spSymbol", cc.Sprite)
        let rewardNode = GameKit.ControllerTable.GetNode(this.rewardPanel, "rewardNode").getComponent("ContentModel")
        let labelVipReward = GameKit.ControllerTable.GetNode(this.rewardPanel, "labelVipReward").getComponent(cc.Label)
        let animHammer = GameKit.ControllerTable.GetNode(itemHandle, "animHammer")

        let rewardNodeAdd = GameKit.ControllerTable.GetNode(this.rewardPanel, "Spriteconadd").getComponent("ContentModel")
        let addItem = GameKit.ControllerTable.GetNode(itemHandle, "activityAttackMasterAdd")


        /**
         * 2022-3-2
         * qi
         */
         spSymbol.node.targetOff(this)
         spSymbol.node.on("click", () => {
             if (!G.IsMergeTutorialFinished()) return
             if (GamePlay.instance.isBusy()) return
             if(this.activityMeta&&this.activityMeta.SubType() === Meta.ActivityMeta.SubTypes.RaidMaster){
                 UIRoot.instance.openChildWindow("ActivitySlotSymbolPreviewWindow", {meta:this.activityMeta,showCallback: (wnd) => {
                 }})
             }
             
         },this)
         /** */

        this.initReward()

        var _showRaidMaster = function() {
            this.ShowAllRewards()
            if (this.part1Anim) {
                this.updateActivity2()
            }
            if (this.currentId == currentId && currentId === Game.ActivityManager.Constance.raidMasterMaxId && currentCount === currentNeed) {
                this.raidMaster.active = false
                this.currentCount = null
                this.currentId = null
                return
            }
            labelProgress.string = currentCount.toString() + " / " + currentNeed
            spProgress.progress = currentCount/currentNeed
            rewardNode.show(currentGet)
            this.rewardReward = currentGet

            rewardNodeAdd.show(currentGetLimt)
            this.rewardLimt = currentGetLimt;
            this.preOldTime = this.userdata.limitedTime||0;
            this.currentAddItem = addItem;
            if(addItem){
                if(!this.addItemCom){
                    let tempAddItem = cc.instantiate(this.activityAdd)
                    tempAddItem.parent = addItem;tempAddItem.x=0;tempAddItem.y=0;tempAddItem.active = true
                    this.addItemCom = tempAddItem.getComponent("ActivityAttackMasterAdd")
                }
                this.addItemCom.setRaidMeta(this.activityMeta)
            }
        }.bind(this)

        var _playAnim = (animCount, cuCount, need) => {
            this.playAnim = true
            let cct = cuCount

            let animStep = Math.ceil(animCount / 20)
            let animTimes = Math.ceil(animCount/animStep)
            let animDelay = Math.max(0.1, 0.3 - Math.max(0, animCount-5)*0.03)
            for (let i = 0; i < animTimes; i++) {
                this.scheduleOnce(() => {
                    let newAnimHammer = cc.instantiate(animHammer)
                    newAnimHammer.parent = animHammer.parent;newAnimHammer.x=0;newAnimHammer.y=0;newAnimHammer.active = true
                    GameKit.SoundManager.playSound("HammersThrow-01")
                }, i * animDelay)
                
                this.scheduleOnce(() => {
                    let cc1 = Math.min(cct + (i + 1)*animStep, need)
                    labelProgress.string = cc1.toString() + " / " + need
                    spProgress.progress = cc1/need
                }, (i + 1) * animDelay + 0.3)
            }
            return animTimes * animDelay + 0.3
        }

        let oldCurrentId = this.currentId
        let oldCurrentCount = this.currentCount
        var showAdd = () => {
            if (oldCurrentId != null && (oldCurrentId !== currentId || (oldCurrentId == currentId && currentCount == currentNeed))) {
                let lastNeed = Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.RaidMaster, oldCurrentId)
                let animCount = lastNeed - oldCurrentCount

                let animTime = _playAnim(animCount, oldCurrentCount, lastNeed)
                this.scheduleOnce(() => {
                    this.playAnim = false
                    oldCurrentId++
                    oldCurrentCount = 0
                    if (oldCurrentId > Game.ActivityManager.Constance.raidMasterMaxId) {
                        this.rewardNewReward = null
                        oldCurrentId=null
                        oldCurrentCount=null
                    } else {
                        let nextGet = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.RaidMasterReward, oldCurrentId)).Contents()[0]
                        let nextLimtGet = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.RaidMasterLimitedReward, oldCurrentId))
                        if (nextLimtGet) nextLimtGet = nextLimtGet.Contents()[0]
                        
                        this.rewardNewReward = nextGet
                        this.rewardNewLimt = nextLimtGet
                    }
                    this.ShowRewardNoAnim(() => {
                    // this.ShowReward(() => {
                        let need = Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.RaidMaster, oldCurrentId)
                        labelProgress.string = "0 / " + need
                        spProgress.progress = 0
                        this.rewardReward = this.rewardNewReward
                        this.rewardLimt = this.rewardNewLimt;
                        //console.log("old:"+this.slotNode.oldTimeLimt+"xxxxxx"+this.preOldTime,"tf"+this.slotNode.oldTimeLimt<this.preOldTime);
                        this.preOldTime = this.userdata.limitedTime||0;
                        
                        showAdd()
                    })
                    
                }, animTime)

            } else if (oldCurrentCount != null && oldCurrentCount !== currentCount) {
                let animCount = currentCount - oldCurrentCount

                let animTime = _playAnim(animCount, oldCurrentCount, currentNeed)
                this.scheduleOnce(() => {
                    this.playAnim = false
                    _showRaidMaster()
                }, animTime)

            } else {
                _showRaidMaster()
            }
        }
        showAdd()

        this.currentCount = currentCount
        this.currentId = currentId

        this.raidMaster.active = true
    },

    showSlotCollect() {
        this.playSlotAllRewardsAni=false
        
        this.userdata = Game.SUserActivity.GetActivityData(this.activityMeta.Id())

        let currentCount = this.userdata.currentCount || 0
        let currentId = this.userdata.currentId || 1
        let currentNeed = Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollect, currentId)
        let currentGet = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollectReward, currentId)).Contents()[0]
        let currentLimtTime = this.userdata.limitedTime||0
        let limtTime = currentLimtTime-GameKit.TimeUtil.getCurrentTime()
        let currentGetLimt =Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollectLimitedReward, currentId));
        if (currentGetLimt) currentGetLimt = currentGetLimt.Contents()[0]

      
        if ((!this.currentId || this.currentId == currentId) && (!this.currentCount || this.currentCount == currentCount) && 
                currentId === Game.ActivityManager.Constance.slotCollectMaxId && currentCount === currentNeed) {
            this.slotCollect.active = false
            return
        }

        let itemHandle = this.slotCollect
        let labelProgress = GameKit.ControllerTable.GetNode(itemHandle, "labelProgressNode").getComponent(cc.Label)
        let spProgress = GameKit.ControllerTable.GetNode(itemHandle, "spProgressNode").getComponent(cc.ProgressBar)
        let spSymbol = GameKit.ControllerTable.GetComponent(itemHandle, "spSymbol", cc.Sprite)
        let animHammer = GameKit.ControllerTable.GetNode(itemHandle, "animHammer")
        let rewardNode = GameKit.ControllerTable.GetNode(this.rewardPanel, "rewardNode").getComponent("ContentModel")
        let labelVipReward = GameKit.ControllerTable.GetNode(this.rewardPanel, "labelVipReward").getComponent(cc.Label)

        let rewardNodeAdd = GameKit.ControllerTable.GetNode(this.rewardPanel, "Spriteconadd").getComponent("ContentModel")
        let addItem = GameKit.ControllerTable.GetNode(itemHandle, "activityAttackMasterAdd")

        this.initReward()
        let symbolId = this.activityMeta.Param().symbolId || this.activityMeta.Param().showSymbolId
        let sp = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.SlotSymbol, symbolId.toString())
        spSymbol.spriteFrame = sp
        animHammer.getComponent(cc.Sprite).spriteFrame = sp

        require("fixedSizeRatio").fitByHeight(spSymbol,50)
        require("fixedSizeRatio").fitByHeight(animHammer)

        /**
         * 2022-3-2
         * qi
         */
        spSymbol.node.targetOff(this)
        spSymbol.node.on("click", () => {
            if (!G.IsMergeTutorialFinished()) return
            if (GamePlay.instance.isBusy()) return
            if(this.activityMeta&&this.activityMeta.SubType() === Meta.ActivityMeta.SubTypes.SlotCollect){
                UIRoot.instance.openChildWindow("ActivitySlotSymbolPreviewWindow", {meta:this.activityMeta,showCallback: (wnd) => {
                }})
            }
            
        },this)
        /** */

        var _showSlotCollect = function() {
            this.ShowAllRewards()
            if (this.part1Anim) {
                this.updateActivity2()
            }
            if (this.currentId == currentId && currentId === Game.ActivityManager.Constance.slotCollectMaxId && currentCount === currentNeed) {
                this.slotCollect.active = false
                this.currentCount = null
                this.currentId = null
                return
            }
            labelProgress.string = currentCount.toString() + " / " + currentNeed
            spProgress.progress = currentCount/currentNeed
            rewardNode.show(currentGet)
            this.rewardReward = currentGet
            rewardNodeAdd.show(currentGetLimt)
            this.rewardLimt = currentGetLimt;
            this.preOldTime = this.userdata.limitedTime||0;
            this.currentAddItem = addItem;

            if(addItem){
                if(!this.addItemCom){
                    let tempAddItem = cc.instantiate(this.activityAdd)
                    tempAddItem.parent = addItem;tempAddItem.x=0;tempAddItem.y=0;tempAddItem.active = true
                    this.addItemCom = tempAddItem.getComponent("ActivityAttackMasterAdd")
                }
                this.addItemCom.setSlotCollectMeta(this.activityMeta)
            }

            

            // console.log(this.currentAllRewards);
        }.bind(this)

        var _playAnim = (animCount, cuCount, need) => {
            this.playAnim = true
            let cct = cuCount

            let animStep = Math.ceil(animCount / 20)
            let animTimes = Math.ceil(animCount/animStep)
            let animDelay = Math.max(0.1, 0.3 - Math.max(0, animCount-5)*0.03)
            for (let i = 0; i < animTimes; i++) {
                this.scheduleOnce(() => {
                    let newAnimHammer = cc.instantiate(animHammer)
                    newAnimHammer.parent = animHammer.parent;newAnimHammer.x=0;newAnimHammer.y=0;newAnimHammer.active = true
                    GameKit.SoundManager.playSound("HammersThrow-01")
                }, i * animDelay)
                
                this.scheduleOnce(() => {
                    let cc1 = Math.min(cct + (i + 1)*animStep, need)
                    labelProgress.string = cc1.toString() + " / " + need
                    spProgress.progress = cc1/need
                }, (i + 1) * animDelay + 0.3)
            }
            return animTimes * animDelay + 0.3
        }

        let oldCurrentId = this.currentId
        let oldCurrentCount = this.currentCount
        var showAdd = () => {
            if (oldCurrentId != null && (oldCurrentId !== currentId || (oldCurrentId == currentId && currentCount == currentNeed))) {
                let lastNeed = Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollect, oldCurrentId)
                let animCount = lastNeed - oldCurrentCount

                let animTime = _playAnim(animCount, oldCurrentCount, lastNeed)
                this.scheduleOnce(() => {
                    this.playAnim = false
                    oldCurrentId++
                    oldCurrentCount = 0
                    // oldCurrentId=Math.min(oldCurrentId,Game.ActivityManager.Constance.slotCollectMaxId)

                    // console.log('====',oldCurrentId);
                    if (oldCurrentId > Game.ActivityManager.Constance.slotCollectMaxId) {
                        this.rewardNewReward = null
                        oldCurrentId=null
                        oldCurrentCount=null
                    } else {
                        let nextGet = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollectReward, oldCurrentId)).Contents()[0]
                        let nextLimtGet = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollectLimitedReward, oldCurrentId))
                        if (nextLimtGet) nextLimtGet = nextLimtGet.Contents()[0]
                       
                        this.rewardNewReward = nextGet
                        this.rewardNewLimt = nextLimtGet

                    }

                    /**
                     * 2022-3-2
                     * qi
                     */
                    this.ShowRewardNoAnim(() => {
                    // this.ShowReward(() => {
                        let need = Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollect, oldCurrentId)
                        labelProgress.string = "0 / " + need
                        spProgress.progress = 0
                        this.rewardReward = this.rewardNewReward
                        this.rewardLimt = this.rewardNewLimt;
                        //console.log("old:"+this.slotNode.oldTimeLimt+"xxxxxx"+this.preOldTime,"tf"+this.slotNode.oldTimeLimt<this.preOldTime);
                        this.preOldTime = this.userdata.limitedTime||0;
                        showAdd()
                    })
                    
                }, animTime)

            } else if (oldCurrentCount != null && oldCurrentCount !== currentCount) {
                let animCount = currentCount - oldCurrentCount
                let animTime = _playAnim(animCount, oldCurrentCount, currentNeed)
                this.scheduleOnce(() => {
                    this.playAnim = false
                    _showSlotCollect()
                }, animTime)
            } else {
                _showSlotCollect()
            }
        }
        showAdd()

        this.currentCount = currentCount
        this.currentId = currentId

        this.slotCollect.active = true
    },

    initReward() {
        let itemHandle = this.rewardPanel
        
        let spReward = GameKit.ControllerTable.GetNode(itemHandle, "spReward")
        let spRewardFx = GameKit.ControllerTable.GetNode(itemHandle, "spRewardFx")
        let spBg = GameKit.ControllerTable.GetNode(itemHandle, "spBg")
        let spDes = GameKit.ControllerTable.GetNode(itemHandle, "spDes")
        let spBtn = GameKit.ControllerTable.GetNode(itemHandle, "spBtn")
        let vipNode = GameKit.ControllerTable.GetNode(itemHandle, "vipNode")
        let labelVipReward = GameKit.ControllerTable.GetNode(itemHandle, "labelVipReward").getComponent(cc.Label)

        let spRewardadd = GameKit.ControllerTable.GetNode(itemHandle, "Spriteconadd")

        spReward.active = true
        spReward.x = RewardNodePos.x;spReward.y = RewardNodePos.y;spReward.scaleX = RewardNodePos.scaleX;spReward.scaleY = RewardNodePos.scaleY;
        spRewardFx.active = false
        spRewardadd.active = false
        spBg.active = false
        spDes.active = false
        spBtn.active = false
        vipNode.active = false
        labelVipReward.string = ""
        this.rewardPanel.active = true
    },

    stayReward() {
        if (!this.activityMeta) return

        this.userdata = Game.SUserActivity.GetActivityData(this.activityMeta.Id()) || {}
        let currentId = this.userdata.currentId || 1
        let currentCount = this.userdata.currentCount || 0
        
        this.oldAp = Game.SUser.Ap()
        this.oldCoin = Game.SUser.Coin()

        if (this.currentId != null && this.currentId !== currentId) {
            let rewards = []
            let oldCurrentId = this.currentId
            let currentNeed = Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollect, oldCurrentId)
            while (oldCurrentId < currentId || (oldCurrentId == currentId && oldCurrentId === Game.ActivityManager.Constance.slotCollectMaxId && currentCount == currentNeed)) {
                let typeStr;
                let typeLimtStr;
                switch(this.activityMeta.SubType()){
                    case Meta.ActivityMeta.SubTypes.AttackMaster:
                        typeStr = Meta.ActivityParamsMeta.Types.AttackMasterReward;
                        typeLimtStr = Meta.ActivityParamsMeta.Types.AttackMasterLimitedReward;
                        break;
                    case Meta.ActivityMeta.SubTypes.RaidMaster:
                        typeStr = Meta.ActivityParamsMeta.Types.RaidMasterReward;
                        typeLimtStr = Meta.ActivityParamsMeta.Types.RaidMasterLimitedReward;
                        break;
                    case Meta.ActivityMeta.SubTypes.SlotCollect:
                        typeLimtStr = Meta.ActivityParamsMeta.Types.SlotCollectLimitedReward;
                        typeStr = Meta.ActivityParamsMeta.Types.SlotCollectReward;
                        break;   
                }
                let rewardReward = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(typeStr, oldCurrentId))
                let rewardLimt = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(typeLimtStr, oldCurrentId))
                if(this.slotNode.oldTimeLimt<this.preOldTime){
                    if(rewardLimt&&rewardReward.type==rewardLimt.type){
                        rewardReward.count+=rewardLimt.count;
                    }
                }
                rewards.push(rewardReward)
                oldCurrentId++
                currentNeed = Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollect, oldCurrentId)
                this.preOldTime = this.slotNode.oldTimeLimt + 1
            }
            rewards = Game.Content.Merge(rewards)
            rewards.forEach(rewardReward => {
                let fReward = this.GetAfterVipReward(rewardReward)
                if (fReward.Type() == Game.Content.Types.Ap) {
                    this.oldAp -= fReward.Count()
                    if (GamePlay.instance) GamePlay.instance.slotNode.userinfo.stopApAt(this.oldAp)
                } else if (fReward.Type() == Game.Content.Types.Coin) {
                    this.oldCoin -= fReward.Count()
                    if (GameMainWindow.instance) GameMainWindow.instance.userinfo.changeCoin(this.oldCoin, this.oldCoin, 0)
                }
            })
        }

        if (this.collectRankScore != null) {
            let rewards = [];
            let rankScore = this.collectRankScore;
            let rankSocreAdd = Game.SUserActivity.GetSymbolRankData().rank[Game.SUser.UserId()].score;
            
            let id = 1
            while (1) {
                let ac = Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollectRankPoint,id)
                if (ac == null || ac > rankSocreAdd){
                    break
                }else{
                    if(ac > rankScore && ac <= rankSocreAdd){
                        let me = Game.Content.FromStrings(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollectRankPointReward,id))
                        me.forEach((a)=>{
                            rewards.push(a)
                        })
                    }
                }
                id++
            }
            rewards = Game.Content.Merge(rewards)
            rewards.forEach(rewardReward => {
                let fReward = this.GetAfterVipReward(rewardReward)
                if (fReward.Type() == Game.Content.Types.Ap) {
                    this.oldAp -= fReward.Count()
                    if (GamePlay.instance) GamePlay.instance.slotNode.userinfo.stopApAt(this.oldAp)
                } else if (fReward.Type() == Game.Content.Types.Coin) {
                    this.oldCoin -= fReward.Count()
                    if (GameMainWindow.instance) GameMainWindow.instance.userinfo.changeCoin(this.oldCoin, this.oldCoin, 0)
                }
            })
        }
    },

    ShowReward(callback) {
        let itemHandle = this.rewardPanel
        let spReward = GameKit.ControllerTable.GetNode(itemHandle, "spReward")
        let rewardNode = GameKit.ControllerTable.GetNode(itemHandle, "rewardNode").getComponent("ContentModel")
        let spBg = GameKit.ControllerTable.GetNode(itemHandle, "spBg")
        let spDes = GameKit.ControllerTable.GetNode(itemHandle, "spDes")
        let spBtn = GameKit.ControllerTable.GetNode(itemHandle, "spBtn")
        let spRewardFx = GameKit.ControllerTable.GetNode(itemHandle, "spRewardFx")
        let vipNode = GameKit.ControllerTable.GetNode(itemHandle, "vipNode")
        let labelVipReward = GameKit.ControllerTable.GetNode(itemHandle, "labelVipReward").getComponent(cc.Label)
        let rewardNodeModel = GameKit.ControllerTable.GetNode(this.rewardPanel, "Spriteconadd").getComponent("ContentModel")

        // this.userdata = Game.SUserActivity.GetActivityData(this.activityMeta.Id())
        let currentLimtTime = this.userdata.limitedTime||0
        // let limtTime = currentLimtTime-GameKit.TimeUtil.getCurrentTime()

        // let rewardAdd = GameKit.ControllerTable.GetNode(this.rewardPanel, "Spriteconadd").getComponent("ContentModel")
        let rewardNodeAdd = GameKit.ControllerTable.GetNode(this.rewardPanel, "Spriteconadd")

        
        this.currentAddItem.active = false;
        spBg.active = false
        spDes.active = false
        spBtn.active = false
        vipNode.active = false
        
        
        this.playAnim = true
            
        let spRewardJPos = cc.v2(0, 0)
        if(this.slotNode.oldTimeLimt<this.preOldTime&&this.addItemCom.node.active){
            spRewardJPos.x = -120
            rewardNodeAdd.active = true;
            rewardNodeAdd.scale = 0.001
            rewardNodeModel.show(this.rewardLimt)
            rewardNodeAdd.runAction(cc.sequence(cc.delayTime(0.5), cc.scaleTo(0.3, 1, 1)))
            // rewardNodeAdd.x =  spReward.x+spReward.width//;rewardNodeAdd.setScale(0.5,0.5)
            // rewardNodeAdd.y = spReward.y;
        }
        spReward.runAction(cc.jumpTo(0.7, spRewardJPos.x, spRewardJPos.y, 200, 1))
        spReward.runAction(cc.sequence(cc.scaleTo(0.7, 1, 1), cc.callFunc(() => {
            this.SetVipRewardLabel(labelVipReward, this.rewardReward)
            if (Game.SUserStatus.IsVip() && labelVipReward.string != "") {
                vipNode.active = true
                vipNode.scale = 0.001
                vipNode.runAction(cc.scaleTo(0.2, 1, 1))
            }
            spRewardFx.active = true
            spBg.stopAllActions()
            spBg.active = true
            spBg.opacity = 150
            spDes.stopAllActions()
            spDes.active = true
            spDes.scale = 1
            spBtn.stopAllActions()
            spBtn.active = true
            spBtn.scale = 1
            GameKit.SoundManager.playSound("congratulations_01")
        }, this)))

        this.rewardCallback = callback

    },
    /**
     * 2022-3-2
     * qi
     */
    ShowAllRewards(){
        let itemHandle = this.allRewardPanel
        let spItem = GameKit.ControllerTable.GetNode(itemHandle, "spItem")
        let con = GameKit.ControllerTable.GetNode(itemHandle, "rewardCon")
        let vipCon = GameKit.ControllerTable.GetNode(itemHandle, "vipCon")
        let collectButton = GameKit.ControllerTable.GetNode(itemHandle, "collectButton")
        collectButton.active=true
        con.removeAllChildren()
        vipCon.removeAllChildren()
        if(this.currentAllRewards.length==0)return

        if (GameMainWindow.instance) {
            GameMainWindow.instance.hideUI()
        }

        this.playSlotAllRewardsAni=true

        
        let spBg = GameKit.ControllerTable.GetNode(itemHandle, "spBg")
        let spDes = GameKit.ControllerTable.GetNode(itemHandle, "spDes")
        let spBtn = GameKit.ControllerTable.GetNode(itemHandle, "spBtn")
        let spRewardFx = GameKit.ControllerTable.GetNode(itemHandle, "spRewardFx")
        let vipNode = GameKit.ControllerTable.GetNode(itemHandle, "vipNode")
        // let labelVipReward = GameKit.ControllerTable.GetNode(itemHandle, "labelVipReward").getComponent(cc.Label)
        // let rewardNodeModel = GameKit.ControllerTable.GetNode(this.rewardPanel, "Spriteconadd").getComponent("ContentModel")
        let container=GameKit.ControllerTable.GetNode(itemHandle, "container")
        

        itemHandle.active=true
        if (Game.SUserStatus.IsVip()) {
            vipNode.active=true
            vipCon.active=true
        }else{
            vipNode.active=false
            vipCon.active=false
        }

        this.chestCard=[]
        
        container.width=150*Math.min(this.currentAllRewards.length,4)
        con.width=150*Math.min(this.currentAllRewards.length,4)
        vipCon.width=150*Math.min(this.currentAllRewards.length,4)
        container.width=Math.max(con.width,vipNode.width)
        
        for (let index = 0; index < this.currentAllRewards.length; index++) {
            const content = this.currentAllRewards[index];
            let newSpItem = cc.instantiate(spItem)
            newSpItem.parent = con;newSpItem.active = true
            newSpItem.getComponent("ContentModel").show(content)
            if(content.Type() == Game.Content.Types.CardChest){
                this.chestCard.push(content.Id())
            }

            if (Game.SUserStatus.IsVip()) {
                newSpItem = cc.instantiate(spItem)
                newSpItem.parent = vipCon;newSpItem.active = true
                let fReward = this.GetVipReward(content)
                newSpItem.getComponent("ContentModel").show(fReward)
                if(fReward.Type() == Game.Content.Types.CardChest){
                    this.chestCard.push(fReward.Id())
                }
            }
        }

        console.log(this.chestCard);
    },
    /**
     * 2022-3-2
     * qi
     */
    ShowRewardNoAnim(callback) {
        this.rewardCallback = callback

        if(!this.rewardReward){
            console.log("no rewards");
        }

        this.playSlotAllRewardsAni=true

        
        let itemHandle = this.rewardPanel
        let spReward = GameKit.ControllerTable.GetNode(itemHandle, "spReward")
        let rewardNode = GameKit.ControllerTable.GetNode(itemHandle, "rewardNode").getComponent("ContentModel")
        let spBg = GameKit.ControllerTable.GetNode(itemHandle, "spBg")
        let spDes = GameKit.ControllerTable.GetNode(itemHandle, "spDes")
        let spBtn = GameKit.ControllerTable.GetNode(itemHandle, "spBtn")
        let spRewardFx = GameKit.ControllerTable.GetNode(itemHandle, "spRewardFx")
        let vipNode = GameKit.ControllerTable.GetNode(itemHandle, "vipNode")
        let labelVipReward = GameKit.ControllerTable.GetNode(itemHandle, "labelVipReward").getComponent(cc.Label)
        let rewardNodeModel = GameKit.ControllerTable.GetNode(this.rewardPanel, "Spriteconadd").getComponent("ContentModel")

        // this.userdata = Game.SUserActivity.GetActivityData(this.activityMeta.Id())
        let currentLimtTime = this.userdata.limitedTime||0
        let limtTime = currentLimtTime-GameKit.TimeUtil.getCurrentTime()

        // let rewardAdd = GameKit.ControllerTable.GetNode(this.rewardPanel, "Spriteconadd").getComponent("ContentModel")
        let rewardNodeAdd = GameKit.ControllerTable.GetNode(this.rewardPanel, "Spriteconadd")
        // let rewardNodeAddFx = rewardNodeAdd.getChildByName("")


        this.currentAllRewards.push(Game.Content.FromContent(this.rewardReward))
        if(this.slotNode.oldTimeLimt<this.preOldTime&&this.addItemCom.node.active){
            // &&this.addItemCom.active
            this.currentAllRewards.push(Game.Content.FromContent(this.rewardLimt))
        }


        this.currentAddItem.active = false;
        spBg.active = false
        spDes.active = false
        spBtn.active = false
        vipNode.active = false


        this.playAnim = true
        this.playRewardAnim = true
        spRewardFx.active = true
        let animTime = 0.1

        

        spReward.runAction(cc.sequence(cc.scaleTo(0.3, 0.8, 0.8),cc.callFunc(() => {
            spRewardFx.active = true
        },this),cc.delayTime(0.1),cc.callFunc(() => {
            spRewardFx.active = false
        },this),cc.scaleTo(0.3, 0, 0), cc.callFunc(() => {
            spRewardFx.active = false
            if (!Game.SUserStatus.IsVip() && AppKit.SdkManager.IsNative() && !G.GameConfig.closeVIP && (this.rewardReward.Type() == Game.Content.Types.Ap || this.rewardReward.Type() == Game.Content.Types.Coin)) {
                // spReward.scale = 0.001
                this.ShowVipReward(animTime)
            } else {
                this.ShowNext(animTime)
            }
        }, this)))
        rewardNodeAdd.runAction(cc.scaleTo(0.3, 0, 0))
    },
    
    /**
     * 2022-3-2
     * qi
     */
    GetRewardOk1() {
        if (this.playRewardAnim) return
        if(this.isShowCard)return
        let itemHandle = this.allRewardPanel
        let collectButton = GameKit.ControllerTable.GetNode(itemHandle, "collectButton")
        collectButton.active=false
        // this.scheduleOnce(()=>{
            
        // },0.3)

        // let chest = GameKit.DataCache.GetData("UserCardChest")
        if(this.chestCard&&this.chestCard.length>0){
            if(!require("CardChestOpenWindow").tryShow(GamePlay.instance.slotNode.activityRoot.onCardShowOver,this.chestCard&&this.chestCard.length>0?this.chestCard.shift():null)){
                this.onCardShowComplete()
            }else{
                this.isShowCard=true
            }
        }else{
            this.onCardShowComplete()
        }
    },
    onCardShowComplete(){
        let itemHandle = this.allRewardPanel
        let con = GameKit.ControllerTable.GetNode(itemHandle, "rewardCon")

        con.children.forEach(element => {
            let EnterCloseAnim = element.getComponent("EnterCloseAnim")
            EnterCloseAnim.closeAnim(()=>{
                element.destroy()
            })
        });

        this.scheduleOnce(()=>{
            itemHandle.active=false
        },0.3)

        let apCount=0
        let coinCount=0
        while(this.currentAllRewards.length>0){
            let content=this.currentAllRewards.shift()
            let fReward = this.GetAfterVipReward(content)
            if(fReward.Type() == Game.Content.Types.Ap){
                apCount+=fReward.Count()
            } else if (fReward.Type() == Game.Content.Types.Coin) {
                coinCount+=fReward.Count()
            }
        }

        let animTime = 0.1
        if(apCount>0){
            if (GamePlay.instance) {
                GamePlay.instance.slotNode.showStoreAddSpinAnim(apCount)
                this.oldAp += apCount
                animTime = 1.5
                this.scheduleOnce(() => {
                    if (GamePlay.instance) GamePlay.instance.slotNode.userinfo.stopApAt(this.oldAp)
                }, animTime)
            }
        }

        if(coinCount>0){
            if (GameMainWindow.instance) {
                GameMainWindow.instance.playAddCoinAnim()
                GameMainWindow.instance.scheduleOnce(() => {
                    GameMainWindow.instance.userinfo.changeCoin(this.oldCoin, this.oldCoin + coinCount, 0.8)
                    this.oldCoin += coinCount
                }, 1)
            }
        }
        if (GameMainWindow.instance) {
            GameMainWindow.instance.showUI()
        }

        
        this.isShowCard=false
        this.playSlotAllRewardsAni=false

        this.updateActivity2()
        this.updateActivity3()
    },
    onCardShowOver(){
        let activityRoot=GamePlay.instance.slotNode.activityRoot
        
            activityRoot.scheduleOnce(()=>{
                if(activityRoot.chestCard&&activityRoot.chestCard.length>0){
                    if(!require("CardChestOpenWindow").tryShow(activityRoot.onCardShowOver,activityRoot.chestCard&&activityRoot.chestCard.length>0?activityRoot.chestCard.shift():null)){
                        activityRoot.onCardShowComplete()
                    }
                }else{
                    activityRoot.onCardShowComplete()
                }
                
            },0.1)
    },

    GetRewardOk() {
        if (this.playRewardAnim) return
        let itemHandle = this.rewardPanel
        let spReward = GameKit.ControllerTable.GetNode(itemHandle, "spReward")
        let rewardNode = GameKit.ControllerTable.GetNode(itemHandle, "rewardNode").getComponent("ContentModel")
        let spBg = GameKit.ControllerTable.GetNode(itemHandle, "spBg")
        let spDes = GameKit.ControllerTable.GetNode(itemHandle, "spDes")
        let spBtn = GameKit.ControllerTable.GetNode(itemHandle, "spBtn")
        let spRewardFx = GameKit.ControllerTable.GetNode(itemHandle, "spRewardFx")
        let vipNode = GameKit.ControllerTable.GetNode(itemHandle, "vipNode")
        let labelVipReward = GameKit.ControllerTable.GetNode(itemHandle, "labelVipReward")
        let rewardNodeAdd = GameKit.ControllerTable.GetNode(this.rewardPanel, "Spriteconadd")
        
        this.playAnim = true
        this.playRewardAnim = true
        let animTime = 0.1
        let fReward = this.GetAfterVipReward(this.rewardReward)
        if (fReward.Type() == Game.Content.Types.Ap) {
            if (GamePlay.instance) {
                if(this.slotNode.oldTimeLimt<this.preOldTime){
                    if(this.rewardLimt&&fReward.type==this.rewardLimt.type){
                        fReward.count +=this.rewardLimt.count;
                        //這裏應該考慮VIP加成問題,不受vip影響
                    }
                }
                GamePlay.instance.slotNode.showSpinAddNumAnim(fReward.Count(), true)
                this.oldAp += fReward.Count()
                animTime = 1.5
                this.scheduleOnce(() => {
                    if (GamePlay.instance) GamePlay.instance.slotNode.userinfo.stopApAt(this.oldAp)
                }, animTime)
            }
        } else if (fReward.Type() == Game.Content.Types.Coin) {
            if (GameMainWindow.instance) {
                if(this.slotNode.oldTimeLimt<this.preOldTime){
                    if(this.rewardLimt&&fReward.type==this.rewardLimt.type){
                        fReward.count +=this.rewardLimt.count;
                        //這裏應該考慮VIP加成問題,不受vip影響
                    }
                }
                GameMainWindow.instance.playAddCoinAnim()
                GameMainWindow.instance.scheduleOnce(() => {
                    GameMainWindow.instance.userinfo.changeCoin(this.oldCoin, this.oldCoin + fReward.Count(), 0.8)
                    this.oldCoin += fReward.Count()
                }, 1)
                animTime = 1.5
            }
        }

        spDes.runAction(cc.sequence(cc.scaleTo(0.2, 0.001, 0.001), cc.callFunc(() => {
            spDes.scale = 1
            spDes.active = false
        }, this)))
        spBtn.runAction(cc.sequence(cc.scaleTo(0.2, 0.001, 0.001), cc.callFunc(() => {
            spBtn.scale = 1
            spBtn.active = false
        }, this)))
        if (vipNode.active) {
            vipNode.runAction(cc.sequence(cc.scaleTo(0.2, 0.001, 0.001), cc.callFunc(() => {
                vipNode.scale = 1
                vipNode.active = false
            }, this)))
        }
        spBg.runAction(cc.sequence(cc.fadeTo(0.2, 1), cc.callFunc(() => {
            spBg.opacity = 150
            spBg.active = false
        }, this)))
        spReward.runAction(cc.sequence(cc.scaleTo(0.3, 0.001, 0.001), cc.callFunc(() => {
            spReward.scale = 1
            
            if (!Game.SUserStatus.IsVip() && AppKit.SdkManager.IsNative() && !G.GameConfig.closeVIP && (this.rewardReward.Type() == Game.Content.Types.Ap || this.rewardReward.Type() == Game.Content.Types.Coin)) {
                spReward.scale = 0.001
                this.ShowVipReward(animTime)
            } else {
                this.ShowNext(animTime)
            }

            

        }, this)))
        if (rewardNodeAdd.active) {
            rewardNodeAdd.runAction(cc.sequence(cc.scaleTo(0.3, 0.001, 0.001), cc.callFunc(() => {
                rewardNodeAdd.scale = 1
                rewardNodeAdd.active = false;
            }, this)))
        }
    },
    ShowNext(animTime = 0.1) {
        let itemHandle = this.rewardPanel
        let spReward = GameKit.ControllerTable.GetNode(itemHandle, "spReward")
        let rewardNode = GameKit.ControllerTable.GetNode(itemHandle, "rewardNode").getComponent("ContentModel")
        let spBg = GameKit.ControllerTable.GetNode(itemHandle, "spBg")
        let spDes = GameKit.ControllerTable.GetNode(itemHandle, "spDes")
        let spBtn = GameKit.ControllerTable.GetNode(itemHandle, "spBtn")
        let spRewardFx = GameKit.ControllerTable.GetNode(itemHandle, "spRewardFx")
        let vipNode = GameKit.ControllerTable.GetNode(itemHandle, "vipNode")
        let labelVipReward = GameKit.ControllerTable.GetNode(itemHandle, "labelVipReward").getComponent(cc.Label)

        labelVipReward.string = ""
        if (this.rewardNewReward) {
            spReward.x =0
            rewardNode.show(this.rewardNewReward)
            this.SetVipRewardLabel(labelVipReward, this.rewardNewReward)
        } else {
            this.playRewardAnim = false
            if (this.rewardCallback) this.rewardCallback()
            return
        }

        spReward.scale = 0.001
        
        this.scheduleOnce(() => {
            spReward.runAction(cc.sequence(cc.scaleTo(0.4, 1, 1), cc.delayTime(0), cc.callFunc(() => {
                if (this.rewardNewReward) {
                    spReward.runAction(cc.jumpTo(0.7, RewardNodePos.x, RewardNodePos.y, 200, 1))
                    spReward.runAction(cc.sequence(cc.scaleTo(0.7, RewardNodePos.scaleX, RewardNodePos.scaleY), cc.callFunc(() => {
                        if (this.rewardCallback) this.rewardCallback()
                        this.playAnim = false
                        this.playRewardAnim = false
                        spRewardFx.active = false
                        if(this.addItemCom){
                            this.addItemCom.setIconContent(this.rewardNewLimt )
                        }
                        this.currentAddItem.active = true;
                        require("EnterCloseAnim").playEnter(this.currentAddItem)
                    }, this)))
                }
            }, this)))
            GameKit.SoundManager.playSound("new_reward_added_to_Bar_01")
        }, animTime)
    },

    SetVipRewardLabel(labelVipReward, content) {
        if (!Game.SUserStatus.IsVip()) return

        if (content.Type() == Game.Content.Types.Ap) {
            labelVipReward.string = "+ " + BigNumber.format(Math.floor(content.Count() * G.GameConstance.vipSlotActivityAdd))
        } else if (content.Type() == Game.Content.Types.Coin) {
            labelVipReward.string = "+ " + BigNumber.format(Game.Content.RoundCoin(content.Count() * G.GameConstance.vipSlotActivityAdd))
        } else {
            labelVipReward.string = ""
        }
    },

    GetAfterVipReward(reward) {
        if (!Game.SUserStatus.IsVip()) return reward

        let vipReward = Game.Content.FromContent(reward)
        if (vipReward.Type() == Game.Content.Types.Ap) {
            vipReward.SetCount(vipReward.Count() + Math.floor(vipReward.Count() * G.GameConstance.vipSlotActivityAdd))
        } else if (vipReward.Type() == Game.Content.Types.Coin) {
            vipReward.SetCount(vipReward.Count() + Game.Content.RoundCoin(vipReward.Count() * G.GameConstance.vipSlotActivityAdd))
        }
        return vipReward
    },
    GetVipReward(reward) {
        if (!Game.SUserStatus.IsVip()) return reward

        let vipReward = Game.Content.FromContent(reward)
        if (vipReward.Type() == Game.Content.Types.Ap) {
            vipReward.SetCount(Math.floor(vipReward.Count() * G.GameConstance.vipSlotActivityAdd))
        } else if (vipReward.Type() == Game.Content.Types.Coin) {
            vipReward.SetCount(Game.Content.RoundCoin(vipReward.Count() * G.GameConstance.vipSlotActivityAdd))
        }
        return vipReward
    },

    ShowVipReward(animTime = 0.1) {
        let spReward = GameKit.ControllerTable.GetNode(this.vipRewardPanel, "spReward")
        let rewardNode = GameKit.ControllerTable.GetNode(this.vipRewardPanel, "rewardNode").getComponent("ContentModel")
        let spBg = GameKit.ControllerTable.GetNode(this.vipRewardPanel, "spBg")
        let spDes = GameKit.ControllerTable.GetNode(this.vipRewardPanel, "spDes")
        let spBtn = GameKit.ControllerTable.GetNode(this.vipRewardPanel, "spBtn")
        let spRewardFx = GameKit.ControllerTable.GetNode(this.vipRewardPanel, "spRewardFx")

        this.vipRewardPanel.active = true
        let vipReward = Game.Content.FromContent(this.rewardReward)
        if (vipReward.Type() == Game.Content.Types.Ap) {
            vipReward.SetCount(Math.floor(vipReward.Count() * G.GameConstance.vipSlotActivityAdd))
        } else if (vipReward.Type() == Game.Content.Types.Coin) {
            vipReward.SetCount(Game.Content.RoundCoin(vipReward.Count() * G.GameConstance.vipSlotActivityAdd))
        }
        rewardNode.show(vipReward)
        spReward.x = 0
        spReward.y = 0
        this.vipRewardPanel.active = false

        this.scheduleOnce(() => {
            this.vipRewardPanel.active = true

            spReward.scale = 0.001
            spReward.runAction(cc.scaleTo(0.2, 1, 1))
            spBg.active = true
            spBg.opacity = 1
            spBg.runAction(cc.fadeTo(0.2, 150))
            spDes.active = true
            spDes.scale = 0.001
            spDes.runAction(cc.scaleTo(0.2, 1, 1))
            spBtn.active = true
            spBtn.scale = 0.001
            spBtn.runAction(cc.scaleTo(0.2, 1, 1))
            spRewardFx.active = true
            GameKit.SoundManager.playSound("chest_card")
        }, animTime)
    },

    GetVipOk() {
        let spReward = GameKit.ControllerTable.GetNode(this.vipRewardPanel, "spReward")
        let rewardNode = GameKit.ControllerTable.GetNode(this.vipRewardPanel, "rewardNode").getComponent("ContentModel")
        let spBg = GameKit.ControllerTable.GetNode(this.vipRewardPanel, "spBg")
        let spDes = GameKit.ControllerTable.GetNode(this.vipRewardPanel, "spDes")
        let spBtn = GameKit.ControllerTable.GetNode(this.vipRewardPanel, "spBtn")
        let spRewardFx = GameKit.ControllerTable.GetNode(this.vipRewardPanel, "spRewardFx")

        spRewardFx.active = false
        spDes.runAction(cc.sequence(cc.scaleTo(0.2, 0.001, 0.001), cc.callFunc(() => {
            spDes.scale = 1
            spDes.active = false
        }, this)))
        spBtn.runAction(cc.sequence(cc.scaleTo(0.2, 0.001, 0.001), cc.callFunc(() => {
            spBtn.scale = 1
            spBtn.active = false
        }, this)))
        spBg.runAction(cc.sequence(cc.fadeTo(0.2, 1), cc.callFunc(() => {
            spBg.opacity = 150
            spBg.active = false
        }, this)))

        let dis = GameMainWindow.instance.btnVip.getWorldPosition().addSelf(cc.v2(66, -55)).subSelf(spReward.getWorldPosition())
        spReward.runAction(cc.jumpBy(0.7, dis.x, dis.y, 200, 1))
        spReward.runAction(cc.sequence(cc.scaleTo(0.7, 0.2, 0.2), cc.callFunc(() => {
            spReward.scale = 1

            this.vipRewardPanel.active = false
            this.ShowNext()
        }, this)))
    },
    updateBosstRank(){
        ////////////////////////////////////////以上内容需要修改-收集排行榜和收集活动与公会boss可能冲突/////////////////////////////////////////////////////
       
        let add =SR.SRGuild.BossCount;
        this.animHammerBossRank.getComponent(cc.Sprite).spriteFrame = CommonAssets.instance.bossRankIcon
        require("fixedSizeRatio").fitSpriteInRange(this.animHammerBossRank)
        if (add <= 0) return
        this.bossRankCount.string = "X"+add
        add = add>10?10:add;
        
        var _playAnim = (animCount) => {
            this.playAnim1 = true

            let animStep = Math.ceil(animCount / 20)
            let animTimes = Math.ceil(animCount/animStep)
            let animDelay = Math.max(0.1, 0.3 - Math.max(0, animCount-5)*0.03)

            let posActivityCenter = this.animHammerBossRank.position.add(GameMainWindow.instance.btnGuildSp.node.getWorldPosition().sub(this.animHammerBossRank.getWorldPosition()))
            for (let i = 0; i < animTimes; i++) {
                this.scheduleOnce(() => {
                    let newAnimHammer = cc.instantiate(this.animHammerBossRank)
                    newAnimHammer.parent = this.animHammerBossRank.parent;newAnimHammer.x=this.animHammerBossRank.x;newAnimHammer.y=this.animHammerBossRank.y;newAnimHammer.active = true
                    GameKit.SoundManager.playSound("HammersThrow-01")
                    newAnimHammer.runAction(cc.rotateBy(0.7, 360))
                    newAnimHammer.runAction(cc.scaleTo(0.7, 0.4))
                    newAnimHammer.runAction(cc.fadeTo(0.7, 100).easing(cc.easeIn(3)))
                    newAnimHammer.runAction(cc.jumpTo(0.7, posActivityCenter.x, posActivityCenter.y, 120, 1))
                }, i * animDelay)
            }
            return animTimes * animDelay + 0.3
        }
        ////////////////////////////////////////以上内容需要修改-收集排行榜和收集活动与公会boss可能冲突/////////////////////////////////////////////////////
        this.playAnim1 = true
        
        let EnterCloseAnim = this.bossRankNode.getComponent("EnterCloseAnim")
        if(this.bossRankNode.active==false){
            this.bossRankNode.active = true
            EnterCloseAnim.enterAnim(()=>{
                EnterCloseAnim.closeAnim(()=>{
                    this.bossRankNode.active = false
                    this.scheduleOnce(() => {
                        let animTime = _playAnim(add)
                        this.scheduleOnce(() => {
                            console.log("增加完事了");
                            SR.SRGuild.BossCount = 0
                            this.playAnim1 = false
                        }, animTime)
                    }, 0.2)
                })
            })
        }
    },
    updateCollectRank() {
        if (this.collectRankScore == null) {
            if (!Game.SUserActivity.GetSymbolRankData().activityId || Game.SUserActivity.GetSymbolRankData().activityId != this.scActivityMeta.Id()) {
                this.collectRankScore = 0
            } else {
                this.collectRankScore = Game.SUserActivity.GetSymbolRankData().rank[Game.SUser.UserId()].score
            }
        
            let symbolId = this.scActivityMeta.Param().symbolId || this.scActivityMeta.Param().showSymbolId
            let sp = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.SlotSymbol, symbolId.toString())
            this.animHammerRank.getComponent(cc.Sprite).spriteFrame = sp
            require("fixedSizeRatio").fitSpriteInRange(this.animHammerRank)
            return
        }
       
        let add = Game.SUserActivity.GetSymbolRankData().rank[Game.SUser.UserId()].score - this.collectRankScore
        let oldCollectRankScore = this.collectRankScore;
        if (add <= 0) return
        if(!GameMainWindow.instance)return
        let ActBarNode = GameMainWindow.instance.slotCollectRankActivityBar.children[0];
        let actBarS = ActBarNode.getComponent("ActivityBarNode");
        let oldScore = this.collectRankScore
        this.collectRankScore = Game.SUserActivity.GetSymbolRankData().rank[Game.SUser.UserId()].score

        var _playAnim = (animCount) => {
            this.playAnim = true

            let animStep = Math.ceil(animCount / 20)
            let animTimes = Math.ceil(animCount/animStep)
            let animDelay = Math.max(0.1, 0.3 - Math.max(0, animCount-5)*0.03)

            let posActivityCenter = this.animHammerRank.position.add(GameMainWindow.instance.btnActivityCenter.getWorldPosition().sub(this.animHammerRank.getWorldPosition()))
            for (let i = 0; i < animTimes; i++) {
                this.scheduleOnce(() => {
                    let newAnimHammer = cc.instantiate(this.animHammerRank)
                    newAnimHammer.parent = this.animHammerRank.parent;newAnimHammer.x=this.animHammerRank.x;newAnimHammer.y=this.animHammerRank.y;newAnimHammer.active = true
                    GameKit.SoundManager.playSound("HammersThrow-01")
                    newAnimHammer.runAction(cc.rotateBy(0.7, 360))
                    newAnimHammer.runAction(cc.scaleTo(0.7, 0.4))
                    newAnimHammer.runAction(cc.fadeTo(0.7, 100).easing(cc.easeIn(3)))
                    newAnimHammer.runAction(cc.jumpTo(0.7, posActivityCenter.x, posActivityCenter.y, 120, 1))
                }, i * animDelay)
            }
            return animTimes * animDelay + 0.3
        }

        this.playAnim = true
        this.scheduleOnce(() => {
            let animTime = _playAnim(add)
            this.scheduleOnce(() => {
                if (oldScore == 0) {
                    UIRoot.instance.openChildWindow("ActivitySlotSymbolRankWindow", {showCallback: (wnd) => {
                        this.playAnim = true
                        wnd.addOnCloseFunc(() => {
                            this.playAnim = false
                        })
                        actBarS.playAmin(this.scActivityMeta,oldCollectRankScore, () => {
                        });
                    }})
                } else {
                    actBarS.playAmin(this.scActivityMeta,oldCollectRankScore, () => {
                        this.playAnim = false
                    });
                }
            }, animTime)
        }, 0.2)
    },
});
