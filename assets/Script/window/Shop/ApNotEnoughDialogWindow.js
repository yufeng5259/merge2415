
//建筑商店

cce.Window({

    statics: {
        windowPath: "Shop/ApNotEnoughDialogWindow",
    },

    properties: {

        labelAp: cc.Label,
        labelPrice: cc.Label,
    },

    onShow (showParams) {
        
        let req = SR.SRShop.GetCashBuyInfo();
        req.SetCallBack((res)=>{
            console.log("服务器返回数,需要+体力,花费20钻石",res);
            this.labelAp.string = "+" + 100

            this.labelPrice.string = "20"
        })
        req.Send();
        

    },

    onClose() {
        
    },
    callClose() {
        this.closeAnim()
    },

    callBuy() {
        console.log("购买协议");
        
    },

});
