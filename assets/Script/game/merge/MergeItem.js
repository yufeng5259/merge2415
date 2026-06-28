/**
 * 棋盘单格棋子视图与数据入口。
 * - 表现：图标、环境（蛛网/沙子）、附加奖励、皇冠、生成器冷却与闪光等。
 * - 扩展能力：见 capabilities/，通过 _registerCapability 挂载；生成器逻辑在 MergeGeneratorCapability。
 * - 双击决策：resolveSameCellDoubleTap，由 LevelMergeNode 根据返回的 MergeDoubleTapIntent 执行弹窗/生成/收集。
 */
var MergeTypes = require('MergeTypes')
var MergeTileFunctionUtil = require('./MergeTileFunctionUtil')
var MergeTileCapabilityKeys = require('./capabilities/MergeTileCapabilityKeys')
var MergeGeneratorCapability = require('./capabilities/MergeGeneratorCapability')

cc.Class({
    extends: cc.Component,

    properties: {
        mergeId: {
            tooltip: '合并id',
            default: 0,
        },
        bottomRect: {
            tooltip: '底部方框',
            type: cc.Node,
            default: null,
        },
        icon: {
            tooltip: '图标',
            type: cc.Sprite,
            default: null,
        },
        // icon_bubble: {
        //     tooltip: '图标Bubble',
        //     type: cc.Node,
        //     default: null,
        // },
        bubble_anim: {
            tooltip: '图标Bubble动画',
            type: sp.Skeleton,
            default: null,
        },
        icon_bubble_anim: {
            tooltip: '挂载在动画下的icon',
            type:cc.Sprite,
            default: null,
        },
        //有的图标是动画显示，icon和iconanim只能显示一个
        iconAnim: {
            tooltip: '图标动画',
            type: sp.Skeleton,
            default: null,
        },
        envStatus: {
            tooltip: '环境状态,0表示没有环境,1表示蜘蛛网,大于1表示沙子',
            type: cc.Integer,
            default: 0,
        },
        envIcon: {
            tooltip: '环境图标',
            type: cc.Sprite,
            default: null,
        },
        addtionId: {
            tooltip: '附加奖励id,-1表示没有附加奖励',
            type: cc.Integer,
            default: -1,
        },
        additionIcon: {
            tooltip: '附加奖励图标',
            type: cc.Sprite,
            default: null,
        },
        additionLabel: {
            tooltip: '附加奖励标签',
            type: cc.Label,
            default: null,
        },
        okIcon: {
            tooltip: '完成图标',
            type: cc.Sprite,
            default: null,
        },
        energyicon: {
            tooltip: '能量图标',
            type: cc.Sprite,
            default: null,
        },
        icon_lock: {
            tooltip: '锁定图标',
            type: cc.Sprite,
            default: null,
        },
        hg: {
            tooltip: '皇冠，合到最高级后显示',
            type: cc.Node,
            default: null,
        },
        clock: {
            tooltip: '倒计时时钟',
            type: cc.ProgressBar,
            default: null,
        },
        shiningAnim: {
            tooltip: '闪光动画',
            type: sp.Skeleton,
            default: null,
        },
        cooking:{
            tooltip: '烹饪节点',
            type: cc.Node,
            default: null,
        }
    },

    // -------------------------------------------------------------------------
    // 生命周期
    // -------------------------------------------------------------------------

    onLoad() {
        this.BASE_ANIM_URL="res/merge/anim/"
        this._iconAnimLoadKey = 0
        this.hideIconAnim()
        /** @type {number} 棋盘行 */
        this.tx = -1
        /** @type {number} 棋盘列 */
        this.ty = -1
        /** 附加图标抖动动画用的初始 x */
        this.initAdditionX = this.additionIcon.node.x
        this.HideShiningAnim()
        if (this.okIcon) this.okIcon.node.active = false
        if (this.energyicon) this.energyicon.node.active = false
        if (this.clock) this.clock.node.active = false
        if (this.hg) this.hg.node.active = false
        if (this.cooking) this.cooking.active = false
        this.hideBubbleAnim()
        this.bottomRect.active=false

        /** @type {Object.<string, object>} key -> capability 实例 */
        this._capabilities = {}
        this._registerCapability(new MergeGeneratorCapability())
        // 新能力：this._registerCapability(new XxxCapability())
    },
    showCooking(meta){
        if (!this.cooking) return
        meta = meta || Meta.MetaManager.GetMeta(Meta.MetaType.MergeElements, this.mergeId)
        let show = false
        let cookingData = null
        let isCooking = false
        let isDone = false
        if (meta && meta.FunctionType() === MergeTypes.MergeFunctionType.COOKING) {
            let cookingId = Game.SUserMerge.getGeneratorIdByMergeTilePos(this.tx, this.ty)
            cookingData = cookingId ? Game.SUserMerge.GetCookingState(cookingId) : null
            show = !!(cookingData && cookingData.status == "cooking")
            if (show) {
                isDone = GameKit.TimeUtil.getCurrentTime() >= cookingData.finishTime
                isCooking = !isDone
            }
        }
        this.cooking.active = show
        this.cookingTanhao = GameKit.ControllerTable.GetNode(this.cooking, "tanhao")
        this.cookingCycle = GameKit.ControllerTable.GetNode(this.cooking, "cycle")
        this.cookingTimeProgress = GameKit.ControllerTable.GetComponent(this.cooking, "time_progress", cc.ProgressBar)
        this.cookingTimeLabel = GameKit.ControllerTable.GetComponent(this.cooking, "time_label", cc.Label)
        this.cookingData = isCooking ? cookingData : null
        if (isCooking) {
            this.PlayIconAnim("animation", true)
        } else {
            this.resetIconAnimPose()
        }
        this.refreshCookingStateNodes(isCooking, isDone)
        this.refreshCookingProgress()
    },

    refreshCookingStateNodes(isCooking, isDone) {
        if (this.cookingTanhao) this.cookingTanhao.active = !!isDone
        if (this.cookingCycle) this.cookingCycle.active = !!isCooking
        if (this.cookingTimeProgress && this.cookingTimeProgress.node) {
            this.cookingTimeProgress.node.active = !!isCooking
        }
        if (this.cookingTimeLabel && this.cookingTimeLabel.node) {
            this.cookingTimeLabel.node.active = !!isCooking
        }
    },

    refreshCookingProgress() {
        if (!this.cookingData || !this.cookingTimeProgress) return
        let currentTime = GameKit.TimeUtil.getCurrentTime()
        let totalTime = Math.max(0, this.cookingData.finishTime - this.cookingData.startTime)
        let leftTime = Math.max(0, this.cookingData.finishTime - currentTime)
        let progress = totalTime > 0 ? (totalTime - leftTime) / totalTime : 1
        this.cookingTimeProgress.progress = Math.min(1, Math.max(0, progress))
        if (this.cookingTimeLabel) {
            this.cookingTimeLabel.string = GameKit.TimeUtil.FormatRemainTimeSimple(leftTime, false)
        }
        if (leftTime <= 0) {
            this.cookingData = null
            this.resetIconAnimPose()
            this.refreshCookingStateNodes(false, true)
        }
    },

    update(dt) {
        this._forEachCapability((c) => {
            if (c.update) c.update(dt)
        })
        if (this.cooking && this.cooking.active) {
            this.refreshCookingProgress()
        }
    },

    // -------------------------------------------------------------------------
    // 能力（Capability）注册与刷新
    // -------------------------------------------------------------------------

    _registerCapability(capability) {
        capability.bind(this)
        this._capabilities[capability.key] = capability
    },

    /**
     * @param {string} key MergeTileCapabilityKeys 中的常量
     * @returns {object|null}
     */
    getCapability(key) {
        return this._capabilities[key] || null
    },

    /** 遍历已注册能力 */
    _forEachCapability(fn) {
        for (let k in this._capabilities) {
            fn(this._capabilities[k], k)
        }
    },

    /** mergeId / env / 格子坐标变化后刷新各能力（冷却条、置灰、可产出闪光等） */
    refreshCapabilities() {
        this._forEachCapability((c) => {
            if (c.onTileDataChanged) c.onTileDataChanged()
        })
    },

    _getGeneratorCapability() {
        return this.getCapability(MergeTileCapabilityKeys.GENERATOR)
    },

    // -------------------------------------------------------------------------
    // 双击交互（策略在 Item，副作用在 LevelMergeNode）
    // -------------------------------------------------------------------------

    /**
     * 同格第二次点击（与上次选中同一节点）时的决策。
     * @param {{ endPosName: string, getEmptyTilePos: function(): cc.Vec2|null }} ctx
     * @returns {{ intent: string, mergeId?: number, gid?: *, generateTilePos?: cc.Vec2, fromTilePos?: {x:number,y:number}, instanceId?: *, remainingCount?: *, cellKey?: string, onetimeDestroy?: number }} 见 MergeDoubleTapIntent
     */
    resolveSameCellDoubleTap(ctx) {
        if (this.IsBubble()) {
            return { intent: MergeTypes.MergeDoubleTapIntent.BROKEN_BUBBLE, cellKey: ctx.endPosName }
        }
        let meta = Meta.MetaManager.GetMeta(Meta.MetaType.MergeElements, this.mergeId)
        if (MergeTileFunctionUtil.opensThreeToOneImmediately(meta)) {
            let cellkeyarr = ctx.endPosName.split('_')
            let tx = parseInt(cellkeyarr[0], 10)
            let ty = parseInt(cellkeyarr[1], 10)
            return { intent: MergeTypes.MergeDoubleTapIntent.OPEN_THREE_TO_ONE, mergeId: this.GetMergeId(), fromTilePos: { x: tx, y: ty },cellKey: ctx.endPosName }
        }
        let gen = this._getGeneratorCapability()
        if (gen) {
            let r = gen.tryResolveDoubleTapProduce(ctx)
            if (r) return r
        }else{
            
        }
        if (meta.FunctionType() === MergeTypes.MergeFunctionType.COOKING) {
            let cookingId = Game.SUserMerge.getGeneratorIdByMergeTilePos(this.tx, this.ty)
            let cookingData = cookingId ? Game.SUserMerge.GetCookingState(cookingId) : null
            if (cookingData && cookingData.status == "cooking" && GameKit.TimeUtil.getCurrentTime() >= cookingData.finishTime) {
                return { intent: MergeTypes.MergeDoubleTapIntent.COOKING_DONE, cellKey: ctx.endPosName }
            }
        }
        if (meta.FunctionType() === MergeTypes.MergeFunctionType.Hourglass) {
            return { intent: MergeTypes.MergeDoubleTapIntent.USE_HOURGLASS, cellKey: ctx.endPosName }
        }
        if (meta.IfCanSell() && meta.SellType() === MergeTypes.MergeActionType.COLLECT) {
            return { intent: MergeTypes.MergeDoubleTapIntent.COLLECT_SELL, cellKey: ctx.endPosName }
        }
        return { intent: MergeTypes.MergeDoubleTapIntent.NONE }
    },

    // -------------------------------------------------------------------------
    // 数据读写（存档 / 棋盘同步）
    // -------------------------------------------------------------------------

    GetMergeId() {
        return this.mergeId
    },

    GetEnvStatus() {
        return this.envStatus
    },

    GetAddtionId() {
        return this.addtionId
    },

    /** @returns {string} 格式 mergeId_envStatus_addtionId，如 1_-1_-1 */
    GetMergeData() {
        return this.mergeId + '_' + this.envStatus + '_' + this.addtionId
    },

    /** @param {string} mergeDataStr id_env_addition */
    SetMergeData(mergeDataStr) {
        let mergeData = mergeDataStr.split('_')
        this.mergeId = parseInt(mergeData[0], 10)
        this.envStatus = parseInt(mergeData[1], 10)
        this.addtionId = parseInt(mergeData[2], 10)
    },

    /**
     * 有环境贴图显示时阶段 id 为 null（被环境遮挡不可参与合成链展示）
     * @returns {number|null}
     */
    GetMergeStageId() {
        return this.envIcon.node.active ? null : this.mergeId
    },
    /**
     * 停止所有动作
     */
    StopAllActions() {
        // cc.Tween.stopAllByTarget(this.node)
        cc.Tween.stopAllByTarget(this.icon.node)
    },

    hideIconAnim() {
        if (this.iconAnim && this.iconAnim.node) {
            this.iconAnim.node.active = false
        }
    },

    tryShowIconAnim(meta) {
        this._iconAnimLoadKey = (this._iconAnimLoadKey || 0) + 1
        let loadKey = this._iconAnimLoadKey
        this.hideIconAnim()
        if (this.icon && this.icon.node) {
            this.icon.node.active = this.mergeId > 0 && !this.IsBubble()
        }
        
        if (this.IsBubble() || !meta || !this.iconAnim || !this.iconAnim.node || !meta.Iconspine) return
        let iconSpine = meta.Iconspine()
        if (!iconSpine) return
        let resName = this.BASE_ANIM_URL + iconSpine
        cce.loadRes(resName, sp.SkeletonData, (err, skeletonData) => {
            if (loadKey !== this._iconAnimLoadKey || !cc.isValid(this.node)) return
            if (err || !skeletonData) {
                console.log('load anim fail', resName, err);
                
                this.hideIconAnim()
                if (this.icon && this.icon.node) {
                    this.icon.node.active = this.mergeId > 0 && !this.IsBubble()
                }
                return
            }
            this.iconAnim.skeletonData = skeletonData
            this.iconAnim.node.active = true
            if (this.icon && this.icon.node) {
                this.icon.node.active = false
            }
            this.iconAnim.clearTracks()
            this.iconAnim.setToSetupPose()
            if (this.cookingData) {
                this.PlayIconAnim("animation", true)
            }
        })
    },

    resetIconAnimPose() {
        if (!this.iconAnim || !this.iconAnim.node || !this.iconAnim.skeletonData) return
        this.iconAnim.clearTracks()
        this.iconAnim.setToSetupPose()
    },

    /**
     * 播放当前棋子 iconSpine 资源中的指定动画。
     * 需要先通过 InitMergeItem/setIcon 触发 Iconspine() 资源加载；如果资源还没加载完成、
     * 当前棋子没有 iconAnim 组件、动画名为空，或动画不存在，则不会播放。
     * @param {string} animName Spine 动画名称，例如 "animation"。
     * @param {boolean} [loop=false] 是否循环播放。
     * @returns {boolean} true 表示已成功开始播放；false 表示当前条件不满足或动画不存在。
     */
    PlayIconAnim(animName, loop = false) {
        if (!this.iconAnim || !this.iconAnim.node || !this.iconAnim.skeletonData || !animName) return false
        if (this.iconAnim.findAnimation && !this.iconAnim.findAnimation(animName)) return false
        this.iconAnim.node.active = true
        if (this.icon && this.icon.node) {
            this.icon.node.active = false
        }
        this.iconAnim.setAnimation(0, animName, loop)
        return true
    },


    /**
     * 从棋盘数据串初始化整格表现（图标、环境、附加、皇冠、生成器 UI）。
     * @param {number} tx 行
     * @param {number} ty 列
     * @param {string} dataStr 如 id_env_addition 或带 = 后缀的服务器段（只取 = 前一段）
     */
    InitMergeItem(tx, ty, dataStr) {
        this.node.name = tx + '_' + ty
        this.setTilePos(tx, ty)

        // console.log(dataStr,"dataStr",Game.SUserMerge.Data().data[tx+"_"+ty],"pos",tx+"_"+ty);
        
        

        let mergeDataStr =Game.SUserMerge.ParseMergeMapData(dataStr)

        // let mdstr = Game.SUserMerge.Data().data[tx+"_"+ty].split('=')[0]
        // if(mdstr.split('_')[0]!=mergeDataStr.split('_')[0]){
        //     console.error(dataStr,"报错了，gid不一致",Game.SUserMerge.Data().data[tx+"_"+ty],"pos",tx+"_"+ty);
        // }else{
        //     console.log(dataStr,"gid一致",Game.SUserMerge.Data().data[tx+"_"+ty],"pos",tx+"_"+ty);
        // }

        let isBubble = this.IsBubble()
        if (isBubble) {
            this.showBubbleIdle()
        } else {
            this.hideBubbleAnim()
        }
        

        this.SetMergeData(mergeDataStr)
        let meta = Meta.MetaManager.GetMeta(Meta.MetaType.MergeElements, this.mergeId)
        this.icon.spriteFrame = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.MergeIcon, meta.Icon())
        this.icon_bubble_anim.spriteFrame=this.icon.spriteFrame
        this.icon.node.setPosition(0, 0)
        this.icon.node.setScale(1, 1)
        this.icon.node.active = this.mergeId > 0 && !isBubble
        this.tryShowIconAnim(meta)

        let bgMeta = Meta.MetaManager.GetMeta(Meta.MetaType.MergeBgElements, this.envStatus)
        if (bgMeta) {
            this.envIcon.spriteFrame = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.MergeIconBg, bgMeta.Icon())
            this.envIcon.node.active = true

            let additionMeta = Meta.MetaManager.GetMeta(Meta.MetaType.MergeElements, this.addtionId)
            if (additionMeta && !bgMeta.IsHalfSand()) {
                this.additionIcon.spriteFrame = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.MergeIcon, additionMeta.Icon())
                this.additionIcon.node.active = true
            } else {
                this.additionIcon.node.active = false
            }
        } else {
            this.envIcon.node.active = false
            this.additionIcon.node.active = false
        }

        this.icon_lock.node.active = this.additionIcon.node.active
        this.hg.node.active = this.envStatus === -1 && (meta.IsMaxLevel()||meta.PrevId()!==-1&&meta.NextId()==-1);

        this.HideShiningAnim()
        this.refreshCapabilities()
        this.showCooking(meta)

        // console.log('InitMergeItem',this.mergeId,this.envStatus,this.addtionId);
        
    },
    /**半透明化 */
    HalfTransparent() {
        this.icon.node.opacity = 128
    },
    /**恢复透明 */
    RestoreTransparent() {
        this.icon.node.opacity = 255
    },

    /** @deprecated 使用 refreshCapabilities */
    InitGenerator() {
        this.refreshCapabilities()
    },

    // -------------------------------------------------------------------------
    // 生成器（委托 MergeGeneratorCapability）
    // -------------------------------------------------------------------------

    GetGeneratorInstanceId() {
        let g = this._getGeneratorCapability()
        return g ? g.GetGeneratorInstanceId() : null
    },

    /** 当前是否允许从该格产出（含冷却、环境、开启状态等，由生成器能力判断） */
    IfCanGenerate() {
        let g = this._getGeneratorCapability()
        return g ? g.IfCanGenerate() : false
    },
    /**是否是气泡棋子 */
    IsBubble(){
        return Game.SUserMerge.GetBubbleByTilePos(this.tx,this.ty)!=null
    },

    /**
     * 一次性生成器等：未开启时需在 UI 上点「开启」
     * @see MergeGeneratorCapability.IfNeedOpen
     */
    IfNeedOpen() {
        let g = this._getGeneratorCapability()
        return g ? g.IfNeedOpen() : false
    },

    GetOpenTime() {
        let g = this._getGeneratorCapability()
        return g ? g.GetOpenTime() : ''
    },

    // -------------------------------------------------------------------------
    // 交互与规则（拖拽、合并、环境）
    // -------------------------------------------------------------------------

    /** 任一能力的 blocksTouch 为 true 时不可点（如生成器冷却中） */
    GetTouchEnable() {
        let blocked = false
        this._forEachCapability((c) => {
            if (c.blocksTouch && c.blocksTouch()) blocked = true
        })
        return !blocked
    },

    /** 无环境遮挡且未被能力禁止触摸时可拖 */
    IfCanDrag() {
        return (this.envStatus === -1||this.IsBubble()) && this.GetTouchEnable()
    },

    /** env=-1 没有背景图，或 env=4 半沙可与同类合并 */
    IfCanMerge() {
        let bgMeta = Meta.MetaManager.GetMeta(Meta.MetaType.MergeBgElements, this.envStatus)
        let b=(this.envStatus === -1 || bgMeta.IsHalfSand())&&this.IsBubble()==false
        // console.log(Game.SUserMerge.GetMergeMapData()[this.tx,this.ty],this.tx,this.ty,"+++",b,this.IsBubble());
        
        return b;
    },
    /**是否能被选中
     * 就是能否显示des
     */
    IsCanSelect(){
        return this.IfCanMerge()||this.IsBubble()
    },

    IfHasAddition() {
        return this.additionIcon.node.active
    },

    IsHalfSand() {
        let bgMeta = Meta.MetaManager.GetMeta(Meta.MetaType.MergeBgElements, this.envStatus)
        return bgMeta&&bgMeta.IsHalfSand()
    },

    IsFullSand() {
        let bgMeta = Meta.MetaManager.GetMeta(Meta.MetaType.MergeBgElements, this.envStatus)
        return this.envStatus > -1 && !bgMeta.IsHalfSand()
    },

    // -------------------------------------------------------------------------
    // 其它表现
    // -------------------------------------------------------------------------

    setItem(id, tx, ty, spriteFrame) {
        this.setIcon(spriteFrame)
        this.setTilePos(tx, ty)
    },

    /** 订单等系统标记本 mergeId 已完成时显示对勾 */
    CheckComplete(completeIds, completeOrderIds) {
        completeIds = completeIds || []
        completeOrderIds = completeOrderIds || []
        let canUse = this.envStatus === -1 && this.IsBubble() == false
        let done = completeIds.includes(this.mergeId) && canUse
        let inCompleteOrder = completeOrderIds.includes(this.mergeId) && canUse
        this.okIcon.node.active = done
        this.bottomRect.active = inCompleteOrder
    },

    /** 可产出等状态下的循环粒子提示 */
    ShowShiningAnim() {
        if (!this.shiningAnim) return
        // this.shiningAnim.duration = -1
        this.shiningAnim.node.active = true
        // this.shiningAnim.setAnimation(0, "animation", true)
        // this.shiningAnim.resetSystem()
    },

    HideShiningAnim() {
        if (!this.shiningAnim) return
        // this.shiningAnim.stopSystem()
        this.shiningAnim.node.active = false
        // this.shiningAnim.playAnimation('anim',true)
        
    },

    hideBubbleAnim() {
        if (!this.bubble_anim || !this.bubble_anim.node) return
        if (this.bubble_anim.setCompleteListener) {
            this.bubble_anim.setCompleteListener(null)
        }
        if (this.bubble_anim.clearTracks) {
            this.bubble_anim.clearTracks()
        }
        this.bubble_anim.node.active = false
    },

    showBubbleIdle() {
        if (!this.bubble_anim || !this.bubble_anim.node) return false
        this.bubble_anim.node.active = true
        if (this.bubble_anim.setCompleteListener) {
            this.bubble_anim.setCompleteListener(null)
        }
        if (this.bubble_anim.clearTracks) {
            this.bubble_anim.clearTracks()
        }
        if (this.bubble_anim.setToSetupPose) {
            this.bubble_anim.setToSetupPose()
        }
        if (this.bubble_anim.findAnimation && !this.bubble_anim.findAnimation("idle")) return false
        this.bubble_anim.setAnimation(0, "idle", true)
        return true
    },

    playBubbleBrokenOnce(cb) {
        if (!this.bubble_anim || !this.bubble_anim.node) {
            if (cb) cb()
            return false
        }
        if (this.bubble_anim.findAnimation && !this.bubble_anim.findAnimation("broken")) {
            this.hideBubbleAnim()
            if (cb) cb()
            return false
        }
        this.bubble_anim.node.active = true
        if (this.bubble_anim.setCompleteListener) {
            this.bubble_anim.setCompleteListener(null)
        }
        if (this.bubble_anim.clearTracks) {
            this.bubble_anim.clearTracks()
        }
        if (this.bubble_anim.setToSetupPose) {
            this.bubble_anim.setToSetupPose()
        }

        let finished = false
        let finish = () => {
            if (finished) return
            finished = true
            if (this.bubble_anim && this.bubble_anim.setCompleteListener) {
                this.bubble_anim.setCompleteListener(null)
            }
            this.hideBubbleAnim()
            if (cb) cb()
        }
        let trackEntry = this.bubble_anim.setAnimation(0, "broken", false)
        if (this.bubble_anim.setTrackCompleteListener && trackEntry) {
            this.bubble_anim.setTrackCompleteListener(trackEntry, finish)
        } else if (this.bubble_anim.setCompleteListener) {
            this.bubble_anim.setCompleteListener(finish)
        } else {
            this.scheduleOnce(finish, 0.5)
        }
        return true
    },

    setIcon(spriteFrame, mergeId) {
        this.icon.spriteFrame = spriteFrame
        if (mergeId !== undefined) this.mergeId = mergeId
        this.icon.node.active = this.mergeId > 0 && !this.IsBubble()
        let meta = Meta.MetaManager.GetMeta(Meta.MetaType.MergeElements, this.mergeId)
        this.tryShowIconAnim(meta)
    },

    setTilePos(tx, ty) {
        this.tx = tx
        this.ty = ty
    },

    /** 回收进池前重置节点表现 */
    hideIcon() {
        this.node.stopAllActions()
        this.node.scale = 1
        this.tx = -1
        this.ty = -1
        this._iconAnimLoadKey = (this._iconAnimLoadKey || 0) + 1
        this.hideIconAnim()
        this.hideBubbleAnim()
        this.icon.spriteFrame = null
        if (this.cooking) this.cooking.active = false
    },
});
