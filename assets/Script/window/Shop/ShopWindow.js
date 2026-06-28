let ScrollViewItem = require('ScrollViewItem')
require("MergeTutorialManager")
cce.Window({

    statics: {
        windowPath: "Shop/ShopWindow",
    },

    properties: {
        userInfo:           require("UserInfoModel"),

        spinPageNode:       cc.Node,
        spinSVItem:         require("ShopSpinItem"),


        coinPageNode:       cc.Node,
        coinSVItem:         require("ShopCoinItem"),

        gemPageNode:       cc.Node,
        gemNode:       cc.Node,
        gemSVItem:         require("ShopGemItem"),

        salePageNode:       cc.Node,
        saleNode:       cc.Node,
        saleSVItem:         require("ShopSaleItem"),

        hotPageNode:       cc.Node,
        hotNode:       cc.Node,
        hotSVItem:         require("ShopHotItem"),

        shieldPageNode:     cc.Node,
        shieldPrices:       [cc.Label],        

        chestPageNode:      cc.Node,    
        chestDisable:       cc.Node,
        chestSVItem:        require("ShopChestItem"),
        chestFree:          require("ShopChestItem"),
        chestMagical:       require("ShopChestItem"),//璇ュ姛鑳戒笉鐢ㄤ簡
        jockerChestPage:    cc.Node,//灏忎笐绠卞瓙鍒楄〃
        jockersItem:       require("ShopJockerChestItem"),//鏂扮殑灏忎笐绠卞瓙
        
        treatPageNode:      cc.Node,
        treatSVItem:        require("ShopTreatItem"),
        treatDisable:       cc.Node,

        shopIconNode:       require("ShopIconNode"),

        coinShopText:       cc.Node,
        levelText:          cc.Label,

        disabledIOS:        cc.Label,

        activityText:       cc.Label,
        item:               ScrollViewItem,
        timeLabList:        [cc.Label],//时间刷新
        refreshLabel:       cc.Label,
        

        subjectItem:require("ShopSubjectCardItem"),

        tab_node_array:require("UITabContainer"),
    },
    
    onShow (showParams) {
        //showCash
        this.showCash = showParams.showCash||false
        this.userInfo.show(Game.SUser)
        this.hotServerMeta=[]
        this.saleServerMeta=[]
        this.shopNextRefreshTime = null
        this._lastShopRefreshRemainSecond = null
        this.showOff = false
        this.refreshCashCount = 0;
        // this.initSpinPage()
        // this.initCoinPage()
        LoadingWindow.Show()
        GameKit.GameEvent.RegisterEvent(GameKit.GameEvent.EventName.ShopWindowrefresh, "ShopWindowrefresh", function(data) {
            
            this.refresh()
        }.bind(this))
        this.reqShopData(function(success) {
            if (!success) return
            this.initData()
        }.bind(this),this.hotServerMeta,this.saleServerMeta);
    },
    reqShopData(callback,hot,sale){
        let self = this;
        let req= SR.SRShop.shopGetInfo()
        req.SetCallBack(function(res) {
            if (res && res.data && res.data.refreshCost) {
                self.refreshCashCount = res.data.refreshCost.price;
                self.updateRefreshLabel()
            }
            console.log(res.data.daily,res.data.dailyState)
            console.log(res.data.hot,res.data.hotState)
            if(!res.data){
                console.log("data error")
                LoadingWindow.Hide()
                if(callback)callback(false)
                return
            }
            if(!res.data.daily){
                console.log("data.daily error")
                LoadingWindow.Hide()
                if(callback)callback(false)
                return
            }
            if(!res.data.hot){
                console.log("data.hot error")
                LoadingWindow.Hide()
                if(callback)callback(false)
                return
            }
            self.setShopNextRefreshTime(res.data.nextRefreshTime)
            for (let index = 0; index < res.data.daily.length; index++) {
                const mid = res.data.daily[index];
                const meta = Meta.MetaManager.GetMeta(Meta.MetaType.ShopDaily,mid);
                meta.setServerMeta(res.data.dailyState[index])
                sale.push(meta);
            }
            for (let index = 0; index < res.data.hot.length; index++) {
                const mid = res.data.hot[index];
                const meta = Meta.MetaManager.GetMeta(Meta.MetaType.ShopHot,mid);
                meta.setServerMeta(res.data.hotState[index])
                hot.push(meta);
            }
            LoadingWindow.Hide()
            console.log("----",hot,sale);
            
            if(callback)callback(true)
        })
        req.Send()
    },
    refresh(){
        if (this._shopRefreshing) return
        this._shopRefreshing = true
        LoadingWindow.Show()
        let latestHot = []
        let latestSale = []
        this.reqShopData(function(success) {
            this._shopRefreshing = false
            if (!success) return
            this.hotServerMeta = latestHot
            this.saleServerMeta = latestSale
            this.refreshShopListData()
            this.scheduleRefreshCurrentTabLayout()
        }.bind(this), latestHot, latestSale)
    },
    initData(){
        console.log("====",this.hotServerMeta,this.saleServerMeta);
        
        this.activityMeta = Game.ActivityManager.GetActiveShopActivity()
        if (this.activityMeta) {
            this.leftTime = 0
            this.update(0)
        }

        if (!AppKit.PaymentWrap.PayEnabled()) {
            let disStr = "PayDisable"
            this.disabledIOS.string = GameKit.i18n.t(disStr)
        }

        let defaultTabIndex = this.showCash ? 0 : 1
        this.tab_node_array.onShow((index, tab, first) => {
            if (this.showCash) {
                index = 0
            }
            if (first) {
                setTimeout(() => {this.event_change_to_tab(index)},300)
            } else {
                this.event_change_to_tab(index)
            }
        }, defaultTabIndex)
        //鐩存帴灞曠ず鍏ㄩ儴
        this.initsubjectPage()
        //this.onOpenShow()
        this.bindMergeTutorialNodeClick()
        if (Game.MergeTutorialManager && Game.MergeTutorialManager.RefreshCurrentWindow) {
            Game.MergeTutorialManager.RefreshCurrentWindow()
        }
        
        this.chestDisable.getComponent(cc.Label).string = String.format(GameKit.i18n.t("ShopChestDisable"), G.GameConstance.cardSystemStartLevel)
        this.treatDisable.getComponent(cc.Label).string = String.format(GameKit.i18n.t("ShopTreatDisable"), G.GameConstance.servantSystemStartLevel)
        this.updateRefreshLabel()
   
    },
    event_change_to_tab(index = 0) {
        index = Number(index)
        // 閬垮厤閲嶅鐐瑰嚮
        if (this.choose_tab === index) { return }
        // 鏇存敼tab鏍峰紡
        this.choose_tab = index;
        // 鏇存敼鍐呴儴鏁版嵁
        this.setShopTabPageVisible(index)
        switch (index) {
            case 0:
                this.showGemPage();
                break;
            case 1:
                this.showHotPage();
                this.showSalePage();
                break;
            default: break;
        }
        this.scheduleRefreshCurrentTabLayout()
    },
    setShopTabPageVisible(index) {
        let showGem = index === 0
        let showItem = index === 1
        if (this.gemPageNode) this.gemPageNode.active = showGem
        if (this.salePageNode) this.salePageNode.active = showItem
        if (this.hotPageNode) this.hotPageNode.active = showItem
    },
    scheduleRefreshCurrentTabLayout() {
        if (this._shopTabLayoutDirty) return
        this._shopTabLayoutDirty = true
        this.scheduleOnce(() => {
            this._shopTabLayoutDirty = false
            this.refreshCurrentTabLayout()
        }, 0)
    },
    refreshCurrentTabLayout() {
        let activePages = this.getActiveShopPages()
        activePages.forEach(pageNode => {
            this.refreshNodeLayout(pageNode)
            pageNode.children.forEach(child => {
                this.refreshNodeLayout(child)
            })
            this.refreshNodeLayout(pageNode)
        })

        let scrollView = this.getShopScrollView()
        if (!scrollView) return

        this.alignShopScrollViewToTab(scrollView)

        let contentNode = scrollView.content
        if (contentNode) {
            this.refreshNodeLayout(contentNode)
        }

        let scrollWidget = scrollView.node.getComponent(cc.Widget)
        if (scrollWidget && scrollWidget.enabled) {
            scrollWidget.updateAlignment()
        }

        let viewNode = scrollView.node.getChildByName("view")
        if (viewNode) {
            let viewWidget = viewNode.getComponent(cc.Widget)
            if (viewWidget && viewWidget.enabled) {
                viewWidget.updateAlignment()
            }
        }

        scrollView.stopAutoScroll()
        scrollView.scrollToTop(0)
    },
    alignShopScrollViewToTab(scrollView) {
        let tabNode = this.getShopTabNode()
        if (!tabNode) return

        let scrollWidget = scrollView.node.getComponent(cc.Widget)
        if (!scrollWidget || !scrollWidget.enabled) return

        let desiredBottom = tabNode.height
        if (Math.abs(scrollWidget.bottom - desiredBottom) > 0.5) {
            scrollWidget.bottom = desiredBottom
        }
        scrollWidget.updateAlignment()
    },
    getActiveShopPages() {
        let pages = []
        if (this.gemPageNode && this.gemPageNode.active) pages.push(this.gemPageNode)
        if (this.salePageNode && this.salePageNode.active) pages.push(this.salePageNode)
        if (this.hotPageNode && this.hotPageNode.active) pages.push(this.hotPageNode)
        return pages
    },
    refreshNodeLayout(node) {
        if (!node) return
        let layout = node.getComponent(cc.Layout)
        if (layout && layout.enabled) {
            layout.updateLayout()
        }
    },
    getShopScrollView() {
        if (this._shopScrollView && this._shopScrollView.isValid) {
            return this._shopScrollView
        }
        let scrollNode = cc.find("node/shopScrollView", this.node)
        this._shopScrollView = scrollNode ? scrollNode.getComponent(cc.ScrollView) : null
        return this._shopScrollView
    },
    getShopTabNode() {
        if (this.tab_node_array && this.tab_node_array.node && this.tab_node_array.node.isValid) {
            return this.tab_node_array.node
        }
        return cc.find("node/tab", this.node)
    },
    onClose () {
        GameKit.GameEvent.UnRegisterEvent(GameKit.GameEvent.EventName.ShopWindowrefresh, "ShopWindowrefresh")
        this.unbindMergeTutorialNodeClick()
        this.userInfo.onClose()
    },

    bindMergeTutorialNodeClick() {
        this.unbindMergeTutorialNodeClick()
        if (!Game.MergeTutorialManager || !Game.MergeTutorialManager.IsWaitingNodeClick || !Game.MergeTutorialManager.IsWaitingNodeClick('item_shop_button')) return
        if (!Game.MergeTutorialManager.ResolveGuideTargetNode) return
        let target = Game.MergeTutorialManager.ResolveGuideTargetNode('item_shop_button')
        if (!target || !target.on) return
        this._mergeTutorialNodeClickHandler = function() {
            if (Game.MergeTutorialManager && Game.MergeTutorialManager.EmitNodeClick) {
                Game.MergeTutorialManager.EmitNodeClick('item_shop_button')
            }
        }
        target.on(cc.Node.EventType.TOUCH_END, this._mergeTutorialNodeClickHandler, this)
        this._mergeTutorialNodeClickTargets = [target]
    },

    unbindMergeTutorialNodeClick() {
        if (!this._mergeTutorialNodeClickTargets || !this._mergeTutorialNodeClickHandler) return
        this._mergeTutorialNodeClickTargets.forEach(function(node) {
            if (node && node.off) node.off(cc.Node.EventType.TOUCH_END, this._mergeTutorialNodeClickHandler, this)
        }.bind(this))
        this._mergeTutorialNodeClickTargets = null
        this._mergeTutorialNodeClickHandler = null
    },

    update(dt) {
        if (this.leftTime != null) {
            let currentTime = GameKit.TimeUtil.getCurrentTime()

            if (this.activityMeta.IsUserTime()) {
                this.leftTime = this.activityMeta.UserTime() - currentTime + Game.ActivityManager.GetLocalData()[this.activityMeta.Id()].startTime
            } else {
                this.leftTime = this.activityMeta.EndTime() - currentTime
            }
            this.activityText.string = String.format(GameKit.i18n.t("ActivityShopDes"), GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, false))

            if (this.leftTime <= 0) {
                this.leftTime = null
                this.callClose()
            }
        }
        this.updateShopRefreshTimeLabels()
    },
    setShopNextRefreshTime(nextRefreshTime) {
        if (nextRefreshTime == null || nextRefreshTime === "") {
            this.shopNextRefreshTime = null
        } else {
            let targetTime = Number(nextRefreshTime)
            if (isNaN(targetTime) || targetTime < 0) targetTime = 0
            this.shopNextRefreshTime = targetTime
        }
        this._lastShopRefreshRemainSecond = null
        this.updateShopRefreshTimeLabels(true)
    },
    getShopRefreshRemainTime() {
        if (this.shopNextRefreshTime == null) return null
        let currentTime = GameKit.TimeUtil.getCurrentTime()
        return Math.max(0, this.shopNextRefreshTime - currentTime)
    },
    updateShopRefreshTimeLabels(force) {
        if (!this.timeLabList || this.timeLabList.length <= 0) return
        let remain = this.getShopRefreshRemainTime()
        if (remain == null) return

        let remainSecond = Math.ceil(remain)
        if (!force && this._lastShopRefreshRemainSecond === remainSecond) return
        this._lastShopRefreshRemainSecond = remainSecond

        let timeStr = GameKit.TimeUtil.FormatRemainTimeSimple(remain, false)
        this.timeLabList.forEach(function(label) {
            if (!label || !label.node || !label.node.isValid) return
            label.string = timeStr
        })
    },
    updateRefreshLabel() {
        if (!this.refreshLabel || !this.refreshLabel.node || !this.refreshLabel.node.isValid) return
        this.refreshLabel.string = this.refreshCashCount != null ? this.refreshCashCount.toString() : "0"
    },

    setItem(data,initFunc,items,parent){
        this.item = items ? items.node : prefab
        if (this.item) this.item.node.active = false
        
        let index = 0
        data.forEach(function (id) {
            let itemHandle = cc.instantiate(this.item)
            itemHandle.active = true
            itemHandle.parent = parent

            let scItem = itemHandle.getComponent(ScrollViewItem)
            scItem.index = index
            scItem.id = id
            scItem.registerInit(initFunc)
            if (initFunc) initFunc(scItem.index, scItem.id, scItem.node)
            index++
        }.bind(this))
    },
    //闄愭椂鍗＄墝
    initsubjectPage(){
        let subjectActivityMeta=Game.ActivityManager.GetActiveActivity(Meta.ActivityMeta.Types.Pay,Meta.ActivityMeta.SubTypes.SubjectCard)
        // console.log(subjectActivityMeta);
        if(subjectActivityMeta){
            this.subjectItem.updatePanel(subjectActivityMeta)
            this.subjectItem.node.active=true
        }else{
            this.subjectItem.node.active=false
        }
        //this.subjectItem.node.active=false
    },
    ///////////////////////////閽荤煶//////////////////////////
    initGemPage(){
        if (this.gemInited) return
        let gemSVData = new Array()
        for (var i = 0; i < 6; i++){
            gemSVData.push(i+1)
        }
        this.setItem(gemSVData, this.initGemItem.bind(this),this.gemSVItem,this.gemNode)

        //console.log(Meta.ShopMeta.GetByType(Meta.ShopMeta.Types.Spin))
        this.gemInited = true
    },

    initGemItem(index, id, node){
        //////////杩欓噷闇€瑕佷慨鏀?/////////琛ㄦ柟娉?///闇€瑕佹绱㈠疂鐭宠〃
        let meta = Meta.ShopMeta.GetByTypeIndex(Meta.ShopMeta.Types.Gem, index)
        let oldMeta = meta
        // if (this.activityMeta && this.activityMeta.ShopIds().spin != null) {
        //     meta = Meta.MetaManager.GetMeta(Meta.MetaType.Shop, this.activityMeta.ShopIds().spin[index])
        // }
        let gemItem = node.getComponent("ShopGemItem")
        let icon = this.shopIconNode.getGemSprite(index)
        gemItem.updatePanel(meta, id, icon, oldMeta)
    },
    ///////////////////////////姣忔棩鐗逛环//////////////////////////
    initSalePage(){
        if (this.saleInited) return
        let saleSVData = new Array()
        for (var i = 0; i < this.saleServerMeta.length; i++){
            saleSVData.push(i+1)
        }
        
        this.setItem(saleSVData, this.initSaleItem.bind(this),this.saleSVItem,this.saleNode)

        //console.log(Meta.ShopMeta.GetByType(Meta.ShopMeta.Types.Spin))
        this.saleInited = true
    },

    initSaleItem(index, id, node){
        //////////杩欓噷闇€瑕佷慨鏀?/////////琛ㄦ柟娉?///闇€瑕佹绱㈠疂鐭宠〃
        let meta = Meta.ShopMeta.GetByTypeIndex(Meta.ShopMeta.Types.Sale, index)
        let oldMeta = meta
        // if (this.activityMeta && this.activityMeta.ShopIds().spin != null) {
        //     meta = Meta.MetaManager.GetMeta(Meta.MetaType.Shop, this.activityMeta.ShopIds().spin[index])
        // }
        //console.log(index,id,"鐗逛环",meta,this.saleServerMeta[index]);
        let saleItem = node.getComponent("ShopSaleItem")
        saleItem.updatePanel(this.saleServerMeta[index], id,meta)
    },
        
    ///////////////////////////姣忔棩鐑攢//////////////////////////
    initHotPage(){
        if (this.hotInited) return
        let hotSVData = new Array()
        var self = this
        for (var i = 0; i < this.hotServerMeta.length; i++){
            hotSVData.push(i+1)
        }
        this.setItem(hotSVData, this.initHotItem.bind(this),this.hotSVItem,this.hotNode)

        //console.log(Meta.ShopMeta.GetByType(Meta.ShopMeta.Types.Spin))
        this.hotInited = true
    },

    initHotItem(index, id, node){
        //////////杩欓噷闇€瑕佷慨鏀?/////////琛ㄦ柟娉?///闇€瑕佹绱㈠疂鐭宠〃
        let meta = Meta.ShopMeta.GetByTypeIndex(Meta.ShopMeta.Types.Hot, index)
        let oldMeta = meta
        // if (this.activityMeta && this.activityMeta.ShopIds().spin != null) {
        //     meta = Meta.MetaManager.GetMeta(Meta.MetaType.Shop, this.activityMeta.ShopIds().spin[index])
        // }
        let hotItem = node.getComponent("ShopHotItem")

        hotItem.updatePanel(this.hotServerMeta[index], id,meta)
    },
    /////////////////////////////////////////////////
    initSpinPage(){
        if (this.spinInited) return
        let spinSVData = new Array()
        var self = this
        for (var i = 0; i < 6; i++){
            spinSVData.push(i+1)
        }
        this.setItem(spinSVData, this.initSpinItem.bind(this),this.spinSVItem,this.spinPageNode)

        //console.log(Meta.ShopMeta.GetByType(Meta.ShopMeta.Types.Spin))
        this.spinInited = true
    },

    initSpinItem(index, id, node){
        let meta = Meta.ShopMeta.GetByTypeIndex(Meta.ShopMeta.Types.Spin, index)
        let oldMeta = meta
        if (this.activityMeta && this.activityMeta.ShopIds().spin != null) {
            meta = Meta.MetaManager.GetMeta(Meta.MetaType.Shop, this.activityMeta.ShopIds().spin[index])
        }
        let spinItem = node.getComponent("ShopSpinItem")
        let icon = this.shopIconNode.getSpinSprite(index)
        spinItem.updatePanel(meta, id, icon, oldMeta)
    },
    
    initCoinPage(){
        if (this.coinInited) return
        let coinSVData = new Array()
        var self = this
        for (var i = 0; i < 6; i++){
            coinSVData.push(i+1)
        }
        this.setItem(coinSVData, this.initCoinItem.bind(this),this.coinSVItem,this.coinPageNode)

        this.levelText.string = String.format(GameKit.i18n.t("CoinShopLevel"), Game.SUserVillage.MapId())
        this.coinInited = true
    },

    initCoinItem(index, id, node){
        let meta = Meta.ShopMeta.GetByTypeIndex(Meta.ShopMeta.Types.ShopCoin, index)
        let oldMeta = meta
        if (this.activityMeta && this.activityMeta.ShopIds().coin != null) {
            meta = Meta.MetaManager.GetMeta(Meta.MetaType.Shop, this.activityMeta.ShopIds().coin[index])
        }
        let coinItem = node.getComponent("ShopCoinItem")
        let icon = this.shopIconNode.getCoinSprite(index)
        
        coinItem.updatePanel(meta, index, icon, oldMeta)
        
    },

    initChestPage(){
        if (this.chestInited) return
        let chestSVData = new Array()
        var self = this
        for (var i = 0; i < 3; i++){
            chestSVData.push(i+1)
        }
        if (!AppKit.ADWrap.AdEnabled() || Game.SUserVillage.MapId() < G.GameConfig.FreeChestLevel) {
           // this.chestFree.node.active = false
            //this.chestSVTool.startPos = 0
        }
        this.setItem(chestSVData, this.initChestItem.bind(this),this.chestSVItem,this.chestPageNode)
        this.chestFree.updateAdPanel(this.shopIconNode.getChestSprite(3))
        this.chestMagical.updateAdMagicalPanel(this.shopIconNode.getChestSprite(4), Meta.ShopMeta.GetByTypeIndex(Meta.ShopMeta.Types.PayChest, 0))
        this.chestInited = true
    },
    //灏忎笐绠卞瓙
    initJockerChestPage(){
        if (this.jockerChestInited) return
        let chestSVData = new Array()
        var self = this
        let metas = Meta.ShopMeta.GetByType(Meta.ShopMeta.Types.PayJocker);
        metas.sort((a,b)=>{
            return a.DefaultPrice()-b.DefaultPrice()
        })
        let count=Math.min(metas.length,6);
        for (var i = 0; i < count; i++){
            chestSVData.push(metas[i]._data.count)
        }

        this.setItem(chestSVData, this.initJockerChestItem.bind(this),this.jockersItem,this.jockerChestPage)

        this.jockerChestInited=true
    },
    initJockerChestItem(index, id, node){
        let meta = Meta.ShopMeta.GetByTypeCount(Meta.ShopMeta.Types.PayJocker, id)
        let chestItem = node.getComponent("ShopJockerChestItem")
        // let icon = this.shopIconNode.getJockerSprite(index)

        let idStr=meta.Id().toString();
        let packId=parseInt(idStr.charAt(idStr.length-1));
        let icon = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.RandomPack, packId.toString())

        // let chest_meta = Meta.MetaManager.GetMeta(Meta.MetaType.CardChest, 8)
        
        chestItem.updatePanel(meta, index, icon,meta.IsHot())
    },
    initChestItem(index, id, node){
        let meta = Meta.ShopMeta.GetByTypeIndex(Meta.ShopMeta.Types.Chest, index)
        let chestItem = node.getComponent("ShopChestItem")
        let icon = this.shopIconNode.getChestSprite(index)
        
        chestItem.updatePanel(meta, id, icon)
    },

    initTreatPage(){
        if (this.treatInited) return
        let treatSVData = new Array()
        var self = this
        for (var i = 0; i < 10; i++){
            treatSVData.push(i+1)
        }
        this.setItem(treatSVData, this.initTreatItem.bind(this),this.treatSVItem,this.treatPageNode)
        this.treatInited = true
    },

    initTreatItem(index, id, node){
        let meta = Meta.ShopMeta.GetByTypeIndex(Meta.ShopMeta.Types.Treat, index)
        let oldMeta = meta
        if (this.activityMeta && this.activityMeta.ShopIds().treat != null) {
            meta = Meta.MetaManager.GetMeta(Meta.MetaType.Shop, this.activityMeta.ShopIds().treat[index])
        }
        let treatItem = node.getComponent("ShopTreatItem")
        let icon = this.shopIconNode.getTreatSprite(index)
        
        treatItem.updatePanel(meta, index, icon, oldMeta)
    },

    initShieldPage() {
        for (let i = 0; i< 5; i++) {
            let shopMeta = Meta.MetaManager.GetMeta(Meta.MetaType.Shop, 1201 + i)
            this.shieldPrices[i].string = shopMeta.PriceString()
        }
    },
    OnClickShieldBuy(e, index) {
        let shopId = 1200 + parseInt(index)
        let shopMeta = Meta.MetaManager.GetMeta(Meta.MetaType.Shop, shopId)
        AppKit.PaymentWrap.Pay(shopMeta.Name(), function(ok) {
            if (ok) {
                UIRoot.instance.openChildWindow("PaySuccessWindow", {from:"shield", showCallback: (wnd) => {
                    wnd.addOnCloseFunc(() => {
                        UIRoot.instance.closeChildWindow("ShopWindow")
                    })
                }})
                GameKit.SoundManager.playSound("item_purchased")

                AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"shield", name: shopMeta.Name(), phase: 1})
            } else {
                AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"shield", name: shopMeta.Name(), phase: -1})
            }
        }.bind(this))

        AppKit.LogEventWrap.logEvent("ShopDetail", {itemType:"shield", name: shopMeta.Name(), phase: 0})
    },

    //鎵撳紑鐣岄潰鏄剧ず
    onOpenShow(){
        //this.showChestPage()
        //if (!AppKit.PaymentWrap.PayVisiable()) return
        //this.showSpinPage()
        //this.showCoinPage()
        //this.showShieldPage()
        //this.showTreatPage()
        this.showGemPage();
        this.showSalePage();
        this.showHotPage();
    },

    // GEM
    showGemPage(){
        this.activityText.node.active = (this.activityMeta && this.activityMeta.ShopIds().spin != null)
        this.gemPageNode.active = true
        this.disabledIOS.node.active = !AppKit.PaymentWrap.PayEnabled()
        this.initGemPage()
    },
    // Sale
    showSalePage(){
        this.activityText.node.active = (this.activityMeta && this.activityMeta.ShopIds().spin != null)
        this.salePageNode.active = true
        this.disabledIOS.node.active = !AppKit.PaymentWrap.PayEnabled()
        this.initSalePage()
    },
    // HOT
    showHotPage(){
        this.activityText.node.active = (this.activityMeta && this.activityMeta.ShopIds().spin != null)
        this.hotPageNode.active = true
        this.disabledIOS.node.active = !AppKit.PaymentWrap.PayEnabled()
        this.initHotPage()
    },
    // Spin
    showSpinPage(){
        this.activityText.node.active = (this.activityMeta && this.activityMeta.ShopIds().spin != null)
        this.spinPageNode.active = true
        this.disabledIOS.node.active = !AppKit.PaymentWrap.PayEnabled()
        this.initSpinPage()
    },

    // Coin
    showCoinPage(){
        this.coinShopText.active = !(this.activityMeta && this.activityMeta.ShopIds().coin != null)
        this.levelText.node.active = !(this.activityMeta && this.activityMeta.ShopIds().coin != null)
        this.activityText.node.active = (this.activityMeta && this.activityMeta.ShopIds().coin != null)
        this.coinPageNode.active = true
        this.disabledIOS.node.active = !AppKit.PaymentWrap.PayEnabled()
        this.initCoinPage()
    },

    //Shield
    showShieldPage(){
        this.shieldPageNode.active = true
        this.disabledIOS.node.active = !AppKit.PaymentWrap.PayEnabled()
        this.initShieldPage()
    },

    // Chest
    showChestPage(){
        if (Game.SUserVillage.MapId() < G.GameConstance.cardSystemStartLevel) {
            this.chestDisable.active = true
            return
        }
        this.chestPageNode.active = true
        this.initChestPage()
        //鏂扮殑灏忎笐绠?
        this.initJockerChestPage()
    },

    // Treat
    showTreatPage(){
        if (Game.SUserVillage.MapId() < G.GameConstance.servantSystemStartLevel) {
            this.treatDisable.active = true
            return
        }
        this.activityText.node.active = (this.activityMeta && this.activityMeta.ShopIds().treat != null)
        this.treatPageNode.active = true
        this.disabledIOS.node.active = !AppKit.PaymentWrap.PayEnabled()
        this.initTreatPage()
    },

    refreshShopListData() {
        this.refreshSubjectPage()
        if (this.saleInited) {
            this.refreshSalePageItems()
        }
        if (this.hotInited) {
            this.refreshHotPageItems()
        }
    },

    refreshSubjectPage() {
        this.activityMeta = Game.ActivityManager.GetActiveShopActivity()
        this.initsubjectPage()
    },

    refreshSalePageItems() {
        this.refreshShopItemNodes(this.saleNode, this.saleServerMeta, "ShopSaleItem", this.initSaleItem.bind(this))
    },

    refreshHotPageItems() {
        this.refreshShopItemNodes(this.hotNode, this.hotServerMeta, "ShopHotItem", this.initHotItem.bind(this))
    },

    refreshShopItemNodes(parentNode, serverMetas, componentName, initFunc) {
        if (!parentNode || !parentNode.isValid) return
        if (!serverMetas) return

        let itemNodes = parentNode.children.filter(function(child) {
            return child && child.active && child.getComponent(componentName)
        })

        if (itemNodes.length !== serverMetas.length) {
            this.resetShopItemNodes(parentNode, componentName)
            if (parentNode === this.saleNode) {
                this.saleInited = false
                this.initSalePage()
            } else if (parentNode === this.hotNode) {
                this.hotInited = false
                this.initHotPage()
            }
            return
        }

        itemNodes.forEach(function(node, index) {
            if (initFunc) initFunc(index, index + 1, node)
        })
    },

    resetShopItemNodes(parentNode, componentName) {
        if (!parentNode || !parentNode.children) return
        parentNode.children.slice().forEach(function(child) {
            if (!child) return
            if (!child.getComponent || !child.getComponent(componentName)) return
            if (child === this.saleSVItem.node || child === this.hotSVItem.node || child === this.gemSVItem.node) return
            child.destroy()
        }.bind(this))
    },
    //鍒锋柊鍟嗗簵鍟嗗搧鐐瑰嚮
    onClickRefresh(){
        if(Game.ContentCheck.CheckContent(new Game.Content(7,0,this.refreshCashCount))){
            let req = SR.SRShop.RefreshHot();
            req.SetCallBack((res)=>{
                console.log("need refresh data", res);
                this.refresh()
            })
            req.Send();
        }
        
    },
    callClose() {
        this.closeAnim()
    },

});
