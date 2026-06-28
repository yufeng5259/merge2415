const exp = require("constants");

var MapElementWindow = cce.Window({

    statics: {
        windowPath: "Map/MapElementWindow",
    },

    properties: {
        namelbl:cc.Label,
        levelLabel: cc.Label,
        costLabel: cc.RichText,
        btnLevelUp: cc.Button,
        allComNode:cc.Node,
        upgradeNode:cc.Node,
        buildDisplayNode:cc.Node,//复制地图节点父节点
        rewardsNode:cc.Node,//奖励容器
        rewardItem:cc.Node,//奖励item
        talkNode:cc.Node,//历史对话
        stageNode:cc.Node,
        noStageNode:cc.Node,
        levelNode:cc.Node,
    },

    onShow(showParams) {
        //townMeta
        this.meta = showParams.meta;
        this.mapID = Game.SUserVillage.MergeMapId();
        this.buildID = this.meta.BuildID() || 0;
        this.mNode = showParams.mNode;
        this.mbid = this.mapID+"_"+this.buildID;

        

        this.talkNode.active = Game.SUserMap.IsFullLevel(this.meta.MBId())
        this.buildData = Game.SUserMap.getElement(this.mbid)
        if (!this.buildData) {
            console.log("Error"+this.buildID)
            return
        }
        this.currentLevelStage = this.buildData.stage;
        this.StageShow = this.buildData.stageShow;
        console.log("map=",this.mapID,"buildID=",this.buildID,"level=",this.buildData.level,"stage=",this.currentLevelStage,"stageShow=",this.buildData.stageShow);
        //加载剧情
        let self = this;
        let url = G.GameConfig.storyPortal+this.meta.MBId()+".txt";
        Game.SUserStory.loadStory(url,this.meta.MBId(),function(res){
            console.log("数据加载完成",self.meta.MBId());
        });

        this.showReward();
        this.showBuildNode();
        this.updatePanel();
    },
    updatePanel() {
        this.updateLevelNode()
        let currentLevel =  this.buildData.level+1;
        let isMaxLevel = Game.SUserMap.IsFullLevel(this.mbid);
        if (this.allComNode){
            this.allComNode.active =  isMaxLevel;
        }
        if (this.upgradeNode)this.upgradeNode.active =  !isMaxLevel;
        if(isMaxLevel){
            this.stageNode.active = !isMaxLevel;
            this.noStageNode.active =!isMaxLevel;
            return;
        }
        // 更新等级显示
        if (this.levelLabel) {
            this.levelLabel.string = "lv." +  this.buildData.level+"/"+ this.buildData.maxLv;
        }
        //根据等级阶段数量>1显示阶段升级界面
        let priceList = this.meta.Price(currentLevel);
        let rewardList = this.meta.Reward(currentLevel)
        this.stageNode.active = priceList.length>1;
        this.noStageNode.active =priceList.length==1;
        if(priceList.length>1){
           
            let pb = GameKit.ControllerTable.GetComponent(this.stageNode, "progressBar",cc.ProgressBar);
            let scLab = GameKit.ControllerTable.GetComponent(this.stageNode, "stageCount", cc.Label);
            let itemModel1 = GameKit.ControllerTable.GetComponent(this.stageNode, "rewardNode1","ContentModel");
            let itemModel2 = GameKit.ControllerTable.GetComponent(this.stageNode, "rewardNode2","ContentModel");
            
            let totalS = this.meta.GetPriceMaxStage(currentLevel);
            pb.progress = this.meta.PricePre(currentLevel,this.currentLevelStage);
            scLab.string = String.format(GameKit.i18n.t("Chapter_Stage"),this.StageShow,totalS);
            let xxx = this.meta.PricePre(currentLevel,this.StageShow)*328;
            let xx =22+xxx;
            itemModel1.node.setPosition(xx,6)
            itemModel2.show(Game.Content.FromString(rewardList[rewardList.length-1]));
            itemModel1.node.active = true;
            if((rewardList.length-this.StageShow)!=1){
                itemModel1.show(Game.Content.FromString(rewardList[this.StageShow]));
            }else{
                itemModel1.node.active = false;
            }
            
        }else{
            
        }
        
        this.namelbl.string = GameKit.i18n.sel(this.meta.Showname())

        // 更新升级价格
        let upgradeCost = this.meta.Price(currentLevel);//this.meta.GetPriceStr(currentLevel,this.StageShow)
        if (this.costLabel) {
            this.costLabel.string = "<outline color=#76320E width= 3><img src='1'/> "+upgradeCost+" </outline>"//GameKit.StringUtil.formatNumber(upgradeCost)
        }

        // 更新升级按钮状态
        if (this.btnLevelUp) {
            //价格
            let canUpgrade = this.meta.isCanUp(currentLevel,this.StageShow)
            this.btnLevelUp.interactable = canUpgrade
            this.btnLevelUp.enableAutoGrayEffect = !canUpgrade
        }

    },
    showReward(){
        this.rewardsNode.removeAllChildren();
        let isMaxLevel = Game.SUserMap.IsFullLevel(this.mbid);
        if(isMaxLevel){
            this.stageNode.active = !isMaxLevel;
            this.noStageNode.active =!isMaxLevel;
            return;
        }
        let reward = Game.Content.FromStrings(this.meta.Reward(this.buildData.level+1))
        let rewards = Game.Content.Merge(reward)
        for (let index = 0; index < rewards.length; index++) {
            const element = rewards[index];
            let expNode= cc.instantiate(this.rewardItem);
            expNode.parent = this.rewardsNode;
            let cm = expNode.getComponent("ContentModel")
            expNode.node.active =true;
            cm.show(element)
        }
        this.rewardsNode.node.width = rewards.length*this.rewardItem.node.width; 
    },
    // 升级按钮点击
    onLevelUp() {
        let element = Game.SUserMap.getElement(this.mbid)
        if (!element || !element.unlocked) {
            return
        }
        var self = this;
        let nextLevel = element.level + 1
        let curS = this.currentLevelStage==-1?0:this.currentLevelStage;
        if (!this.meta.isCanUp(nextLevel,curS)) {
            Game.ContentCheck.CheckCoin(this.meta.Price(nextLevel,curS))
            return
        }
        console.log("升级前等级",element.level);
        let oldLevel = element.level;
        //发送服务器请求
        let req = SR.SRVillage.levelUpElement(this.mapID,this.buildID)
        req.SetCallBack(function(res) {
            upvillage();
        })
        req.Send()
        var upvillage = function() {
            var reqV = SR.SRVillage.getUserVillage();
            reqV.SetCallBack(function(res) {
                Game.SUserMap.initMapData();
            // 触发升级事件
            GameKit.GameEvent.DispatcherEvent(GameKit.GameEvent.EventName.MapElementLevelUp, {
                buildID: self.buildID,level:element.level,stage:element.stage,oldLv:oldLevel
            })
            console.log("-----------升级后等级",element.level);
            
            })
            self.close_window()
            reqV.Send()
        }
    },
    //把地图上建筑物复制上窗口上来
    showBuildNode() {
        if (!this.buildDisplayNode) return
        
        // 清除之前的节点
        this.buildDisplayNode.removeAllChildren()
        
        // 获取地图节点
        if (!this.mNode) {
            console.log("MapElementWindow: 找不到MapNode")
            return
        }
        // 复制建筑物节点
        let buildNodeCopy = cc.instantiate(this.mNode)
        buildNodeCopy.parent = this.buildDisplayNode
        buildNodeCopy.groupIndex = 0
        buildNodeCopy.position = cc.v2(0, 0)  // 重置位置到容器中心
        buildNodeCopy.scale = 0.5
        let mapElrmentNode = this.getMapElementNode(buildNodeCopy);
        mapElrmentNode.hideNode()
        //buildNodeCopy.setSiblingIndex(10)

    },
    getMapElementNode(node) {
        let mapElrmentNode = node.getComponent("MapElementNode");
        if (mapElrmentNode) {
            return mapElrmentNode;
        }

        let components = node.getComponents(cc.Component);
        for (let i = 0; i < components.length; i++) {
            let component = components[i];
            if (component && component.initData && component.updateElement && component.showLevelInfo) {
                return component;
            }
        }

        return null;
    },
    updateLevelNode(){

        let pb = GameKit.ControllerTable.GetComponent(this.levelNode, "progressBar",cc.ProgressBar);
        let lvLbl = GameKit.ControllerTable.GetComponent(this.levelNode, "labelLV", cc.Label);
        let expLab = GameKit.ControllerTable.GetComponent(this.levelNode, "expLab", cc.Label);
        let itemModel1 = GameKit.ControllerTable.GetNode(this.levelNode, "rewardNode1");  
        let lvMeta = Meta.MetaManager.GetMeta(Meta.MetaType.Level, Game.SUser.Level());
        pb.progress = Game.SUser.Exp()/lvMeta.Exp();
        lvLbl.string =Game.SUser.Level();
        expLab.string = Game.SUser.Exp()+"/"+lvMeta.Exp();

        let giftRewards = Game.Content.FromStrings(Meta.MetaManager.GetMeta(Meta.MetaType.Level, Game.SUser.Level()).Rewards())
        itemModel1.children.forEach((child, index) => {
            if(index<giftRewards.length){
                child.active=true
                child.getComponent("ContentModel").show(giftRewards[index],{infoBtnParams:{canTouch:false,showInfoBtn:true}})
                //此处奖励只能看，升级后自动发送奖励
            }else{
                child.active=false
            }
        })
    },
    //////////////////////////////////////////////////
    //剧情
    onTalkWindow(){
        //历史记录
        var obj ={"level":this.buildData.level,"meta":this.meta,"record":true}
        UIRoot.instance.openChildWindow("StoryWindow",obj);
        this.close_window();
    },
    onInfo(){
        UIRoot.instance.openChildWindow("HowToWindow")
    },
    close_window() {
        this.closeAnim()
    },
});

