cc.Class({
    extends: cc.Component,

    properties: {
        iconContent:require("ContentModel"),
        timeLbl:cc.Label,
    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    start () {

    },
    hideNode(){
        this.node.active =false;
    },
    setAttackMeta(meta) {
        this.meta = meta;
        this.userdata = Game.SUserActivity.GetActivityData(this.meta.Id())||{}
        // this.userdata = Game.SUserActivity.GetActivityData(220036)
        let currentId = this.userdata.currentId || 1
        let currentGet = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.AttackMasterLimitedReward, currentId))
        
        this.currentLimtTime = this.userdata.limitedTime||0;
       
        
        if (currentGet&&this.timeLbl&&this.currentLimtTime>0) {
            this.iconContent.show(currentGet);
            this.node.active =true;
            this.leftTime = 0
            this.update(0)
        }else{
            this.closeWindow();
        }
    },
    setIconContent(currentGet){
        if (!this.meta) return
        this.userdata = Game.SUserActivity.GetActivityData(this.meta.Id())||{}
        this.currentLimtTime = this.userdata.limitedTime||0;

        this.iconContent.show(currentGet);
        
        if (currentGet&&this.timeLbl&&this.currentLimtTime>0) {
            this.iconContent.show(currentGet);
            this.node.active =true;
            this.leftTime = 0
            this.update(0)
        }else{
            this.closeWindow();
        }
    },
    setRaidMeta(meta) {
        this.meta = meta;//220036
        this.userdata = Game.SUserActivity.GetActivityData(this.meta.Id())||{}
        let currentId = this.userdata.currentId || 1
        let currentGet = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.RaidMasterLimitedReward, currentId))
        
        this.currentLimtTime = this.userdata.limitedTime||0;
        
        
        if (currentGet&&this.timeLbl&&this.currentLimtTime>0) {
            this.iconContent.show(currentGet);
            this.node.active =true;
            this.leftTime = 0
            this.update(0)
        }else{
           this.closeWindow();
        }
    },
    setSlotCollectMeta(meta) {
        this.meta = meta;
        this.userdata = Game.SUserActivity.GetActivityData(this.meta.Id())
        let currentId = this.userdata.currentId || 1
        let currentGet = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollectLimitedReward, currentId))
        
        this.currentLimtTime = this.userdata.limitedTime||0;
        
        
        if (currentGet&&this.timeLbl&&this.currentLimtTime>0) {
            this.iconContent.show(currentGet);
            this.node.active =true;
            this.leftTime = 0
            this.update(0)
        }else{
            this.closeWindow();
        }
    },
    update (dt) {
        if (this.leftTime != null) {

            let currentTime = GameKit.TimeUtil.getCurrentTime()
            this.leftTime = this.currentLimtTime-currentTime;
            this.timeLbl.string = GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, false)

            if (this.leftTime <= 0) {
                
               //console.log("时间到，额外奖励未领");
               this.closeWindow()
            }
        }
    },
    closeWindow(){
        this.hideNode();
        this.leftTime = null;
        //this.meta = null;
        this.currentLimtTime = 0
    },
});
