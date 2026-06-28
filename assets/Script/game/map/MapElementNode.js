
cc.Class({
    extends: cc.Component,

    properties: {
        levelLabel: cc.Label,
        lockIcon: cc.Node,
        levelNode:cc.Node,
        levelNodes: [cc.Node],
        EffectNode:cc.Node,//特效,prefab父容器
        buildEffect: cc.Prefab,  // 升级特效
        canUpEffect:cc.Node,//可升级特效
        costBar:cc.ProgressBar,//金币进度条
        costlbl:cc.Label,//金币百分比
        coinBar:cc.Node,
    },

    onLoad() {
        this.initRuntimeState();
    },
    initRuntimeState() {
        if (this._runtimeStateInited) {
            return;
        }
        this._runtimeStateInited = true;
        this.buildID = 0;
        this.tiledObject = null;
        
        this.unlocked = false;
        this.level = 0;
        this.maxLevel =0;
        this.stage = 0;
        this.meta = null;
        this.canUpEffect.node.active = false;
        this.costBar.progress =0;
        this.isbuild = false;
        this.mbid = "0_0";
        this.ccontent = null;
        this.cupLevel = null;
        this.cc_prelbl = null;
        this._levelNodeViews = null;
        this._missingLevelNodeLogged = {};

    },
    start () {
        
    },
    initData(buildID){
        this.initRuntimeState();
        this.buildID = buildID
        this.mapID = Game.SUserVillage.MergeMapId();
        this.mbid = this.mapID+"_"+this.buildID;
        // console.log("初始化地图建筑", this.node.name, this.mbid);
        //
        this.meta = Meta.MapMeta.GetMetaById(this.mapID,this.buildID);
        var element = Game.SUserMap.initElement(this.mbid);
        this.node.off(cc.Node.EventType.TOUCH_END, this.showLevelInfo, this);
        this.node.off(cc.Node.EventType.TOUCH_END, this.showLevelInfo, this, true);
        this.node.on(cc.Node.EventType.TOUCH_END, this.showLevelInfo, this,true);
        this.ccontent = GameKit.ControllerTable.GetNode(this.coinBar,"content");
        this.cupLevel = this.coinBar.getChildByName("upLevel");
        this.cc_bg = GameKit.ControllerTable.GetNode(this.coinBar,"bg");
        this.cc_bg = GameKit.ControllerTable.GetNode(this.coinBar,"bg1");
        this.cc_prelbl = GameKit.ControllerTable.GetComponent(this.coinBar,"perlbl",cc.Label);
        this.cacheViewRefs();
        this.updateElement();
    },
    // 更新元素显示
    cacheViewRefs() {
        this._costBarRoot = this.costBar && this.costBar.node && this.costBar.node.parent ? this.costBar.node.parent : null;
        this._coinBarNode = this.getNodeTarget(this.coinBar);
        this._lockMask = this.lockIcon ? this.lockIcon.getChildByName("mask") : null;
        this._metaMaxLevel = this.meta && this.meta.MaxLevel ? this.meta.MaxLevel() : (this.levelNodes ? this.levelNodes.length : 0);
        this._limitLvText = this.meta && this.meta.LimitLv ? "LV." + this.meta.LimitLv() : "";
        this._levelNodeViews = [];

        for (var i = 0; i < this._metaMaxLevel; i++) {
            var levelNode = this.levelNodes && this.levelNodes[i] ? this.levelNodes[i] : null;
            this._levelNodeViews[i] = {
                node: levelNode,
                normal: this.getControllerNode(levelNode, "normal"),
                damage: this.getControllerNode(levelNode, "damage"),
            };
        }
    },
    getNodeTarget(target) {
        return target && target.node ? target.node : target;
    },
    getControllerNode(root, name) {
        if (!root) return null;

        try {
            return GameKit.ControllerTable.GetNode(root, name);
        } catch (e) {
            return root.getChildByName ? root.getChildByName(name) : null;
        }
    },
    setNodeActive(node, active) {
        node = this.getNodeTarget(node);
        if (node && node.active !== active) {
            node.active = active;
        }
    },
    setNodeOpacity(node, opacity) {
        node = this.getNodeTarget(node);
        if (node && node.opacity !== opacity) {
            node.opacity = opacity;
        }
    },
    setLabelString(label, text) {
        if (label && label.string !== text) {
            label.string = text;
        }
    },
    setProgress(progressBar, progress) {
        if (progressBar && progressBar.progress !== progress) {
            progressBar.progress = progress;
        }
    },
    updateElement(userCoin) {
        var element = Game.SUserMap.initElement(this.mbid);
        this.level = element.level;
        this.maxLevel = element.maxLv;
        this.unlocked = Game.SUserMap.IsLevelUnlocked(this.mbid);
        this.stage = element.stage;
        var bought = Game.SUserMap.IsBought(this.mbid);
        var state = !this.unlocked
            ? Game.UserMap.ElementState.LevelLocked
            : (!bought
                ? Game.UserMap.ElementState.UnlockedNotBought
                : (this.level >= this.maxLevel ? Game.UserMap.ElementState.Full : Game.UserMap.ElementState.Bought));

        this.setNodeActive(this._costBarRoot, false);//element.level<element.maxLv;
        this.setNodeActive(this._coinBarNode, this.unlocked && state !== Game.UserMap.ElementState.Full);
        var pricePre = 0;
        if(state !== Game.UserMap.ElementState.Full){
            var actionLevel = bought ? this.level : 0;
            pricePre = this.getActionPricePre(actionLevel, element, userCoin);
            var pricePreText = Math.floor(pricePre*1000)/10+"%";
            this.setProgress(this.costBar, pricePre);
            this.setLabelString(this.costlbl, pricePreText);
            this.setLabelString(this.cc_prelbl, pricePreText);
        
        }
        this.updateCoinBarUpgradeState(pricePre);
        
        //可升级特效
        this.canPlayLevelUpAnimation();
        // 显示/隐藏锁定图标
        if (this.lockIcon) {
            this.setNodeActive(this.lockIcon, !this.unlocked);
            this.setNodeOpacity(this._lockMask, 255);
            //if(G.GameConfig.GAME_TEST)this.lockIcon.getChildByName("mask").opacity = 150;
        }
        //显示/隐藏建筑1/5
        if (this.levelNode) {
            this.setNodeActive(this.levelNode, this.unlocked);
        }
        //显示/隐藏建筑1/5
        if (this.levelLabel) {
            this.setLabelString(this.levelLabel, this._limitLvText);
        }
        var showLevel = bought ? Math.max(1, this.level) : 0;
        // 更新等级精灵显示（1-Maxlevel级） 
        for (let i = 0; i < this._metaMaxLevel; i++) {
            var view = this._levelNodeViews && this._levelNodeViews[i];
            if (view && view.node) {
                this.setNodeActive(view.node, this.unlocked && bought && showLevel == (i+1));
                //偷砸抢==暂时关闭
                this.setNodeActive(view.normal, true);
                this.setNodeActive(view.damage, false);

            }else{
                if (!this._missingLevelNodeLogged[i]) {
                    this._missingLevelNodeLogged[i] = true;
                    console.log("表和建筑物prfab配置不一样")
                }
            }
        }
        //默认是0级,摧毁状态
        var firstLevelView = this._levelNodeViews && this._levelNodeViews[0];
        if(this.unlocked&&!bought&&firstLevelView&&firstLevelView.node){
            this.setNodeActive(firstLevelView.node, true);
            this.setNodeActive(firstLevelView.damage, true);
            this.setNodeActive(firstLevelView.normal, false);
        }

    },
    getActionPricePre(actionLevel, element, userCoin){
        if (!this.meta) return 0;
        var price = this.meta.Price(actionLevel);
        var needCost = 0;
        if (Array.isArray(price) && price.length > 1) {
            var stageIndex = Game.SUserMap && Game.SUserMap.GetStagePriceIndex
                ? Game.SUserMap.GetStagePriceIndex(element, price)
                : Math.max(0, (element && element.stage != null ? Number(element.stage) : 0) || 0);
            needCost = Number(price[stageIndex]) || 0;
        } else {
            needCost = this.meta.ActionPrice(actionLevel, 0);
        }
        var coin = userCoin != null ? userCoin : Game.SUser.Coin();
        return needCost > 0 ? Math.min(coin / needCost, 1) : 1;
    },
    updateCoinBarUpgradeState(pricePre) {
        if (!this.ccontent || !this.cupLevel) {
            return;
        }
        // Only switch the inner coinBar view; the root coinBar visibility is still controlled by updateElement.
        var canUpgrade = pricePre >= 1;
        this.setNodeActive(this.ccontent, !canUpgrade);
        this.setNodeActive(this.cupLevel, canUpgrade);
    },

    // 播放解锁动画
    playUnlockAnimation() {
        this.node.scale = 0
        this.node.runAction(cc.sequence(
            cc.scaleTo(0.3, 1.2).easing(cc.easeBackOut()),
            cc.scaleTo(0.1, 1.0)
        ))
    },

    // 播放升级动画
    playLevelUpAnimation(callback) {
        this.isbuild = true;
        let nd=cc.instantiate(this.buildEffect);
        nd.parent=this.EffectNode;
        var t = nd.getComponent("TimeDestroy").t/1.2
        this.scheduleOnce(() => {
            this.isbuild = false;
            this.updateElement()
            if(callback)callback()
        }, t)
    },
    //播放阶段升级动画
    playStageLevelUpAnimation(callback) {
        this.isbuild = true;
        let nd=cc.instantiate(this.buildEffect);
        nd.parent=this.EffectNode;
        var t = nd.getComponent("TimeDestroy").t/1.2
        this.scheduleOnce(() => {
            this.isbuild = false;
            if(callback)callback()
        }, t)
    },
    //播放可升级动画
    canPlayLevelUpAnimation(){
        var nextLevel = this.level+1
        //this.canUpEffect.node.active = this.unlocked&&this.meta.isCanUp(nextLevel);
    },
    //查看信息
    showLevelInfo(e){
        // 1) 拿多边形碰撞器
        var cameraNode = cc.find("Canvas/VillageCamera");
        this.camera = cameraNode ? cameraNode.getComponent(cc.Camera) : null;
            
        const collider = this.node.getComponent(cc.PolygonCollider);
        const hasPolygon = collider && collider.points && collider.points.length >= 3;
        if (hasPolygon && e && e.getLocation) {
            const screenPos = e.getLocation();
            let cameraPos = screenPos;
            if (this.camera) {
                cameraPos = this.camera.getScreenToWorldPoint(screenPos);
            }
            const localPos = this.node.convertToNodeSpaceAR(cameraPos);
            const hit = cc.Intersection.pointInPolygon(localPos, collider.points);
            
            if (!hit) return; // 配了多边形但点在外面，不响应
        }
        // 没配多边形：不return，继续走旧逻辑（即矩形命中后的原流程）
        if(Game.TownUpgradeFlow && Game.TownUpgradeFlow.isRunning && Game.TownUpgradeFlow.isRunning()){
            if (e && e.stopPropagation) e.stopPropagation();
            return;
        }
        if(this.isbuild){
            console.log("不能查看升级信息", this.mbid, "isbuild=", this.isbuild);
            
            return
        }
        var context = Game.SUserMap.GetBuildActionContext(this.mbid);
        if(!context || !context.windowName){
            console.log("不能查看升级信息", this.mbid, "state=", context ? context.state : null);
            return
        }
        
        if(this.node.parent && this.node.parent.parent){
            let mc = this.node.parent.parent.getComponent("MapControlle");
            let pos = this.node.position.clone()
            if (mc && mc.lookBuild) mc.lookBuild(pos)
        }
        var obj = {meta:this.meta,mapData:this.mapData,mNode:this.node}
        UIRoot.instance.openChildWindow(context.windowName,obj);
        if (Game.MergeTutorialManager && Game.MergeTutorialManager.EmitNodeClick) {
            Game.MergeTutorialManager.EmitNodeClick('mapId=' + this.mapID + ';buildId=' + this.buildID, {
                mapId: this.mapID,
                buildId: this.buildID
            })
        }
        if (e && e.stopPropagation) e.stopPropagation();
    },
    getMapElementWindowName(){
        var context = Game.SUserMap.GetBuildActionContext(this.mbid);
        return context ? context.windowName : null;
    },
    //在window中显示元素,需要隐藏节点
    hideNode(){
        this.EffectNode.active = false;
        this.canUpEffect.active = false;
        this.costBar.node.parent.node.active = false;
        this.coinBar.node.active = false;
    }
});

