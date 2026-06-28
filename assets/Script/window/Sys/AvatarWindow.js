var List = require("List");
cce.Window({

    statics: {
        windowPath: "Sys/AvatarWindow",
    },

    properties: {
        nameLabel:cc.Label,
        editNameInput:cc.EditBox,
        idLabel:cc.Label,
        levelLabel:cc.Label,
        expProgress:cc.ProgressBar,
        expProgress1:cc.ProgressBar,
        expLabel:cc.Label,
        giftRewardsLayout:cc.Node,
        avatarNode:cc.Node,
        /** @type {UITabContainer} tab node数组 */
        tab_node_array:require("UITabContainer"),
        list:List,
    },
    onShow(showParams) {
        this.showParams = showParams;
        // this.parseAvatarName(showParams.user.Avatar());

        this.nameLabel.string = showParams.user.Name()
        this.idLabel.string = "ID:"+showParams.user.Id().toString()
        this.levelLabel.string = showParams.user.Level().toString()
        let levelExp = Meta.MetaManager.GetMeta(Meta.MetaType.Level, showParams.user.Level()).Exp()
        this.expProgress.progress = showParams.user.Exp() / levelExp
        this.expProgress1.progress = showParams.user.Exp() / levelExp
        this.expLabel.string = showParams.user.Exp().toString()+"/"+levelExp.toString()
        this.editNameInput.string=""
        this.editNameInput.node.opacity=0;
        this.editNameInput.placeholder = GameKit.i18n.t("EditNickName");

        this.MAX_AVATAR_FRAME_COUNT = 4;
        this.tab_index = 0;

        let avatarArrData = showParams.user.Avatar().split(";");
        let avatarIcon=GameKit.ControllerTable.GetComponent(this.avatarNode, "icon", cc.Sprite)
        let avatarFrame=GameKit.ControllerTable.GetComponent(this.avatarNode, "frame", cc.Sprite)
        this.selectedAvatarFrameName = (avatarArrData.length>1)?avatarArrData[1]:"1";
        this.selectedAvatarName=avatarArrData[0]||"https://cb-cdn.goldaxe.net/coinbeach/icons/2044.jpg";

        avatarFrame.spriteFrame = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.AvatarFrames, this.selectedAvatarFrameName);
        this.SetAvatar(avatarIcon,this.selectedAvatarName);
        // console.log(this.selectedAvatarName);

        this.tab_node_array.onShow((index, tab, first) => {
            console.log(first,"index:",index);
            this.tab_index = index;
            if(index==0){
                this.list.numItems = 20
            }else{
                this.list.numItems = this.MAX_AVATAR_FRAME_COUNT;
            }
            
        }, this.tab_index)

        let showLevelAndReward=()=>{
            let giftRewards = Game.Content.FromStrings(Meta.MetaManager.GetMeta(Meta.MetaType.Level, this.showParams.user.Level()).Rewards())
            this.giftRewardsLayout.children.forEach((child, index) => {
                if(index<giftRewards.length){
                    child.active=true
                    child.getComponent("ContentModel").show(giftRewards[index],{infoBtnParams:{canTouch:false,showInfoBtn:true}})
                    //此处奖励只能看，升级后自动发送奖励
                }else{
                    child.active=false
                }
            })
        }

        showLevelAndReward();
    },
    parseAvatarName(avatarName){
        // this.avatarArrData=["avatarUrl","frameName"];

        
        let avatar = this.showParams.user.Avatar();
        this.avatarArrData = avatar.split(";");
        if(this.avatarArrData.length==1){
            this.avatarArrData[1] = "1";
        }
    },
    onItemRender(node,index){
        // console.log(node,index);
        let avatarSprite = GameKit.ControllerTable.GetComponent(node, "icon", cc.Sprite)
        let avatarFrameSprite = GameKit.ControllerTable.GetComponent(node, "frame", cc.Sprite)
        let selectFrameRect = GameKit.ControllerTable.GetNode(node, "selectFrame")
        let gouSprite = GameKit.ControllerTable.GetComponent(node, "gou", cc.Sprite)
        selectFrameRect.active=false
        gouSprite.node.active=false
        let avatarFrameName = index+1;
        let avatarName=""
        this.SetAvatar(avatarSprite, avatarName);
        if(this.tab_index==0){
            //头像
            //获取头像
            // avatarFrameName="1";
            // avatarFrameSprite.spriteFrame = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.AvatarFrames, avatarFrameName);
           this.SetAvatar(avatarSprite, avatarName);
        }else{
            //头像框
            avatarSprite.spriteFrame = CommonAssets.instance.avatar_default;
            
            if(avatarFrameName==this.selectedAvatarFrameName){
                selectFrameRect.active=true
                gouSprite.node.active=true
            }else{
                selectFrameRectactive=false
                gouSprite.node.active=false
            }
            avatarFrameSprite.spriteFrame = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.AvatarFrames, avatarFrameName);
        }
        node.off(cc.Node.EventType.TOUCH_END)
        node.on(cc.Node.EventType.TOUCH_END, () => {
            if(this.tab_index==0){
                
            }else{
                this.selectedAvatarFrameName = index+1;
                let avatarFrame=GameKit.ControllerTable.GetComponent(this.avatarNode, "frame", cc.Sprite)
                avatarFrame.spriteFrame = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.AvatarFrames, this.selectedAvatarFrameName);
                this.list.updateAll();
            }

        }, this)
    },
    SetAvatar(sprite, avatar) {
        if (sprite == null) return
        try {
            const requestAvatar = avatar || ""
            sprite._avatar = requestAvatar
            sprite.spriteFrame = CommonAssets.instance.avatar_default

            // 只处理网络头像
            if (requestAvatar.length > 0) {
                // 尽量根据 url 自动推断类型，避免写死 jpg 导致解析异常
                cce.loaderLoad({url: requestAvatar, type: 'jpg'}, function (err, tex) {
                    if (err == null && tex != null && sprite._avatar == tex._rawUrl) {
                        var spriteFrame = new cc.SpriteFrame(tex);
                        if (sprite.node) sprite.spriteFrame = spriteFrame;
                    }
                }, true);
            }
        } catch (e) {}
    },
    onEditNameBegin(){
        this.editNameInput.string = this.nameLabel.string;
        this.nameLabel.node.active=false;

    },
    onEditNameEnd(){
        if(this.editNameInput.string.length>0){
            this.nameLabel.string = this.editNameInput.string;
        }else{
            console.log("请输入名字");
            
        }
        this.nameLabel.node.active=true;
        this.editNameInput.string=""
        this.editNameInput.node.opacity=0;
    },
    onClickSave(){
        let avatarInfo = this.selectedAvatarName+";"+this.selectedAvatarFrameName;
        let sr = SR.SRUserData.saveAvatarInfo(avatarInfo,this.nameLabel.string);
        sr.SetCallBack(function(res) {
            Game.SUser.updateData(res);
            GameKit.GameEvent.DispatcherEvent(GameKit.GameEvent.EventName.UserInfoEvent);
            console.log("saveAvatarInfo",res);
        });
        sr.Send();
    },
    /**
     * Web 兜底：隐藏 textarea + execCommand('copy')
     * @param {string} text
     * @returns {boolean}
     */
    _copyTextExecCommand(text) {
        if (typeof document === 'undefined') return false;
        try {
            var ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', 'readonly');
            ta.style.position = 'fixed';
            ta.style.left = '-9999px';
            ta.style.top = '0';
            document.body.appendChild(ta);
            ta.focus();
            ta.select();
            ta.setSelectionRange(0, text.length);
            var ok = document.execCommand('copy');
            document.body.removeChild(ta);
            return ok;
        } catch (e) {
            return false;
        }
    },
    /**
     * @param {string} text
     * @param {function(boolean)} [done] 是否复制成功
     */
    _copyTextToClipboard(text, done) {
        if (text == null || text === '') {
            if (done) done(false);
            return;
        }
        text = String(text);
        if (cc.sys.isNative && cc.sys.clipboard && typeof cc.sys.clipboard.setString === 'function') {
            cc.sys.clipboard.setString(text);
            if (done) done(true);
            return;
        }
        if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(text).then(function () {
                if (done) done(true);
            }).catch(function () {
                if (this._copyTextExecCommand(text)) {
                    if (done) done(true);
                } else {
                    if (done) done(false);
                }
            }.bind(this));
            return;
        }
        if (this._copyTextExecCommand(text)) {
            if (done) done(true);
        } else {
            if (done) done(false);
        }
    },
    onClickCopyId() {
        var idStr = this.showParams && this.showParams.user
            ? String(this.showParams.user.Id())
            : (this.idLabel.string.replace(/^ID\s*:/i, '').trim());
        this._copyTextToClipboard(idStr, function (ok) {
            if (ok) {
                console.log('已复制 ID:', idStr);
            } else {
                console.warn('复制 ID 失败');
            }
        });
    },

    close_window() {
        this.closeAnim()
    },
});