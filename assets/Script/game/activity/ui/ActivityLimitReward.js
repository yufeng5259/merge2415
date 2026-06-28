cc.Class({
    extends: cc.Component,

    properties: {
        timeLbl:cc.Label,
    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    start () {
        
    },
    hideNode(){
        this.ifUpdate=false
        this.node.active =false;
    },
    setIconContent(currentGet){
        if (!this.meta) return
        this.userdata = Game.SUserActivity.GetActivityData(this.meta.Id())||{}
        this.currentLimtTime = this.userdata.limitedTime||0;
        
        if (currentGet&&this.timeLbl&&this.currentLimtTime>0) {
            this.node.active =true;
            this.leftTime = 0
            this.update(0)
        }else{
            this.closeWindow();
        }
    },
    setSlotCollectMeta(meta,id,cb=null) {
        
        this.meta = meta;
        this.userdata = Game.SUserActivity.GetActivityData(this.meta.Id())
        let currentId = this.userdata.currentId || 1
        this.ifUpdate=false

        let limitTime=Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.SlotCollectLimitedTime, id)
        if(id==currentId){
            this.cb=cb
            this.timeLbl.string = GameKit.TimeUtil.FormatRemainTimeSimple(limitTime, false)
            this.currentLimtTime = this.userdata.limitedTime||0;
            let currentTime = GameKit.TimeUtil.getCurrentTime()
            this.leftTime = this.currentLimtTime-currentTime;
            if(this.leftTime>0){
                this.timeLbl.string = GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, false)
                this.ifUpdate=true
            }else{
                this.closeWindow();
            }
        }else{
            this.timeLbl.string = GameKit.TimeUtil.FormatRemainTimeSimple(limitTime, false)
        }
    },
    update (dt) {
        if(!this.ifUpdate)return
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
        // this.hideNode();
        this.ifUpdate=false
        this.timeLbl.string = GameKit.TimeUtil.FormatRemainTimeSimple(0, false)
        this.leftTime = null;
        //this.meta = null;
        this.currentLimtTime = 0

        if(this.cb){
            let EnterCloseAnim = this.getComponent("EnterCloseAnim")
            EnterCloseAnim.closeAnim(()=>{
                this.scheduleOnce(() => {
                    if(this.cb)this.cb()
                }, 0.1)
            })
        }
    },
});
