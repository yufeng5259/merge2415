
cce.Window({

    statics: {
        windowPath: "Card/CardThemeOpenWindow",
    },

    properties: {

    },

    onShow (showParams) {
        console.log("主题卡牌:",showParams.meta.Card_issue());
        this.meta = showParams.meta;
    },

    onClose() {
        
    },

    //update (dt) {},

    callClose() {
        this.closeAnim(() => {
            
        })
    },

    callGo() {
        if (this.childWindowChain) {
            this.clearOnCloseFunc()
            this.childWindowChain.end()
        }
        this.closeAnim()
        UIRoot.instance.openChildWindow("CardAllSetWindow", {Card_issue:this.meta.Card_issue(),showCallback: (wnd) => {
            wnd.addOnCloseFunc(() => {
                
            })
        }})
    },

});
