
cc.Class({
    extends: cc.Component,

    properties: {
        icon: cc.Sprite,
        count: cc.Label,
        countBignum: cc.Label,
        countX: cc.Label,
        countXX: cc.Label,
        countWithColor: cc.Label,
        labelName: cc.Label,
        desc: cc.Label,
        infoBtn: cc.Node,
        oneUseName: false, //如果只有一个 显示名称
        oneHide: false, //如果只有一个 隐藏
    },

    show (content,params) {
        if (!content) return
        this.content = content.Contents()[0]
        if (!this.content) return
        this.params = params;

        if(this.infoBtn){
            this.infoBtn.active=false;
        }
        
        if (this.icon) {
            this.icon.node.off(cc.Node.EventType.TOUCH_END)
            this.content.Icon(this.icon, () => {
                if (this.noCountGray && this.content.Count() <= 0) {
                    require("SpriteGray").SetGray(this.icon, true)
                } else if (this.noCountGray) {
                    require("SpriteGray").SetGray(this.icon, false)
                } 
            })
            if (this.content.Type() == Game.Content.Types.RandomPack) {
                if(this.infoBtn){
                    this.infoBtn.active=true;
                }
                
                this.icon.node.on(cc.Node.EventType.TOUCH_END, (e) => {
                    
                    let window = CCTools.getComponentInParent(this.node, "UIWindow")||this.node.parent
                    if(!window)return
                    let windowBg = null
                    if (window) {
                        windowBg = window.node
                        let ecas = windowBg.getComponentsInChildren("EnterCloseAnim")
                        for (let i = 0; i < ecas.length; i++) {
                            if (ecas[i].node.name != "sprite - model") {
                                windowBg = ecas[i].node
                                break
                            }
                        }
                    }
                    
                    
                    let parent = UIRoot.instance.node
                    let dpos = parent.convertToNodeSpaceAR(this.icon.node.convertToWorldSpaceAR(cc.Vec2.ZERO))
                    require("RandomChestPanel").Show(this.content.Id(), {parent:parent, pos:dpos, height:this.icon.node.height})
                    e.stopPropagation()
                }, this)
            }else if(this.content.Type() == Game.Content.Types.Gift){
                if(this.infoBtn){
                    this.infoBtn.active=true;
                }
                this.icon.node.on(cc.Node.EventType.TOUCH_END, (e) => {
                    let window = CCTools.getComponentInParent(this.node, "UIWindow")
                    if(!window)return
                    let windowBg = null
                    if (window) {
                        windowBg = window.node
                        let ecas = windowBg.getComponentsInChildren("EnterCloseAnim")
                        for (let i = 0; i < ecas.length; i++) {
                            if (ecas[i].node.name != "sprite - model") {
                                windowBg = ecas[i].node
                                break
                            }
                        }
                    }
                    let parent = this.randomPackParent||windowBg||this.icon.node.parent
                    let dpos = parent.convertToNodeSpaceAR(this.icon.node.convertToWorldSpaceAR(cc.Vec2.ZERO))
                    require("GiftContentDesWindow").Show(this.content, {parent:parent, pos:dpos, height:this.icon.node.height})
                    e.stopPropagation()
                }, this)
            }else if(this.content.Type() == Game.Content.Types.CardChest){
                if(this.content.Id()==14||this.content.Id()==15){
                    if(this.infoBtn){
                        this.infoBtn.active=true;
                    }
                    this.icon.node.on(cc.Node.EventType.TOUCH_END, (e) => {
                        let window = CCTools.getComponentInParent(this.node, "UIWindow")
                        if(!window)return
                        let windowBg = null
                        if (window) {
                            windowBg = window.node
                            let ecas = windowBg.getComponentsInChildren("EnterCloseAnim")
                            for (let i = 0; i < ecas.length; i++) {
                                if (ecas[i].node.name != "sprite - model") {
                                    windowBg = ecas[i].node
                                    break
                                }
                            }
                        }
                        let parent = this.randomPackParent||windowBg||this.icon.node.parent
                        let dpos = parent.convertToNodeSpaceAR(this.icon.node.convertToWorldSpaceAR(cc.Vec2.ZERO))
                        require("LimitCardDesWindow").Show(this.content, {parent:parent, pos:dpos, height:this.icon.node.height})
                        e.stopPropagation()
                    }, this)
                }
            }else if(this.content.Type() == Game.Content.Types.MergeIcon){
                let infoBtnParams=(params&&params.infoBtnParams)||{};
                if(this.infoBtn&&infoBtnParams.showInfoBtn){
                    this.infoBtn.active=(infoBtnParams.showInfoBtn)
                }
                if(this.infoBtn&&infoBtnParams.canTouch&&this.infoBtn.active){
                    this.infoBtn.off(cc.Node.EventType.TOUCH_END)
                    this.infoBtn.on(cc.Node.EventType.TOUCH_END, (e) => {
                        // UIRoot.instance.openChildWindow("MergeTypeWindow", { mergeId: this.content.Id() })
                        if(infoBtnParams.callback){
                            infoBtnParams.callback({ content: this.content,contentModel:this })
                        }
                        e.stopPropagation()
                    }, this)
                }
                let iconParams=(params&&params.iconParams)||{};
                if(iconParams.dontTouch==true){
                    //不监听点击事件
                    
                }else{
                    this.icon.node.on(cc.Node.EventType.TOUCH_END, (e) => {
                        //如果infoBtn存在且active，或者forceTouch为true，则打开合并窗口
                        if(iconParams.forceTouch==false){
                            return;
                        }else{
                            if(!iconParams.onlyCallback&&((this.infoBtn&&this.infoBtn.active)||iconParams.forceTouch==true)){
                                UIRoot.instance.openChildWindow("MergeTypeWindow", { mergeId: this.content.Id() })
                            }
                        }
                        
                        if(iconParams.callback){
                            //如果有cb时则不调用，是通过infobtn调用
                            iconParams.callback({ content: this.content,contentModel:this })
                        }
                        e.stopPropagation()
                    }, this)
                }
                
            }
        }
        if (this.count) {
            this.count.string = GameKit.StringUtil.formatNumber(this.content.Count())
            if (this.oneUseName && this.content.Count() == 1) this.count.string = this.content.Name()
            if (this.oneHide && this.content.Count() == 1) this.count.string = ""
            if(this.content.Type() == Game.Content.Types.Gift){
                this.count.string = (this.content.Count()*5+"min")
            }
        }
        if (this.countXX) {
            this.countXX.string = GameKit.StringUtil.formatNumber(this.content.Count())
            if (this.oneUseName && this.content.Count() == 1) this.countXX.string = this.content.Name()
            if (this.oneHide && this.content.Count() == 1) this.countXX.string = ""
            if(this.content.Type() == Game.Content.Types.Coin){
                this.countXX.string = this.content.Count()+"/"+Game.SUser.Coin();
            }
        }
        if (this.countBignum) {
            this.countBignum.string = BigNumber.format(this.content.Count())
            if (this.oneUseName && this.content.Count() == 1) this.countBignum.string = this.content.Name()
            if (this.oneHide && this.content.Count() == 1) this.countBignum.string = ""
            if(this.content.Type() == Game.Content.Types.Gift){
                this.countBignum.string = (this.content.Count()*5+"min")
            }
        }
        if (this.countX) {
            this.countX.string = GameKit.i18n.t("multiplyx") + BigNumber.format(this.content.Count())
            if (this.oneUseName && this.content.Count() == 1) this.countX.string = this.content.Name()
            if (this.oneHide && this.content.Count() == 1) this.countX.string = ""
        }
        if (this.countWithColor) {
            let color = this.content.ColorCode().match(/#(......)/)[1]
            color = cc.color(parseInt("0x"+color.substring(0,2)), parseInt("0x"+color.substring(2,4)), parseInt("0x"+color.substring(4,6)))
            if (!this.countWithColor.getComponent("LabelTwoColor")) {
                this.countWithColor.addComponent("LabelTwoColor")
                this.countWithColor.getComponent("LabelTwoColor").offset = 0.15
            }
            this.countWithColor.getComponent("LabelTwoColor").colorTo = color
            this.countWithColor.string = BigNumber.format(this.content.Count())
            if(this.content.Type() == Game.Content.Types.Gift){
                this.countWithColor.string = (this.content.Count()*5+"min")
            }
            if (this.oneUseName && this.content.Count() == 1) this.countWithColor.string = this.content.Name()
            if (this.oneHide && this.content.Count() == 1) this.countWithColor.string = ""
        }
        if (this.labelName) {
            this.labelName.string = this.content.Name()
        }
        if (this.desc) {
            this.desc.string = this.content.Desc()
        }
    },

    onClose() {
        cce.releaseSpriteFrame(this.icon)
        this.icon.getComponentsInChildren("CardModel").forEach(x => x.onClose())
    },

    clear() {
        if (this.icon) {
            this.icon.spriteFrame = null
        }
        if (this.count) {
            this.count.string = ""
        }
        if (this.countBignum) {
            this.countBignum.string = ""
        }
        if (this.countX) {
            this.countX.string = ""
        }
        if (this.countWithColor) {
            this.countWithColor.string = ""
        }
        if (this.labelName) {
            this.labelName.string = ""
        }
        if (this.desc) {
            this.desc.string = ""
        }
        this.icon.node.targetOff(this);
    },

    //是否数量为0时 图标变灰
    setNoCountGray(enable) {
        this.noCountGray = enable
        if (this.noCountGray && this.content && this.content.Count() <= 0) {
            require("SpriteGray").SetGray(this.icon, true)
        } else if (this.noCountGray) {
            require("SpriteGray").SetGray(this.icon, false)
        } 
    }
});
