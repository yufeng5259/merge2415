let MergeDes = require('MergeDes')
var MergeTypes = require('MergeTypes')
var MergeEffectManager=require("MergeEffectManager")
cc.Class({
    extends: cc.Component,

    properties: {
        storeButton: cc.Node,
        mergeDes: require('MergeDes'),
        orderGroup: require('MergeOrderGroup'),
        /**合成网格背景 */
        gridBg: cc.Node,
        mergeNodeRoot: cc.Node,
        // mergeLevelNode: require('LevelMergeNode'),
        topUI: cc.Node,
        bottomUI: cc.Node,
        notesUI: cc.Node,
        activitiesUI: cc.Node,
        notetemp: require('MergeTempLibary'),
        noteDialog: require('MergeDialogLibary'),
        mergeAdditionDscAnim: cc.Animation,
        levelPrefab: cc.Prefab,
        mergeEffectManager:MergeEffectManager

    },

    // LIFE-CYCLE CALLBACKS:

    onLoad() {
    },
    CreateMergeLevelNode() {
        this.mergeLevelNode = cc.instantiate(this.levelPrefab).getComponent('LevelMergeNode')
        this.mergeLevelNode.node.setPosition(0, 0)
        this.mergeLevelNode.node.parent = this.mergeNodeRoot
        this.mergeLevelNode.node.setSiblingIndex(1)
        return this.mergeLevelNode;
    },
    start() {
        this.FitScreenUI()
        GameKit.GameEvent.RegisterEvent(GameKit.GameEvent.EventName.CoinEvent, "MergeUI", this.onDialogDataChanged.bind(this))
        GameKit.GameEvent.RegisterEvent(GameKit.GameEvent.EventName.PendingRewardsUpdated, "MergeUI", this.onPendingRewardsChanged.bind(this))
    },
    ClearAll() {
        if (GameKit && GameKit.GameEvent) {
            GameKit.GameEvent.UnRegisterEvent(GameKit.GameEvent.EventName.PendingRewardsUpdated, "MergeUI")
            GameKit.GameEvent.UnRegisterEvent(GameKit.GameEvent.EventName.CoinEvent, "MergeUI")
        }

    },
    //设定活动图标
    SetActivityBox(box) {
        if (AppKit.NativeWrap.isNewApp()) { return }
        this.activityBoxData = this.activityBoxData || {}
        if (this.activityBoxData[box.meta.Id()]) return

        this.activityBoxData[box.meta.Id()] = box
        box.node.parent = this.activitiesUI
        box.node.x = 0
        this._updateActivitiesUIVisible()
    },
    //更新box的数据
    UpdateActivityBox(meta) {
        if (this.activityBoxData && this.activityBoxData[meta.Id()]) {
            const box = this.activityBoxData[meta.Id()]
            if (box && box.meta.EndTime() != meta.EndTime()) {
                box.updateMeta(meta)
            }
        }
    },

    RemoveActivityBox(id) {
        if (this.activityBoxData && this.activityBoxData[id]) {
            this.activityBoxData[id].node.removeFromParent()
            this.activityBoxData[id].node.destroy()
            this.activityBoxData[id] = null
            this._updateActivitiesUIVisible()
        }
    },
    InitUI() {
        this.mergeAdditionDscAnim.node.active = false;
        this.noteDialog.node.active = Game.SUserMap.IsRedPoint()
        // console.log('InitUI', this.noteDialog.node.active);
        this.ShowMergeDes(null);
        this.InitOrderList();
        this.notetemp.ShowIcon(Game.SUserMerge.GetLastPendingRewards())
        this._updateNotesUIVisible()
        this._updateActivitiesUIVisible()
    },
    _updateActivitiesUIVisible() {
        this.activitiesUI.active = this.activitiesUI.childrenCount > 0;
    },
    _updateNotesUIVisible() {
        this.notesUI.active = this.notetemp.node.active || this.noteDialog.node.active;
    },

    PlayHeChengShiEnter(worldPos) {
        if (!this.mergeEffectManager || !this.mergeEffectManager.PlayHeChengShiEnter) return
        this.mergeEffectManager.PlayHeChengShiEnter(worldPos)
    },

    PlayHeChengShiLeave() {
        if (!this.mergeEffectManager || !this.mergeEffectManager.PlayHeChengShiLeave) return
        this.mergeEffectManager.PlayHeChengShiLeave()
    },

    PlayJueSeWanChengEnter(worldPos) {
        if (!this.mergeEffectManager || !this.mergeEffectManager.PlayJueSeWanChengEnter) return
        this.mergeEffectManager.PlayJueSeWanChengEnter(worldPos)
    },

    PlayShouJiJinBiEnter(worldPos, options) {
        if (!this.mergeEffectManager || !this.mergeEffectManager.PlayShouJiJinBiEnter) return
        this.mergeEffectManager.PlayShouJiJinBiEnter(worldPos, options)
    },

    PlayShaGePoSuiEnter(worldPos, options) {
        if (!this.mergeEffectManager || !this.mergeEffectManager.PlayShaGePoSuiEnter) return
        this.mergeEffectManager.PlayShaGePoSuiEnter(worldPos, options)
    },

    PlayQiZiLuoDiEnter(worldPos, options) {
        if (!this.mergeEffectManager || !this.mergeEffectManager.PlayQiZiLuoDiEnter) return
        this.mergeEffectManager.PlayQiZiLuoDiEnter(worldPos, options)
    },

    PlayQiZiHeChengEnter(worldPos, options) {
        if (!this.mergeEffectManager || !this.mergeEffectManager.PlayQiZiHeChengEnter) return
        this.mergeEffectManager.PlayQiZiHeChengEnter(worldPos, options)
    },

    /**
     * 播放飞向目标（金币/AP/现金栏等）的收集动画
     * @param {*} globalFromPos 起始位置的世界坐标（cc.Vec2 或 {x,y}）
     * @param {*} animCount 飞行粒子数量
     * @param {*} textures 可选，动画帧图
     * @param {*} [contentType=Game.Content.Types.Coin] 目标类型：Coin→labelCoin，Ap→labelAp，Cash→cashLabel；若传入 toWorldPos 则不用此参数算终点
     * @param {*} [toWorldPos] 终点世界坐标；传入时不再按 contentType 取 UI 节点
     * @param {*} [cb] 结束回调
     */
    PlayCoinFlyToTargetAnim(globalFromPos, animCount, textures, contentType, toWorldPos, cb) {
        let userInfo = GameMainWindow.instance.userinfo
        let resolvedToWorldPos = toWorldPos
        if (resolvedToWorldPos === undefined || resolvedToWorldPos === null) {
            let t = contentType !== undefined && contentType !== null ? contentType : Game.Content.Types.Coin
            let targetNode = userInfo.labelCoin.node
            if (t === Game.Content.Types.Ap) {
                targetNode = (userInfo.labelAp && userInfo.labelAp.node) ? userInfo.labelAp.node : userInfo.labelApFull.node
            } else if (t === Game.Content.Types.Cash) {
                targetNode = userInfo.cashLabel.node
            }
            resolvedToWorldPos = targetNode.convertToWorldSpaceAR(cc.v2(0, 0))
        }
        GameMainWindow.instance.coinFlyToTargetAnim.PlayAnim(globalFromPos, resolvedToWorldPos, 1.0, 0.15, animCount, textures, cb, (worldPos, flyNode) => {
            if (!flyNode || !cc.isValid(flyNode)) return
            this.PlayShouJiJinBiEnter(worldPos, {
                parent: flyNode.parent,
                position: flyNode.position,
                siblingIndex: flyNode.getSiblingIndex()
            })
        })
    },
    /**
     * 播放收集物飞向目标节点的动画（带旋转、缩小、渐隐、抛物线效果）
     * @param {cc.SpriteFrame} spriteFrame 收集物图标的SpriteFrame
     * @param {cc.Vec2} fromWorldPos 起始世界坐标
     * @param {cc.Vec2} toWorldPos 目标世界坐标
     * @param {number} animCount 飞行的收集物数量
     * @param {Function} [cb] 全部飞完后的回调
     */
    PlayCollectAnimation(activityData, cb) {
        let successCount = 0
        let totalCount = activityData.length;
        if (successCount >= totalCount) {
            if (cb) cb();
            return;
        }
        for (let data of activityData) {
            let fromWorldPos = data.fromWorldPos
            let animCount = data.animCount
            let activityId = data.activityId
            const box = this.activityBoxData[activityId]
            if (box) {
                let icon = box.icon
                let toWorldPos = icon.node.convertToWorldSpaceAR(cc.v2(0, 0))
                GameMainWindow.instance.coinFlyToTargetAnim.PlayCollectAnim(icon.spriteFrame, fromWorldPos, toWorldPos, animCount, () => {
                    if (box.updateShow) box.updateShow()
                    successCount++
                    if (successCount >= totalCount) {
                        if (cb) cb()
                    }
                })
            } else {
                successCount++
                if (successCount >= totalCount) {
                    if (cb) cb()
                }
            }
        }

    },
    /**对话数据更新 */
    onDialogDataChanged(data) {
        this.noteDialog.node.active = Game.SUserMap.IsRedPoint()
        // console.log('onDialogDataChanged', this.noteDialog.node.active);
        this._updateNotesUIVisible()
    },
    /**奖励临时数据更新 */
    onPendingRewardsChanged() {
        this.notetemp.ShowIcon(Game.SUserMerge.GetLastPendingRewards())
        // console.log('onPendingRewardsChanged', Game.SUserMerge.GetLastPendingRewards());
        this._updateNotesUIVisible()
    },
    /**适配屏幕UI */
    FitScreenUI() {
        let size = GameKit.MergeUtil.getSize()
        let ssize = cc.winSize
        if (GameKit.MergeUtil.isLongScreen()) {
            let w = this.gridBg.width;
            let nw = ssize.width - 10;
            let scale = nw / w;
            this.gridBg.setScale(scale, scale)
            this.bottomUI.y = -(ssize.height / 2 - this.bottomUI.height / 2 - 50)
            this.gridBg.y = this.bottomUI.y + this.bottomUI.height / 2 + (this.gridBg.height * this.gridBg.scaleY) / 2 + 10
            this.topUI.y = this.gridBg.y + (this.gridBg.height * this.gridBg.scaleY) / 2 + 20
        } else {
            this.gridBg.setScale(0.9, 0.9)
            this.bottomUI.y = -(ssize.height / 2 - this.bottomUI.height / 2 - 30)
            this.gridBg.y = this.bottomUI.y + this.bottomUI.height / 2 + (this.gridBg.height * this.gridBg.scaleY) / 2
            this.topUI.y = this.gridBg.y + (this.gridBg.height * this.gridBg.scaleY) / 2
        }

    },
    /**
     * 播放等待创建的动画物品 
     * 关闭仓库窗口时执行，因为仓库窗口关闭时，会删除所有物品，所以需要播放等待创建的动画物品
     * */
    PlayWaitCreateAnimItems() {
        if (!this.mergeEffectManager || !this.mergeEffectManager.PlayTiShiEnter) return
        let waitCreateAnimItemsTilePos = this.mergeLevelNode.waitCreateAnimItemsTilePos;
        while (waitCreateAnimItemsTilePos.length > 0) {
            let tilePos = waitCreateAnimItemsTilePos.shift();
            let layout = this.mergeLevelNode.getMergeBoardLayout()
            let localPos = GameKit.MergeUtil.tile2px(tilePos.x, tilePos.y, layout)
            let worldPos = GamePlay.instance.mergeRoot.mergeLevelNode.node.convertToWorldSpaceAR(localPos)
            this.mergeEffectManager.PlayTiShiEnter(worldPos)
        }
    },
    /**播放附加奖励描述动画 */
    PlayAdditionDscAnim(dscStr = "在沙子傍进行合成来解锁奖励！") {
        let additionAnim = this.mergeAdditionDscAnim;
        let label = GameKit.ControllerTable.GetNode(additionAnim.node, "label").getComponent(cc.Label);
        label.string = dscStr;
        additionAnim.node.active = true;
        additionAnim.node.once(cc.Node.EventType.COMPLETED, () => {
            additionAnim.node.active = false;
        });
        additionAnim.node.getComponent(cc.Animation).play();

    },
    /**播放收集附加奖励动画组,按队列顺序播放 */
    PlayCollectAdditionAnimGroup(groupData, groupMeta, pbcb, allcb) {
        // 使用 reduce 实现顺序执行 Promise
        let promiseChain = groupData.reduce((prevPromise, item, index) => {
            return prevPromise.then(() => {
                if (pbcb) pbcb(item.mergeItem, groupMeta[index])
                return this.PlayCollectAdditionAnim(item.tempDataStr, item.tempSpf, item.globalPos).then(() => {
                    // console.log('PlayCollectAdditionAnim',item.tempDataStr);
                    this.notetemp.ShowIcon({ t: 'piece', d: item.tempDataStr })
                })
            })
        }, Promise.resolve())

        promiseChain.then(() => {
            if (allcb) allcb()
        })
    },
    /**播放收集附加奖励动画 */
    PlayCollectAdditionAnim(tempDataStr, additionSpf, globalPos) {
        return new Promise((resolve, reject) => {
            // Game.SUserMerge.InsertTempData(tempDataStr)
            setTimeout(() => {
                let anim = GamePlay.instance.mergeRoot.raidAnim;
                let toGlobalPos = this.notetemp.icon.node.convertToWorldSpaceAR(cc.v2(0, 0))
                anim.play2(globalPos, toGlobalPos, additionSpf, () => {
                    // anim.node.active = false;
                    resolve()
                });
            }, 0);
        })

    },
    /**初始化订单列表 */
    InitOrderList() {
        if (typeof SR !== 'undefined' && SR.SRMerge && SR.SRMerge.SyncLocalOrders) {
            SR.SRMerge.SyncLocalOrders('InitOrderList')
        }
        this.orderGroup.InitOrderList(Game.SUserMerge.GetOrders());
        //检查订单是否完成
        this.scheduleOnce(() => {
            this.mergeLevelNode.updateOrderStatus();
        });
    },
    /**
     * 隐藏订单完成按钮
     */
    HideOrderCompleteBtn() {
        this.orderGroup.HideOrderCompleteBtn()
    },
    /**检查订单是否完成 */
    CheckOrderComplete(stageIds) {
        return this.orderGroup.CheckOrderComplete(stageIds);
    },
    /**抖动仓库按钮 */
    ShakeStoreButton() {
        GameKit.ShakeAnimTool.Shake(this.storeButton, 3);
    },
    /**显示合成描述 */
    ShowMergeDes(meta, mergeItem) {
        this.mergeDes.getComponent(MergeDes).Show(meta, mergeItem);
    },

    /**打开合成类型窗口 */
    onClickOpenMergeTypeWindow() {
        SR.SRMerge.AutoSendSaveMapLite()
        let mergeId = this.mergeDes.GetMergeId();
        UIRoot.instance.openChildWindow("MergeTypeWindow", { mergeId: mergeId })
    },
    /**打开仓库窗口 */
    onClickOpenStore() {
        SR.SRMerge.AutoSendSaveMapLite()
        UIRoot.instance.openChildWindow("StoreWindow")
        if (Game.MergeTutorialManager && Game.MergeTutorialManager.EmitNodeClick) {
            Game.MergeTutorialManager.EmitNodeClick('backpack_button')
        }
    },
    /**打开村庄场景 */
    onClickOpenVillage() {
        SR.SRMerge.AutoSendSaveMapLite()
        GamePlay.instance.changeScene(GamePlay.Scenes.Village)
        if (Game.MergeTutorialManager && Game.MergeTutorialManager.EmitNodeClick) {
            Game.MergeTutorialManager.EmitNodeClick('map_button')
            Game.MergeTutorialManager.EmitNodeClick('town_button')
        }
    },
    /**点击对话笔记 */
    onClickDialogNote() {
        SR.SRMerge.AutoSendSaveMapLite()
        if (GamePlay.instance.mergeRoot.mergeLevelNode.IsNetRunning()) {
            this.PlayAdditionDscAnim('正在同步棋盘，请稍候…')
            return
        }
        GamePlay.instance.changeScene(GamePlay.Scenes.Village,()=>{
            
        })
        GamePlay.instance.mapNode.openCanLevelUpBuild()
        if (Game.MergeTutorialManager && Game.MergeTutorialManager.EmitNodeClick) {
            Game.MergeTutorialManager.EmitNodeClick('map_button')
            Game.MergeTutorialManager.EmitNodeClick('town_button')
        }
    },
    /** 临时奖励提取流程结束：解锁并刷新便签图标（成功/失败/分支均需调用） */
    _finishTempNoteExtract(needUnlock) {
        if (needUnlock && GamePlay.instance && GamePlay.instance.mergeRoot && GamePlay.instance.mergeRoot.mergeLevelNode) {
            GamePlay.instance.mergeRoot.mergeLevelNode.SetNetRunning(false)
        }
        if (this.notetemp) {
            this.notetemp.ShowIcon(Game.SUserMerge.GetLastPendingRewards())
            this._updateNotesUIVisible()
        }
    },

    /**点击提取临时数据 */
    onClickTempNote() {
        let lvl = GamePlay.instance.mergeRoot.mergeLevelNode
        if (lvl.IsNetRunning()) {
            this.PlayAdditionDscAnim('正在提取，请稍候…')
            return false
        }

        let emptyPos = lvl.getEmptyTilePos(
            this.notetemp.icon.node.convertToWorldSpaceAR(cc.v2(0, 0))
        )
        if (!emptyPos) {
            this.PlayAdditionDscAnim('没有空格子了，不能提取临时数据！')
            return false
        }
        if (!this.notetemp.GetMergeDataStr()) {
            this.PlayAdditionDscAnim('没有临时数据，不能提取临时数据！')
            return false
        }

        let mergeType = this.notetemp.GetMergeType()
        let dataStr = this.notetemp.GetMergeDataStr()
        let rewardIndex = Game.SUserMerge.GetLastPendingRewardsKey(dataStr)

        // console.log(mergeType,dataStr,'rewardIndex',rewardIndex);
        if (rewardIndex === undefined || rewardIndex === null) {
            this.PlayAdditionDscAnim('没有临时数据，不能提取临时数据！')
            return false
        }


        let refGlobal = this.notetemp.icon.node.convertToWorldSpaceAR(cc.v2(0, 0))
        let needsBoardCell = mergeType === 'piece' || !mergeType
        let emptyNow = needsBoardCell ? lvl.getEmptyTilePos(refGlobal) : null
        if (needsBoardCell && !emptyNow) {
            this.PlayAdditionDscAnim('领取成功，但当前没有可用空格，请整理棋盘后重试')
            return false
        }
        lvl.SetNetRunning(true)


        let opId = GameKit.StringUtil.getRandomString(16)
        let cellKey = emptyNow ? (emptyNow.x + '_' + emptyNow.y) : null
        let requestPromise = lvl.updateMergeMapEvent({
            actionType: MergeTypes.MergeActionType.CLAIM_REWARD,
            rewardIndex: rewardIndex,
            cellKey: cellKey,
            opId: opId,
            forceServer: true,
            serverErrorCallback: (err) => {
                console.error(err, "claim error");
                this._finishTempNoteExtract(true)
            }
        })
        Promise.resolve(requestPromise).then((result) => {
            if (!result || !result.success || result.opId !== opId) {
                let msg = result && (result.errorMsg || result.errorCode) ? (result.errorMsg || result.errorCode) : 'claim reward failed'
                console.error(result, msg)
                this._finishTempNoteExtract(true)
                return
            }

            console.log('claim reward success');
            lvl.SetNetRunning(true)
            if (mergeType === 'content' || mergeType === 'pack' || mergeType === 'cardChest') {
                this._finishTempNoteExtract(true)
            } else {
                lvl.ExtractTempData(result.pieceData || dataStr, result.cellKey || cellKey, refGlobal, () => {
                    this._finishTempNoteExtract(true)
                })
            }
            this.InitOrderList()
        }).catch((err) => {
            console.error(err, "claim error");
            this._finishTempNoteExtract(true)
        })


        // let req = SR.SRMerge.ExtractMergeClaimReward(rewardIndex, emptyNow.x + '_' + emptyNow.y)
        // req.SetCallBack((res) => {
        //     console.log(res, "onClickTempNote");

        //     this._finishTempNoteExtract()
        //     if (mergeType === 'content') {
        //     } else if (mergeType === 'cardChest') {
        //     } else {
        //         lvl.ExtractTempData(dataStr, emptyNow.x + '_' + emptyNow.y, refGlobal, () => {
        //             lvl.SetNetRunning(false)
        //         })
        //     }
        //     this.InitOrderList()
        // })
        // req.SetErrorCallBack(() => {
        //     this._finishTempNoteExtract()
        // })
        // req.SetNetErrorCallBack(() => {
        //     this._finishTempNoteExtract()
        // })
        // req.Send()
    },

    /**判断是否点击了仓库按钮 */
    IfMergeHitTestStoreButton(tg) {
        let rectBox = this.storeButton.getBoundingBoxToWorld();
        let rect2Box = tg.getBoundingBoxToWorld();

        // 将边界框转换为 cc.Rect 对象
        let rect = cc.rect(rectBox.x, rectBox.y, rectBox.width, rectBox.height);
        let rect2 = cc.rect(rect2Box.x, rect2Box.y, rect2Box.width, rect2Box.height);

        // 使用 cc.Intersection.rectRect 或 rect.intersects 判断是否相交
        if (rect.intersects(rect2)) {
            return true
        }
        return false

    },
    /**获取仓库按钮全局位置 */
    GetStoreButtonGlobalPos() {
        return this.storeButton.convertToWorldSpaceAR(cc.v2(0, 0))
    },
});
