//用户信息 通用设置模版

var UserInfoModel = cc.Class({
    extends: cc.Component,


    ctor(){
        this.currentShowAp = 0
    },

    updateShowAp(){

    },

    properties: {
        avatarNode:cc.Node,         //头像节点
        avatarSprite: {             //头像
            default: null,
            type: cc.Sprite,
        },
        labelName: {                //名字
            default: null,
            type: cc.Label,
        },
        labelLevel: cc.Label,        //等级
        expProgress:cc.ProgressBar,  //经验进度条

        labelAp: cc.Label,          // AP
        spriteApFull: cc.Sprite,    // 体力条
        labelApFull: cc.Label,      // AP/APMax
        labelApRemain: cc.Label,    // AP恢复时间
        energyFullAnim: require('EnergyFullAnim'),

        btnApAdd: cc.Button,        //获得体力按钮

        labelCoin: cc.Label,        //金币
        btnCoinAdd: cc.Button,      //获得金币按钮
        spriteCoin: cc.Sprite,      //金币图标

        cashLabel: cc.Label,        //现金/钻石
        btnCashAdd: cc.Button,      //获得现金/钻石按钮

        labelStar: cc.Label,        //星星

        shields:   [cc.Node],       // 护盾

        spVip: cc.Node,             //vip
    },

    // use this for initialization
    onLoad: function () {

    },

    show (User) {
        if (User == null) return
        
        this.User = User

        this.isSelf = User === Game.SUser

        if (this.avatarNode) {
            let icon = GameKit.ControllerTable.GetComponent(this.avatarNode, "icon", cc.Sprite)
            let frame = GameKit.ControllerTable.GetComponent(this.avatarNode, "frame", cc.Sprite)
            UserInfoModel.SetAvatar(icon,frame, this.User)
        }
        if(this.isSelf){
            GameKit.GameEvent.RegisterEvent(GameKit.GameEvent.EventName.UserInfoEvent, this.uuid, function() {
                if (this.avatarNode) {
                    let icon = GameKit.ControllerTable.GetComponent(this.avatarNode, "icon", cc.Sprite)
                    let frame = GameKit.ControllerTable.GetComponent(this.avatarNode, "frame", cc.Sprite)
                    UserInfoModel.SetAvatar(icon,frame, this.User)
                }
                if (this.labelName) {
                    this.labelName.string = this.User.Name()
                }
                if (this.labelLevel) {
                    this.labelLevel.string = this.User.Level().toString()
                }
                if (this.expProgress) {
                    let levelExp = Meta.MetaManager.GetMeta(Meta.MetaType.Level, this.User.Level()).Exp()
                    this.expProgress.progress = this.User.Exp() / levelExp
                }
            }.bind(this))
            if(this.avatarSprite){
                this.avatarSprite.node.on(cc.Node.EventType.TOUCH_END, () => {
                    UIRoot.instance.openChildWindow("AvatarWindow", {user: this.User})
                })
            }
            
        }
        if (this.labelName) {
            this.labelName.string = this.User.Name()
        }
        if (this.labelLevel) {
            this.labelLevel.string = this.User.Level().toString()
        }
        if (this.expProgress) {
            let levelExp = Meta.MetaManager.GetMeta(Meta.MetaType.Level, this.User.Level()).Exp()
            this.expProgress.progress = this.User.Exp() / levelExp
        }
        
        if (this.genderMale) this.genderMale.active = User.Gender() === Game.User.Genders.Male
        if (this.genderFemale) this.genderFemale.active = User.Gender() === Game.User.Genders.genderFemale

        this.setAp()
        
        this.setCoin()

        this.setCash()

        this.setStar()

        this.setShield()

        this.setVip()
    },

    // called every frame
    update: function (dt) {
        let cTime = GameKit.TimeUtil.getCurrentTime()
        let _t = this.lastUpdateTime ? cTime - this.lastUpdateTime : dt
        this.lastUpdateTime = cTime
        
        this.updateAp(_t)
    },

    onClose() {
        this.closeCoin()
        this.closeAp()
        //this.closeStar()
        this.closeShield()
        this.closeVip()
    },

    onDisable() {
        this.hiden = true
    },

    onEnable() {
        if (this.hiden) {
            if (this.labelAp || this.labelApFull || this.labelApRemain || this.spriteApFull) {
                this._setAp()
            }
        }
    },

    //AP
    setAp() {
        if ((this.labelAp || this.labelApFull || this.labelApRemain || this.spriteApFull) && this.isSelf) {
            this._setAp()
            GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.ApEvent, this.uuid, function() {
                this._setAp()
            }.bind(this))
        }
    },

    _setAp() {
        if (!this.User) return
        this.apStop = false
        if (this.isSelf && Game.SUser && Game.SUser.GetFullApTime) {
            Game.SUser.GetFullApTime()
        } else if (this.User.UpdateApTime) {
            this.User.UpdateApTime()
        }
        let apNum = this.User.Ap()
        this.setApWithNum(apNum)        
    },

    setCash() {
        this.updateCash()
        if (this.cashLabel && this.isSelf) {
            GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.CashEvent, this.uuid, function() {
                this.updateCash()
            }.bind(this))
        }
        if (this.btnCashAdd && this.isSelf) {
            this.btnCashAdd.node.on('click', function() {
                if (GamePlay.instance.isBusy()) return
                UIRoot.instance.openChildWindow("ShopWindow", {showCash: true})
            }, this);
        }
    },
    updateCash() {
        if (this.cashLabel) this.cashLabel.string = this.User.Cash()
    },

    getApRuntimeConfig(){
        if (this.User && this.User.GetApRuntimeConfig) {
            return this.User.GetApRuntimeConfig()
        }
        let apMax = G.GameConstance.apMax
        let apRecoverSpins = G.GameConstance.apRecoverSpins
        if (Game.SUserStatus.IsVip()) {
            apMax = G.GameConstance.vipApMax
            apRecoverSpins = G.GameConstance.vipApRecoverSpins
        }
        let HugeSpinsMeta = Game.ActivityManager.GetActiveOtherActivityByType(Meta.ActivityMeta.SubTypes.HugeSpins)
        if (HugeSpinsMeta) {
            apMax += HugeSpinsMeta.Param().spinMaxAdd
        }
        return {
            apMax: apMax,
            apRecoverSpins: apRecoverSpins
        }
    },

    setApWithNum(apNum){
        let apRuntime = this.getApRuntimeConfig()
        let apMax = apRuntime.apMax
        let apRecoverSpins = apRuntime.apRecoverSpins

        this.apRemainTime = G.GameConstance.apRecover - (this.User.ApRecover() + GameKit.TimeUtil.getCurrentTime() - 1 - this.User.ApRecoverLast())
        var ap = isFinite(Number(apNum)) ? Number(apNum) : 0
        var maxAp = isFinite(Number(apMax)) ? parseInt(apMax) : 0
        if (this.labelAp) this.labelAp.string = ap.toString()
        if (this.labelApFull) this.labelApFull.string = Math.clamp(ap, 0, maxAp).toString() + " / " + apMax

        if (this.spriteApFull) this.spriteApFull.fillRange = Math.clamp(ap / maxAp, 0, 1)
        if (this.labelApRemain) {
            if(ap < maxAp){
                //this.labelApRemain.string = String.format(GameKit.i18n.t("ApRecoverIn"), apRecoverSpins, GameKit.TimeUtil.FormatRemainTimeSimple(this.apRemainTime))
            
                this.labelApRemain.string = GameKit.TimeUtil.FormatRemainTimeSimple(this.apRemainTime)//String.format(GameKit.i18n.t("ApRecoverIn"), apRecoverSpins, GameKit.TimeUtil.FormatRemainTimeSimple(this.apRemainTime))
            }else if(ap == maxAp){
                this.labelApRemain.string = GameKit.i18n.t("ApFull")
            }else if(ap > maxAp){
                this.labelApRemain.string = String.format(GameKit.i18n.t("ApPlus"), ap - maxAp)
            }
        }
    },

    stopApAt(ap){
        this.apStop = true
        this.showAp = ap
        this.setApWithNum(ap)        
    },

    playApAnim(cb){
        var self = this
        self.energyFullAnim.play(function(){
            self.apStop = false
            self._setAp()
            if(cb != null){
                cb()
            }
        })
    },

    updateAp(dt) {
        if (this.apRemainTime != null) {
            let apRuntime = this.getApRuntimeConfig()
            let apMax = apRuntime.apMax
            let apRecoverSpins = apRuntime.apRecoverSpins
            if(this.apStop){
                if (this.showAp < apMax) {
                    this.apRemainTime -= dt
                    if (this.apRemainTime <= 0) {
                        this.showAp += apRecoverSpins
                        this.setApWithNum(this.showAp)
                    } else {
                        if (this.labelApRemain) this.labelApRemain.string = GameKit.TimeUtil.FormatRemainTimeSimple(this.apRemainTime)//String.format(GameKit.i18n.t("ApRecoverIn"), apRecoverSpins, GameKit.TimeUtil.FormatRemainTimeSimple(this.apRemainTime))
                    }
                }
            }else{
                if (this.User.Ap() < apMax) {
                    this.apRemainTime -= dt
                    if (this.apRemainTime <= 0) {
                        this._setAp()
                        if (SR && SR.SRMerge && SR.SRMerge.SaveLocalMergeSnapshot) {
                            SR.SRMerge.SaveLocalMergeSnapshot("apRecover")
                        }
                    } else {
                        if (this.labelApRemain) this.labelApRemain.string = GameKit.TimeUtil.FormatRemainTimeSimple(this.apRemainTime)//String.format(GameKit.i18n.t("ApRecoverIn"), apRecoverSpins, GameKit.TimeUtil.FormatRemainTimeSimple(this.apRemainTime))
                    }
                }
            }
            
        }
    },

    closeAp() {
        if ((this.labelAp || this.labelApFull || this.labelApRemain || this.spriteApFull) && this.isSelf) {
            GameKit.WebEvent.UnRegisterEvent(GameKit.WebEvent.EventName.ApEvent, this.uuid)
        }
    },

    //Coin
    setCoin() {
        this.updateCoin()
        if (this.labelCoin && this.isSelf) {
            GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.CoinEvent, this.uuid, function() {
                this.updateCoin()
            }.bind(this))
        }
        if (this.btnCoinAdd) {
            this.btnCoinAdd.node.on('click', function() {
                if (GamePlay.instance.isBusy()) return
                UIRoot.instance.openChildWindow("ApNotEnoughDialogWindow")
                //UIRoot.instance.openChildWindow("ShopWindow", {showCoin: true})

                AppKit.LogEventWrap.logEvent("openshop_coin")
            }, this);
        }
    },

    closeCoin() {
        if (this.labelCoin && this.isSelf) {
            GameKit.WebEvent.UnRegisterEvent(GameKit.WebEvent.EventName.CoinEvent, this.uuid)
        }
    },

    updateCoin() {
        if (this.labelCoin) this.labelCoin.string = GameKit.StringUtil.formatNumber(this.User.Coin())
    },

    changeCoin(from, to, duration){
        if (from == to && duration != 0) return
        if(this.labelCoin) {
            if (this.labelCoin.getComponent("NumAnim") == null) {
                let na = this.labelCoin.addComponent("NumAnim")
                na.targetLabel = this.labelCoin
            }
            this.labelCoin.getComponent("NumAnim").playAnim(from, to, duration)
        }
        if (this.spriteCoin && duration > 0) {
            this.spriteCoin.node.runAction(cc.sequence(cc.scaleTo(0.1, 1.2), cc.scaleTo(0.1, 1)).repeatForever())
            this.spriteCoin.node.runAction(cc.sequence(cc.delayTime(duration), cc.callFunc(() => {
                this.spriteCoin.node.stopAllActions()
                this.spriteCoin.node.runAction(cc.scaleTo(0.1, 1))
            }, this)))
        }
    },
    

    //Star
    setStar() {
        this.updateStar()
        /*if (this.labelStar && this.isSelf) {
            GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.StarEvent, this.uuid, function() {
                this.updateStar()
            }.bind(this))
        }*/
    },

    closeStar() {
        /*if (this.labelStar && this.isSelf) {
            GameKit.WebEvent.UnRegisterEvent(GameKit.WebEvent.EventName.StarEvent, this.uuid)
        }*/
    },

    updateStar() {
        if (this.labelStar) this.labelStar.string = this.User.Star().toString()
    },

    setShield(){
        this.updateShield()
        if (this.shields.length > 0  && this.isSelf){
            GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.ShieldEvent, this.uuid, function(){
                this.updateShield()
            }.bind(this))
        }
    },

    closeShield(){
        if(this.shields.length > 0  && this.isSelf){
            GameKit.WebEvent.UnRegisterEvent(GameKit.WebEvent.EventName.ShieldEvent, this.uuid)
        }
    },

    updateShield(){
        if(this.shields.length > 0 && this.isSelf){
            for(var i = 0; i < this.shields.length; i++){
                if(i < this.User.RawShield()){
                    this.shields[i].active = true
                }else{
                    this.shields[i].active = false
                }
            }
        }
    },

    setShieldWithNum(num){
        if(this.shields.length > 0 && this.isSelf){
            for(var i = 0; i < this.shields.length; i++){
                if(i < num){
                    this.shields[i].active = true
                }else{
                    this.shields[i].active = false
                }
            }
        }
    },

    // 只能增加
    changeShield(from, to, dt = 0.6){
        if(this.shields.length > 0 && this.isSelf){
            for(var i = from; i < to; i++){
                let shield = this.shields[i]
                shield.scaleX = 0
                shield.scaleY = 0
                shield.active = true
                let seq = cc.sequence(cc.delayTime((i-from)*dt + 2), cc.scaleTo(0.2, 1, 1).easing(cc.easeBackOut()))
                shield.runAction(seq)
            }
        }
    },

    setVip() {
        this.updateVip()

        if (this.isSelf) {
            GameKit.GameEvent.RegisterEvent(GameKit.GameEvent.EventName.StatusEvent, this.uuid, function() {
                this.updateVip()
            }.bind(this))
        }
    },
    updateVip() {
        if (this.spVip) this.spVip.active = !!this.User.IsVip()

        if (this.labelName) {
            UserInfoModel.SetName(this.labelName, this.User)
        }
    },
    closeVip() {
        if (this.isSelf) {
            GameKit.GameEvent.UnRegisterEvent(GameKit.GameEvent.EventName.StatusEvent, this.uuid)
        }
    },

    Flush() {
        this.updateCoin()
        this.updateShield()
        this._setAp()
    },
});

UserInfoModel.SetAvatar = function(sprite,frame, User) {
    if (sprite == null) return
    try {
        let avatarArrData = User.Avatar().split(";");
        let avatar = avatarArrData[0]
        let frameName = avatarArrData[1]||"1";
        frame.spriteFrame = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.AvatarFrames, frameName)

        sprite._avatar = avatar
        sprite.spriteFrame = CommonAssets.instance.avatar_default
        if (avatar != null && avatar.length > 0) {
            cce.loaderLoad({url: avatar, type: 'jpg'}, function (err, tex) {
                if (err == null && tex != null && sprite._avatar == tex._rawUrl) {
                    var spriteFrame = new cc.SpriteFrame(tex);
                    if (sprite.node) sprite.spriteFrame = spriteFrame;
                }
            }, true);
        }
    } catch (e) {}
}

UserInfoModel.SetName = function(labelName, User) {
    labelName.string = User.Name()
    if (labelName.node._old_color) labelName.node.color = labelName.node._old_color
    let outline = labelName.getComponent(cc.LabelOutline)
    if (outline && outline._old_color) outline.color = outline._old_color
    if (User.IsVip()) {
        labelName.node._old_color = labelName.node.color
        labelName.node.color = cc.color(255,216,0)
        let outline = labelName.getComponent(cc.LabelOutline)
        if (outline) {
            outline._old_color = outline.color
            outline.color = cc.color(255,255,255)
        }
    }
    labelName.node.active = !labelName.node.active
    labelName.node.active = !labelName.node.active
}

