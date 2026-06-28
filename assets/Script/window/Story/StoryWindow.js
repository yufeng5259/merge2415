var StoryWindow = cce.Window({

    statics: {
        windowPath: "Story/StoryWindow",
    },

    properties: {
        titleText:cc.Label,
        leftNode:cc.Prefab,
        rightNode:cc.Prefab,
        chapterNode:cc.Prefab,
        chapterEnd:cc.Prefab,
        talkUpgradeNode:cc.Prefab,
        talkScr:cc.ScrollView,
        tapNode:cc.Node,
        tapLablNode:cc.Node,
        chapterParent:cc.Node,
    },

    onShow(showParams) {
        //MapStoryMeta
        UIRoot.instance.closeChildWindow("GetRewardWindow")
        console.log(showParams,"StoryWindow",showParams.level,showParams.stage);
        
        this.meta = showParams.meta;
        this.record = showParams.record;//是否历史
        this.level = showParams.level;
        this.stage = showParams.stage;
        this.skipRewards = showParams.skipRewards;
        this.talkScr.content.removeAllChildren();
        this.msgList = [];
        this.tapCount = 0;
        this.preId ="0000";
        this.curId = "0000";
        this.preLeft = true;
        this.chapterImageNode = null;
        this.loadStoryThenInit();
    },

    loadStoryThenInit() {
        if (!this.meta || !Game.SUserStory || !Game.SUserStory.loadStory) {
            this.init();
            return;
        }
        var mbid = this.meta.MBId();
        var url = G.GameConfig.storyPortal + mbid + ".txt";
        Game.SUserStory.loadStory(url, mbid, function(success) {
            if (!this.node || !this.node.isValid) return;
            if (!success) {
                Logs.Warning("StoryWindow load story failed", mbid);
                UIRoot.instance.CloseCantClick();
                this.closeAnim();
                return;
            }
            this.init();
        }.bind(this));
    },

    refreshTalkContentLayout() {
        if (!this.talkScr || !this.talkScr.content) return;
        var content = this.talkScr.content;
        content.width = this.talkScr.node.width;
        var layout = content.getComponent(cc.Layout);
        if (layout && layout.updateLayout) {
            layout.updateLayout();
        }
        if (content.height < this.talkScr.node.height) {
            content.height = this.talkScr.node.height;
        }
    },

    setTapVisible(active) {
        if (this.tapLablNode) this.tapLablNode.active = active;
        if (this.tapNode) this.tapNode.active = active;
    },

    setContinueVisible(active) {
        var continueBtn = cc.find("bg/btn_1", this.node);
        if (continueBtn) continueBtn.active = active;
    },

    bindTapNode() {
        if (!this.tapNode) return;
        this.tapNode.off(cc.Node.EventType.TOUCH_END, this.onTapNodeTouchEnd, this);
        this.tapNode.on(cc.Node.EventType.TOUCH_END, this.onTapNodeTouchEnd, this);
    },

    onTapNodeTouchEnd() {
        this.showTapmsg();
    },

    onClose() {
        if (this.tapNode) {
            this.tapNode.off(cc.Node.EventType.TOUCH_END, this.onTapNodeTouchEnd, this);
        }
    },

    init(){
        this.setTapVisible(false);
        this.setContinueVisible(false);
        let self = this;
        let langKey = "Chapter_Title_"+this.meta.MapId()+"_"+this.meta.BuildID();
        this.titleText.string = GameKit.i18n.t(langKey);
        
        if(this.record){
            this.msgList = Game.SUserStory.getContenListAll(this.meta.MBId())
            if (!this.hasStoryContent()) return;
            this.onCreateChapterImage(this.msgList[0]);
            this.showRecord();
        }else{
            this.msgList = Game.SUserStory.getContentList(this.meta.MapId(),this.meta.BuildID(),this.level,this.stage);
            if (!this.hasStoryContent()) return;
            this.onCreateChapterImage(this.msgList[0]);
            this.setTapVisible(true);
            this.showTapmsg();
            this.bindTapNode();
        };
        UIRoot.instance.CloseCantClick()
    },
    hasStoryContent() {
        if (this.msgList && this.msgList.length > 0) return true;
        Logs.Warning("StoryWindow no story content", this.meta && this.meta.MBId && this.meta.MBId(), this.level, this.stage);
        this.closeAnim();
        UIRoot.instance.CloseCantClick();
        return false;
    },
    showTapmsg(){
        if(this.tapCount>=this.msgList.length){
            this.setTapVisible(false);
            this.setContinueVisible(!this.record);
            //this.onCreateUpgrad();
            //this.onCreateEnd();
            
        }else{
            this.setTapVisible(true);
            this.setContinueVisible(false);
            let element = this.msgList[this.tapCount];
            this.onCreateMsg(element);
            this.tapCount++;
        }
        
    },
    showRecord(){
        this.preId ="0000";
        this.curId = "0000";
        this.preLeft = true;
        this.msgList.forEach(element => {
           this.onCreateMsg(element);
        });
    },

    onCreateMsg(element){
        this.curId = element.StoryUserID();
        if(this.curId===this.preId){
        }else{
            this.preLeft =!this.preLeft;
            this.preId = this.curId;
        }

        let cNode = cc.instantiate(this.preLeft?this.leftNode:this.rightNode);
        cNode.parent = this.talkScr.content;
        let sMsg = cNode.node.getComponent("ChapterTalkNode");
        sMsg.showInfo(element);
        if (this.chapterImageNode && this.chapterImageNode.showTalkRole) {
            this.chapterImageNode.showTalkRole(element, this.preLeft);
        }
        this.refreshTalkContentLayout();
        this.talkScr.scrollToBottom(0.1);
        // this.talkScr.content.sortAllChildren()
    },
    //创建章节图片
    onCreateChapterImage(element){
        if (this.chapterParent) {
            this.chapterParent.removeAllChildren();
        }
        let cNode = cc.instantiate(this.chapterNode);
        cNode.parent = this.chapterParent;
        let sMsg = cNode.node.getComponent("ChapterImageNode");
        this.chapterImageNode = sMsg;
        sMsg.showInfo(element);
        //this.talkScr.scrollToPercentVertical(0,0.1);
        // this.talkScr.content.sortAllChildren()
    },
    //创建end
    onCreateEnd(){
        let cNode = cc.instantiate(this.chapterEnd);
        cNode.parent = this.talkScr.content;
        this.talkScr.scrollToPercentVertical(0,0.1);
        if (Game.MergeTutorialManager && Game.MergeTutorialManager.RefreshCurrentWindow) {
            Game.MergeTutorialManager.RefreshCurrentWindow()
        }
        // this.talkScr.content.sortAllChildren()
    },
    onCreateUpgrad(){
        let cNode = cc.instantiate(this.talkUpgradeNode);
        cNode.parent = this.talkScr.content;
        let sMsg = cNode.node.getComponent("TalkUpgradeNode");
        sMsg.showWindow(this.meta,this.level);
        this.talkScr.scrollToPercentVertical(0,0.1);
        // this.talkScr.content.sortAllChildren()
    },
    showToTop(){
        this.talkScr.scrollToTop(0.1);
    },
    checkRewards(){
        if (this.skipRewards) {
            this.close_window()
            return
        }
        if (Game.MergeTutorialManager && Game.MergeTutorialManager.EmitNodeClick) {
            Game.MergeTutorialManager.EmitNodeClick('level_reward_button')
        }
        
        let getrewards = GameKit.DataCache.GetData("LevelUPGetReward")
        console.log("奖励",getrewards);
        if (getrewards != null) {
            let rewards = []
            getrewards.forEach(x => {
                let c = Game.Content.FromContent(x)
                rewards.push(c)
            })
            GameKit.DataCache.RemoveData("LevelUPGetReward");
            UIRoot.instance.openChildWindow("LevelUpGetRewardWindow", {contents:rewards,showCallback: (wnd) => {
                wnd.addOnCloseFunc(() => {
                    console.log("checkRewards 奖励结束,根据道具来源模块进行后续操作")
            })}})
        }
        this.close_window()
    },
    close_window() {
        if (this.skipRewards) {
            this.closeAnim()
            return
        }
        // this.tapNode.node.off(cc.Node.EventType.TOUCH_END,()=>{
        //     this.showTapmsg();
        // },this)
        let rewards=GameKit.DataCache.GetData("GET_EXP");
        GameKit.DataCache.RemoveData("GET_EXP");
        if(rewards){
            UIRoot.instance.openChildWindow("GetRewardWindow", {contents:[rewards],showCallback: (wnd) => {
                wnd.addOnCloseFunc(() => {
                    console.log("奖励结束,根据道具来源模块进行后续操作")
                })}})
        }
        this.closeAnim()
    },
});

