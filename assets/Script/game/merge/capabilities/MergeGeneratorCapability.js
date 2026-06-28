var Keys = require('./MergeTileCapabilityKeys')
var MergeTypes = require('MergeTypes')
var MergeTileFunctionUtil = require('../MergeTileFunctionUtil')

/**
 * 生成器相关表现与判定（原 MergeItem 内逻辑）。
 * @constructor
 */
function MergeGeneratorCapability() {
    this.tile = null
    this.starttime = 0
    this.endtime = 0
    this.generatorInstanceId = null
}

MergeGeneratorCapability.prototype.key = Keys.GENERATOR

MergeGeneratorCapability.prototype.bind = function (tile) {
    this.tile = tile
}

MergeGeneratorCapability.prototype.refreshEnergyIcon = function () {
    if (!this.tile || !this.tile.energyicon) return
    let generatorMeta = Meta.MergeGeneraterMeta.GetGenerateByMergeId(this.tile.mergeId)
    let consumeCount = generatorMeta ? generatorMeta.ConsumeCount() : null
    let hasConsume = consumeCount !== undefined && consumeCount !== null && String(consumeCount).trim() !== '' && String(consumeCount).trim() !== '0'
    this.tile.energyicon.node.active = !!hasConsume && this.tile.IfCanMerge()
}

MergeGeneratorCapability.prototype.onTileDataChanged = function () {
    if (!this.tile) return
    let generatorMeta = Meta.MergeGeneraterMeta.GetGenerateByMergeId(this.tile.mergeId)
    if (!generatorMeta) {
        this.generatorInstanceId = null
        if (this.tile.clock) this.tile.clock.node.active = false
        if (this.tile.energyicon) this.tile.energyicon.node.active = false
        this.tile.HideShiningAnim()
        require('SpriteGray').SetGray(this.tile.icon, false)
        return
    }
    this.generatorInstanceId = Game.SUserMerge.GetGeneratorInstanceIdByMergeTilePos(this.tile.tx, this.tile.ty)
    this.refreshEnergyIcon()
    // console.log(this.tile.tx, this.tile.ty,'onTileDataChangedaaaaa',this.generatorInstanceId);
    if (this.generatorInstanceId == null) {
        if (this.tile.clock) this.tile.clock.node.active = false
        this.tile.HideShiningAnim()
        require('SpriteGray').SetGray(this.tile.icon, false)
        return
    }
    let generatorData = Game.SUserMerge.GetGeneratorByInstanceId(this.generatorInstanceId)
    if (!generatorData) {
        if (this.tile.clock) this.tile.clock.node.active = false
        this.tile.HideShiningAnim()
        require('SpriteGray').SetGray(this.tile.icon, false)
        return
    }
    let nextRefillTime = generatorData.nextRefillTime
    let coolingStartTime = generatorData.coolingStartTime
    let currentTime = GameKit.TimeUtil.getCurrentTime() * 1000
    if (nextRefillTime != 0 && currentTime < (nextRefillTime * 1000)) {
        this.tile.clock.node.active = true
        this.tile.clock.progress = 0
        require('SpriteGray').SetGray(this.tile.icon, true)
        this.endtime = nextRefillTime * 1000
        this.starttime = coolingStartTime * 1000
        this.tile.HideShiningAnim()
    } else {
        this.tile.clock.node.active = false
        require('SpriteGray').SetGray(this.tile.icon, false)
        if (this.IfCanGenerate()) {
            this.tile.ShowShiningAnim()
        } else {
            this.tile.HideShiningAnim()
        }
    }
}

MergeGeneratorCapability.prototype.update = function (dt) {
    if (!this.tile || !this.tile.clock || !this.tile.clock.node.active) return
    let currentTime = GameKit.TimeUtil.getCurrentTime() * 1000
    if (currentTime >= this.endtime) {
        this.tile.clock.node.active = false
        require('SpriteGray').SetGray(this.tile.icon, false)
        this.onTileDataChanged()
        return
    }
    let totalTime = this.endtime - this.starttime
    let elapsedTime = currentTime - this.starttime
    let progress = totalTime > 0 ? elapsedTime / totalTime : 0
    progress = Math.max(0, Math.min(1, progress))
    this.tile.clock.progress = progress
}

/** 为 true 时格子不可点（与原先 GetTouchEnable 相反语义，供 blocksTouch 使用） */
MergeGeneratorCapability.prototype.blocksTouch = function () {
    return !!(this.tile && this.tile.clock && this.tile.clock.node.active)
}

MergeGeneratorCapability.prototype.GetGeneratorInstanceId = function () {
    return this.generatorInstanceId
}

MergeGeneratorCapability.prototype.IfCanGenerate = function () {
    // console.log(this.generatorInstanceId,'IfCanGenerate',this.tile.envStatus);
    
    let generatorMeta = Meta.MergeGeneraterMeta.GetGenerateByMergeId(this.tile.mergeId)
    if (!generatorMeta) {
        return false
    }
    if (this.generatorInstanceId == null || this.tile.envStatus != -1) {
        return false
    }
    let generatorData = Game.SUserMerge.GetGeneratorByInstanceId(this.generatorInstanceId)
    if (!generatorData) return false
    if (this.IfNeedOpen()) {
        return false
    }
    return true
}

MergeGeneratorCapability.prototype.IfNeedOpen = function () {
    // console.log(this.generatorInstanceId,'IfNeedOpen',this.tile.envStatus,this.tile.tx,"xxx",this.tile.ty);
    if (this.generatorInstanceId == null || this.tile.envStatus != -1) {
        return false
    }
    let generatorData = Game.SUserMerge.GetGeneratorByInstanceId(this.generatorInstanceId)
    if (!generatorData) return false
    let onetimeDestroy = generatorData.onetimeDestroy
    let nextRefillTime = generatorData.nextRefillTime
    let remainingCount = generatorData.remainingCount
    let maxOutputCount = generatorData.maxOutputCount
    if (onetimeDestroy == 1 && nextRefillTime === 0 && remainingCount === maxOutputCount) {
        return true
    }
    return false
}

MergeGeneratorCapability.prototype.GetOpenTime = function () {
    let generateMeta = Meta.MergeGeneraterMeta.GetGenerateByMergeId(this.tile.mergeId)
    // console.log(generateMeta.DelayTime(), 'generateMeta.DelayTime()', generateMeta)
    return GameKit.TimeUtil.FormatSecondsToText(generateMeta.DelayTime())
}

/**
 * 双击产出链（需在 MergeItem 侧已排除「立即三合一」分支）。
 * @param {{ getEmptyTilePos: function(): cc.Vec2|null }} ctx
 * @returns {object|null} intent 对象；无生成器数据时返回 null 交给上层处理收集等
 */
MergeGeneratorCapability.prototype.tryResolveDoubleTapProduce = function (ctx) {
    if (!this.tile) return null
    let tx = this.tile.tx
    let ty = this.tile.ty
    // this.generatorInstanceId = Game.SUserMerge.GetGeneratorInstanceIdByMergeTilePos(this.tile.tx, this.tile.ty)
    if (!Game.SUserMerge.IfHasGeneratorDataByMergeTilePos(tx, ty)) {
        return null
    }
    if (this.IfNeedOpen()) {
        let generatorData = Game.SUserMerge.GetGeneratorByInstanceId(this.GetGeneratorInstanceId())
        if (!generatorData) return null
        return {
            intent: MergeTypes.MergeDoubleTapIntent.OPEN_MERGE_GENERATOR,
            mergeId: this.tile.GetMergeId(),
            instanceId: this.GetGeneratorInstanceId(),
            onetimeDestroy: generatorData.onetimeDestroy,
            remainingCount: generatorData.remainingCount,
            cellKey: tx + '_' + ty,
        }
    }
    

    let generateTilePos = ctx.getEmptyTilePos()
    if (!generateTilePos) {
        return { intent: MergeTypes.MergeDoubleTapIntent.NO_EMPTY_TILE }
    }
    let generatorMeta = Meta.MergeGeneraterMeta.GetGenerateByMergeId(this.tile.GetMergeId())
    let canAfford = Game.ContentCheck.CheckContent(generatorMeta.ConsumeCountContent())

    console.log("tryResolveDoubleTapProduce_Ap():",Game.SUser.Ap(),"resources",generatorMeta.ConsumeCountContent(),"canAfford",canAfford);
    
    if (!canAfford || !this.IfCanGenerate()) {
        return { intent: MergeTypes.MergeDoubleTapIntent.GENERATE_CONSUME_FAIL }
    }
    let gidArr = Game.SUserMerge.GetGeneratorGidByMergeTilePos(tx, ty)
    if (!gidArr || gidArr[0] == null) {
        return { intent: MergeTypes.MergeDoubleTapIntent.GENERATE_CONSUME_FAIL }
    }
    let meta = Meta.MetaManager.GetMeta(Meta.MetaType.MergeElements, this.tile.mergeId)
    if (MergeTileFunctionUtil.useThreeToOneInsteadOfSpawn(meta)) {
        return { intent: MergeTypes.MergeDoubleTapIntent.OPEN_THREE_TO_ONE, mergeId: this.tile.GetMergeId() }
    }
    return {
        intent: MergeTypes.MergeDoubleTapIntent.GENERATE_ITEM,
        gid: gidArr[0],//生成物品id
        generateTilePos: generateTilePos,//生成位置
        fromTilePos: { x: tx, y: ty },//来源位置
        instanceId: gidArr[1],//实例id
        remainingCount: gidArr[2],//剩余次数
    }
}

module.exports = MergeGeneratorCapability
