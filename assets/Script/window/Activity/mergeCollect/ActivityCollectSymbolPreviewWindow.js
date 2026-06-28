/**
 * 收集活动 —— 符号预览窗口（mergeCollect 版本）
 * 展示当前收集等级的奖励预览列表，包含基础奖励和限时奖励。
 * top1Node 固定展示最高等级（maxId）奖励，list 虚拟列表展示中间等级。
 */
var List = require("List");
cce.Window({

    properties: {
        /** 最高等级奖励展示节点（固定在列表顶部） */
        top1Node:cc.Node,
        /** 活动剩余时间标签 */
        labelTimer: cc.Label,
        /** 虚拟滚动列表组件 */
        list:List,
        /** 收集进度条 */
        progressBar:cc.ProgressBar,
        /** 收集符号图标 */
        icon:cc.Sprite
    },

    statics: {
        windowPath: "Activity/newcollect/ActivityCollectSymbolPreviewWindow",
    },

    /**
     * 窗口显示时初始化数据和视图
     * @param {Object} showParams - 包含 meta（活动元数据）
     */
    onShow(showParams) {
        this.meta = showParams.meta
        this.activityId = this.meta.Id()
        this.metaParam = this.meta.Param()
        this.userdata = Game.SUserActivity.GetActivityData(this.activityId)

        console.log(this.userdata);
        

        // --- 调试用，正式环境请注释 ---
        // this.userdata.currentId=38
        // this.userdata.currentId=2
        // this.userdata.limitedTime=GameKit.TimeUtil.getCurrentTime()+10

        // 用户数据为空时直接返回
        if(!this.userdata||Object.keys(this.userdata).length===0){
            console.log(this.activityId,"userdata is null",this.userdata);
            return
        }

        // 获取收集符号 ID 并设置图标
        this.symbolId = this.metaParam.symbolId || this.metaParam.showSymbolId
        this.icon.spriteFrame = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.SlotSymbol, this.symbolId.toString())

        // 加载背景图片（支持 http 远程图片和本地资源）
        let img = this.meta.Image()
        if(img){
            if (img.startsWith("http")) {
                cce.loaderLoad({url: img, type: "png"}, function (err, v) {
                    if (err != null) { Logs.Warning(err); return }
                    if (!this.spBg || !this.node) return
                    this.spBg.spriteFrame = new cc.SpriteFrame(v)
                }.bind(this))
            } else {
                let resName = 'res/Activity/images/' + img
                cce.loadRes(resName, cc.SpriteFrame, function (err, v) {
                    if (err != null) { Logs.Warning(err); return }
                    if (!this.spBg || !this.node) return
                    this.spBg.spriteFrame = v
                }.bind(this))
            }
        }

        // 收集最大等级
        let maxId=Game.ActivityManager.Constance.slotCollectMaxId
        // 当前收集等级
        let currentId=this.userdata.currentId||1
        // 列表最多展示等级数量
        let windowSize = 5
        // 展示区间要求：最大值必须 < maxId（maxId 由 top1Node 单独展示）；不足 5 个时向前回退补齐
        let maxShowId = Math.min(currentId + windowSize - 1, maxId - 1)
        let minId = maxShowId - windowSize + 1
        if (minId < 1) {
            minId = 1
            maxShowId = Math.min(maxId - 1, minId + windowSize - 1)
        }
        this.previewMinId = minId
        this.previewMaxId = maxShowId

        // 设置进度条：currentId 从 1 起算，1 级时进度应为 0，达到 maxId 时为 1
        this.progressBar.progress = maxId > 1 ? (currentId - 1) / (maxId - 1) : 0

        // 设置列表项数量并渲染最高等级节点
        this.list.numItems = Math.max(0, this.previewMaxId - this.previewMinId + 1)
        this.showItemNode(this.top1Node,maxId)

        // 初始化活动倒计时
        this.leftTime = 0
        this.update(0)
    },

    /**
     * List 虚拟列表项渲染回调
     * @param {cc.Node} node - 列表项节点
     * @param {number} index - 列表索引（0 = 最高展示等级）
     */
    onItemRender(node,index){
        // 倒序映射：index 0 对应 previewMaxId，依次递减
        let itemId = this.previewMaxId - index
        this.showItemNode(node,itemId)
    },

    /**
     * 渲染单个等级奖励项
     * @param {cc.Node} node - 奖励项节点（列表项或 top1Node）
     * @param {number} itemId - 收集等级 ID
     *
     * 节点子结构：
     *   bg       - 选中高亮背景（仅当前等级显示）
     *   item1    - 基础奖励 ContentModel
     *   item2    - 限时奖励 ContentModel（含 timespr 图标、timelabel 倒计时标签）
     *   plus     - "+" 连接符节点（有限时奖励时显示）
     */
    showItemNode(node,itemId){
        // 获取该等级的基础奖励和限时奖励配置
        let typeLimtStr = Meta.ActivityParamsMeta.Types.SlotCollectLimitedReward;
        let typeStr = Meta.ActivityParamsMeta.Types.SlotCollectReward;
        let rewardReward = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(typeStr, itemId))
        let rewardLimt = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(typeLimtStr, itemId))

        let limitTime=Meta.ActivityParamsMeta.GetValue("slotCollectLimitedTime", itemId)
        

        // 查找子节点
        let selectBg = GameKit.ControllerTable.GetNode(node, "bg")
        let item1 = GameKit.ControllerTable.GetNode(node, "item1")
        let item2 = GameKit.ControllerTable.GetNode(node, "item2")
        let plus = GameKit.ControllerTable.GetNode(node, "plus")

        // 当前等级高亮背景
        if(itemId==this.userdata.currentId){
            selectBg.active=true
        }else{
            selectBg.active=false
        }

        // 基础奖励始终展示
        item1.getComponent("ContentModel").show(rewardReward)

        // 有限时奖励配置时展示 item2 + plus
        if(rewardLimt){
            item2.getComponent("ContentModel").show(rewardLimt)
            plus.active=true

            // 限时图标：有限时配置才显示
            let timespr=GameKit.ControllerTable.GetNode(item2, "timespr")
            if(limitTime){
                timespr.active=true
            }else{
                timespr.active=false
            }

            // 限时倒计时标签：
            //  - 当前等级：显示 userdata.limitedTime 到现在的实时倒计时；到期时隐藏 item2 + plus
            //  - 非当前等级：显示配置的静态限时总时长
            let timeLabel = GameKit.ControllerTable.GetComponent(item2, "timelabel",cc.Label)
            if(timeLabel&&timespr.active){
                if(itemId==this.userdata.currentId){
                    this.userdata.limitedTime=limitTime+10 // --- 调试用，正式环境请注释 ---
                    let remain = (this.userdata.limitedTime||0) - GameKit.TimeUtil.getCurrentTime()
                    if(remain<=0){
                        // 到期：隐藏限时奖励
                        item2.active=false
                        plus.active=false
                        this._currentTimeLabel = null
                        this._currentItem2 = null
                        this._currentPlus = null
                    }else{
                        timeLabel.string = GameKit.TimeUtil.FormatRemainTimeSimple(remain, true)
                        // 记录当前等级的相关节点，用于 update() 每帧刷新倒计时和到期处理
                        this._currentTimeLabel = timeLabel
                        this._currentItem2 = item2
                        this._currentPlus = plus
                    }
                }else{
                    timeLabel.string = GameKit.TimeUtil.FormatRemainTimeSimple(limitTime, false)
                }
            }

        }else{
            // 无限时奖励，隐藏相关节点
            item2.active=false
            plus.active=false
        }
    },

    /**窗口关闭回调 */
    onClose() {

    },

    /**
     * 每帧更新：刷新活动剩余时间倒计时标签
     * 当剩余时间 <= 0 时停止更新
     */
    update() {
        if (this.leftTime != null) {

            let currentTime = GameKit.TimeUtil.getCurrentTime()
            this.leftTime = 0

            this.leftTime = this.meta.EndTime() - currentTime

            this.labelTimer.string = GameKit.i18n.t("ActivityTimeleft") + " " + GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, true)

            if (this.leftTime <= 0) {
                this.leftTime = null
            }
        }

        // 每帧刷新当前等级的限时倒计时；到期后隐藏限时奖励节点
        if (this._currentTimeLabel && cc.isValid(this._currentTimeLabel.node) && this.userdata && this.userdata.limitedTime) {
            let remain = this.userdata.limitedTime - GameKit.TimeUtil.getCurrentTime()
            if (remain <= 0) {
                if (this._currentItem2 && cc.isValid(this._currentItem2)) this._currentItem2.active = false
                if (this._currentPlus && cc.isValid(this._currentPlus)) this._currentPlus.active = false
                this._currentTimeLabel = null
                this._currentItem2 = null
                this._currentPlus = null
            } else {
                this._currentTimeLabel.string = GameKit.TimeUtil.FormatRemainTimeSimple(remain, true)
            }
        }
    },

    /**点击关闭按钮 */
    close_window() {
        this.closeAnim()
    },
});