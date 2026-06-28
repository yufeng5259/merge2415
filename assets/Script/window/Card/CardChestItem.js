const { default: TimeUtil } = require("../../GameKit/TimeUtil");
var items =
{
    1:7,
    2:8,
    3:2,
}
var changeNum = {
    1:100,
    2:200,
    3:400
}
cc.Class({
    extends: cc.Component,

    properties: {
        //箱子图标
        itemIcon: cc.Sprite,
        //重置
        reset:cc.Node,
        resetLabel:cc.Label,
        //兑换
        change:cc.Node,
        changeLabel:cc.Label,
        //倒计时
        countDown:cc.Node,
        countDown_label: cc.Label,
        //锁定
        UnLock: cc.Node,
        UnLockLabel : cc.Label,
        UnLockIcon: cc.Sprite,

    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    start(){
    },
    //
    onShow(id,icon,params) {
        this.time = params["time"][id]
        this.ID = id
        this.Icon = icon        
        this.itemIcon.spriteFrame = this.Icon        
        this.changeCount = params["reset"][id]
        require("fixedSizeRatio").fitByHeight(this.Icon)        
        this.CardPrice_meta = Meta.MetaManager.GetMeta(Meta.MetaType.ShopCardPrice, this.ID)
        this.isChange = params["buy"][id]// Game.SUserCard.starChangeCanBuy(this.ID) 
        //需要数量，开放等级,刷新消耗
        this.changeNum = changeNum[id]
        this.changeLabel.string = this.changeNum     
        this.updatePanel()
        //info展示
        this.itemIcon.getComponent("ContentModel").show(new Game.Content(Game.Content.Types.RandomPack,items[this.ID], 1))
        this.Icon = this.itemIcon.spriteFrame
    },

    //重置
    onReset()
    {
        // let buildOk = function(res) {
        //     this.isChange = res["buy"][this.ID]
        //     this.onRefresh()
        // }.bind(this)

        // if(Game.SUser.Coin() < this.CardPrice_meta.PriceStarChest(this.ID)) return        
        // let req = SR.SRCard.changeStarRefresh(this.ID,this.CardPrice_meta.PriceStarChest(this.ID)*(4-this.changeCount))
        // req.SetCallBack(function(res){          
        //     buildOk(res)
        // })
        // req.Send()
    },

    //兑换
    onChange()
    {
        UIRoot.instance.openChildWindow("CardTradeWindow",{id : this.ID ,changeNum :this.changeNum,icon : this.Icon})
        UIRoot.instance.closeChildWindow("CardChangeWindow")

    },

    updatePanel() {        
        // if(Game.SUserVillage.MapId() < this.enabled) {
        //     this.UnLock.node.active = true 
        //     this.UnLockIcon.node.active = true
        //     this.UnLockLabel.string = String.format(GameKit.i18n.t("CardChangeWindowLouckButton"),this.enabled)
        //     this.change.node.active = false
        //     this.reset.node.active = false
        //     this.countDown.node.active = false
        //     return
        // }
        // else
        // {
        //     this.UnLock.node.active = false
        //     this.UnLockIcon.node.active = false
        //     this.onRefresh()
        // }    
        this.UnLock.node.active = false
        this.UnLockIcon.node.active = false
        this.onRefresh()    
    },

    // 刷新条件
    onRefresh(){
        //判定是否能够兑换
        this.change.node.active = true;//this.isChange
        this.reset.node.active = false//!this.isChange
        this.countDown.node.active = false//!this.isChange
        this.countDown_label.node.active = false//!this.isChange
        this.resetLabel.string = "" //+ BigNumber.format(this.CardPrice_meta.PriceStarChest(this.ID)*(4-this.changeCount))
        //this.resetLabel.string = "" + BigNumber.format(this.CardPrice_meta.PriceStarChest(this.ID))
        // if(!this.isChange){
        //     //不能兑换显示半透明锁
        //     this.itemIcon.node.opacity = 150;
        //     this.UnLockIcon.node.active = true
        //     this.countDown.node.active = true
        //     this.countDown_label.node.active = true

        //     //剩余次数
        //     if(this.changeCount <= 0){
        //         this.change.node.active = true
        //         this.reset.node.active = false
        //         this.change.getComponent(cc.Button).interactable = false
        //     }
        //     this.leftTime = 0
        //     this.update(0)
        // }
        // else{            
        //     this.itemIcon.node.opacity = 255;
        //     this.change.getComponent(cc.Button).interactable = true
        //     this.reset.node.active = false
        //     this.UnLockIcon.node.active = false
        // }
        this.itemIcon.node.opacity = 255;
        this.change.getComponent(cc.Button).interactable = true
        this.reset.node.active = false
        this.UnLockIcon.node.active = false
    },

    update() {
        // if (this.leftTime != null) {
        //     let currentTime = GameKit.TimeUtil.getCurrentTime()            
        //     this.leftTime = 24*3600+this.time - currentTime
        //     this.countDown_label.string = "" + GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, true)
        //     if (this.leftTime <= 0) {
        //         this.leftTime = null
        //     }
        // }
    },

});
