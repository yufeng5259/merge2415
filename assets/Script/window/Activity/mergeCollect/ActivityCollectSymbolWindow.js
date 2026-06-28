
cce.Window({

    properties: {
        labelDes: cc.RichText,
        labelProgress: cc.Label,
        spProgress: cc.ProgressBar,
        labelReward: cc.Label,
        labelFinalReward: cc.Label,
        labelTimer: cc.Label,
        reward: require("ContentModel"),
        addItem:require("ActivityAttackMasterAdd"),
        barNode:cc.Node,
        barTiaoNode:cc.Node,
    },

    statics: {
        windowPath: "Activity/normal/ActivityCollectSymbolWindow",

    },

    onShow(showParams) {
        this.meta = showParams.meta
        this.userdata = Game.SUserActivity.GetActivityData(this.meta.Id())||{}
        
        let currentCount = this.userdata.currentCount || 0
        let currentId = this.userdata.currentId || 1
        let currentNeed = Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.AttackMaster, currentId)
        let currentGet = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.AttackMasterReward, currentId))
        //let maxGet = Meta.MetaManager.GetMeta(Meta.MetaType.ActivityAttackMasterGet, Game.SUserVillage.MapId()).GetCoin(Game.ActivityManager.Constance.attackMasterMaxId)
        let currentGetLimt =Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.AttackMasterLimitedReward, currentId));
        let currentLimtTime = this.userdata.limitedTime||0
        let limtTime = currentLimtTime-GameKit.TimeUtil.getCurrentTime()

        this.labelDes.string = String.format(GameKit.i18n.t("ActivityAttackMasterDes"), currentNeed, currentGet.ColorCode() + BigNumber.format(currentGet.Contents()[0].Count()), currentGet.Name())
        this.labelProgress.string = currentCount.toString() + "/" + currentNeed
        this.spProgress.progress = currentCount/currentNeed
        this.reward.show(currentGet)
        if(currentGetLimt&&limtTime>0){
            this.barNode.x = 0;
            this.addItem.setAttackMeta(this.meta)
        }else{
            this.barNode.x = 45;
            // this.barNode.x = 0;
            this.addItem.setAttackMeta(this.meta)
        }
        
        //this.labelFinalReward.string = String.format(GameKit.i18n.t("ActivityAttackMasterFinal2"), BigNumber.format(maxGet))
        
        this.leftTime = 0
        this.update(0)
    },

    update() {
        if (this.leftTime != null) {

            let currentTime = GameKit.TimeUtil.getCurrentTime()
            this.leftTime = 0
            
            this.leftTime = 1//this.meta.EndTime() - currentTime

            this.labelTimer.string = String.format(GameKit.i18n.t("ActivityAttackMasterTimeleft"), GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, false))

            if (this.leftTime <= 0) {
                this.leftTime = null
            }
        }
    },

    close_window() {
        this.closeAnim()
    },

    callGo() {
        this.closeAnim(() => { GamePlay.instance.changeScene(GamePlay.Scenes.Slot) })
    }
});