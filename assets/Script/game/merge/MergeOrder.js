// Learn cc.Class:
//  - [Chinese] https://docs.cocos.com/creator/manual/zh/scripting/class.html
//  - [English] http://docs.cocos2d-x.org/creator/manual/en/scripting/class.html
// Learn Attribute:
//  - [Chinese] https://docs.cocos.com/creator/manual/zh/scripting/reference/attributes.html
//  - [English] http://docs.cocos2d-x.org/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - [Chinese] https://docs.cocos.com/creator/manual/zh/scripting/life-cycle-callbacks.html
//  - [English] https://www.cocos2d-x.org/docs/creator/manual/en/scripting/life-cycle-callbacks.html
var MergeTypes = require('MergeTypes')
var ContentModel = require('ContentModel')
var MergeRoleNode=require('MergeRoleNode')

var MergeOrderDebugLog = function (phase, payload) {
    if (SR && SR.SRMerge && SR.SRMerge.DebugMergeOrder === false) return
    try {
        console.log("[MergeOrderDebug][MergeOrder." + phase + "]", payload)
    } catch (e) { }
}

var MergeOrderDebugClone = function (value) {
    if (SR && SR.SRMerge && SR.SRMerge.DebugClone) {
        return SR.SRMerge.DebugClone(value)
    }
    try {
        return JSON.parse(JSON.stringify(value))
    } catch (e) {
        return value
    }
}

cc.Class({
    extends: cc.Component,

    properties: {
        roleSpines:[sp.SkeletonData],
        roleNodes: [cc.Node],        //role
        mergeRoleNode:MergeRoleNode,
        orderItem_layout: cc.Node,
        orderItems: {
            type: cc.Node,
            default: [],
        },
        completeBtn: cc.Node,
        light: cc.Node,
        light1: cc.Node,
        reward_layout: cc.Node,
        activityRewards_layout: cc.Node,
        additionalRewards_layout: cc.Node,
        rewardItems: {
            type: cc.Node,
            default: [],
        },

        //活动奖励
        activityRewards: {
            type: cc.Node,
            default: [],
        },
        //附加奖励
        additionalRewards: {
            type: cc.Node,
            default: [],
        }
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        this.light.active=false;
        this.light1.active=false;
    },

    start() {
        this.completeBtn.on(cc.Node.EventType.TOUCH_END, this.onClickCompleteBtn, this);
    },

    _getRoleComp() {
        return this.currentRoleNode ? this.currentRoleNode.getComponent("MergeRoleNode") : null
    },

    _findRoleSpine(roleName) {
        if (!this.roleSpines || this.roleSpines.length <= 0) return null

        let roleNameStr = roleName == null ? '' : String(roleName).toLowerCase()
        for (let i = 0; i < this.roleSpines.length; i++) {
            let spineData = this.roleSpines[i]
            if (!spineData || !spineData.name) continue
            if (String(spineData.name).toLowerCase() === roleNameStr) {
                return spineData
            }
        }

        console.warn("MergeOrder role spine not found", roleName)
        return this.roleSpines[0]
    },

    _findRoleNode(roleName) {
        let roleNameStr = roleName == null || roleName === '' ? 'Ava' : String(roleName)

        let roleComp = this.mergeRoleNode;
        if (!roleComp || !roleComp.node) {
            console.warn("MergeOrder roleName not found", roleNameStr)
            return null
        }

        let roleNode = roleComp.node
        let roleSpine = this._findRoleSpine(roleNameStr)
        let skeleton = roleComp.ske || roleNode.getComponent(sp.Skeleton)
        if (skeleton && roleSpine) {
            skeleton.skeletonData = roleSpine
            roleComp.ske = skeleton
        }
        return roleNode
    },
    _expandRequiredPieceIds(requiredPieces) {
        let ids = []
        requiredPieces = requiredPieces || {}
        let keys = Object.keys(requiredPieces).sort((a, b) => Number(a) - Number(b))
        for (let i = 0; i < keys.length; i++) {
            let id = parseInt(keys[i])
            if (isNaN(id) || id <= 0) continue
            let count = parseInt(requiredPieces[keys[i]])
            if (isNaN(count) || count <= 0) count = 1
            for (let c = 0; c < count; c++) {
                ids.push(String(id))
            }
        }
        return ids
    },

    PlayShow() {
        let roleComp = this._getRoleComp()
        if (roleComp && roleComp.playShow) {
            roleComp.playShow()
        }
    },

    PlayComplete() {
        let roleComp = this._getRoleComp()
        if (roleComp && roleComp.playHappy) {
            this.light.getComponent(sp.Skeleton).setAnimation(0, "JueSeWanChen_tx", false)
            roleComp.playHappy()
        }
    },

    PlayLeave() {
        let roleComp = this._getRoleComp()
        if (roleComp && roleComp.playLeave) {
            roleComp.playLeave()
        }
    },

    _normalizeRewardContents(rewards) {
        let list = []
        if (!rewards) return list
        let pushContent = (item) => {
            if (!item) return
            if (typeof item === 'string') {
                try {
                    list = list.concat(item.indexOf(';') >= 0 ? Game.Content.FromStrings(item) : [Game.Content.FromString(item)])
                } catch (e) { }
                return
            }
            if (Array.isArray(item)) {
                item.forEach(pushContent)
                return
            }
            try {
                let type = item.type
                let cid = item.cid != null ? item.cid : (item.contentId != null ? item.contentId : item.id)
                let count = item.count != null ? item.count : item.num
                if (type == null && item.Type) type = item.Type()
                if (cid == null && item.ContentId) cid = item.ContentId()
                if (cid == null && item.Id) cid = item.Id()
                if (count == null && item.Count) count = item.Count()
                type = Number(type)
                cid = Number(cid)
                count = Number(count)
                if (isFinite(type) && isFinite(cid) && isFinite(count) && count > 0) {
                    list.push(Game.Content.FromContent({ type: type, cid: cid, count: count }))
                }
            } catch (e) { }
        }
        pushContent(rewards)
        return list.filter(item => !!item)
    },

    Init(order) {
        this.roleNodes.forEach(rnode => {
            rnode.active = false
        });
        this.slotIndex = order.slotIndex
        let roleName = order.roleName
        let roleNode = this._findRoleNode(roleName)


        this.currentRoleNode = roleNode

        if (roleNode) {
            roleNode.active = true
            this.PlayShow()
        }

        this.isComplete = false
        let ids = this._expandRequiredPieceIds(order.requiredPieces)
        this.ids = ids
        this.orderCompleteAnimKey = order.orderId != null ? String(order.orderId) : this.slotIndex + ':' + ids.join('_')
        MergeOrderDebugLog("Init", {
            orderId: order.orderId,
            slotIndex: order.slotIndex,
            requiredPieces: MergeOrderDebugClone(order.requiredPieces),
            ids: ids.concat(),
            matchedCells: MergeOrderDebugClone(order.matchedCells),
            completed: order.completed,
        })

        let maxOrderCount=3
        let orderItemTemplete=GameKit.ControllerTable.GetNode(this.orderItem_layout, "item");
        for (let i = 0; i < maxOrderCount; i++) {
            let item;
            if (this.orderItems.length > i) {
                item = this.orderItems[i]
            } else {
                item = cc.instantiate(orderItemTemplete)
                item.parent = this.orderItem_layout
                this.orderItems[i] = item
            }
            let icon = GameKit.ControllerTable.GetComponent(item, "icon", cc.Sprite);
            icon.node.active = false;
            let okNode = GameKit.ControllerTable.GetNode(item, "ok");
            let rewardItem = GameKit.ControllerTable.GetComponent(item, "rewarditem", ContentModel);
            if (i < ids.length) {
                item.active = true
                okNode.active = false
                let iconId = parseInt(ids[i])
                let meta = Meta.MetaManager.GetMeta(Meta.MetaType.MergeElements, iconId)
                let content = Game.Content.FromString(Game.Content.Types.MergeIcon + "=+" + iconId + "=1");

                rewardItem.show(content, { infoBtnParams: { canTouch: false, showInfoBtn: false }, iconParams: { forceTouch: true } })

            } else {
                item.active = false
            }
        }

        this.light.active = false
        this.completeBtn.active = false
        this.light1.active = false
        let rewards = this._normalizeRewardContents(order.rewards)
        let rewardItemsCountMaxCount = 3;
        let rewardlayout_1=GameKit.ControllerTable.GetNode(this.reward_layout, "rewardlayout_1");
        let rewardTemplete1 = GameKit.ControllerTable.GetNode(rewardlayout_1, "item");

        let rewardlayout_2=GameKit.ControllerTable.GetNode(this.reward_layout, "rewardlayout_2");
        let rewardTemplete2 = GameKit.ControllerTable.GetNode(rewardlayout_2, "item");
        for (let i = 0; i < rewardItemsCountMaxCount; i++) {
            let reward_node
            if (this.rewardItems.length > i) {
                reward_node = this.rewardItems[i]
            } else {
                reward_node = cc.instantiate(rewardTemplete2)
                reward_node.parent = rewardlayout_2
                this.rewardItems[i] = reward_node
            }
            if (i < rewards.length) {
                let reward = rewards[i]
                reward_node.active = true
                reward_node.getComponent(ContentModel).show(reward)
                if (reward.type == Game.Content.Types.RandomPack || reward.type == Game.Content.Types.Gift) {
                    reward_node.getChildByName("info").active = true
                } else {
                    reward_node.getChildByName("info").active = false
                }
            } else {
                reward_node.active = false
            }
        }

        // order.activityRewards=[]
        //{count: 24, activityId: 270001}
        let activityContentArr = []
        if (order.collectRewards && order.collectRewards.length) {
            order.collectRewards.forEach(reward => {
                let activityData = Meta.MetaManager.GetMeta(Meta.MetaType.Activity, reward.activityId)
                if (!activityData) return
                let param = activityData.Param() || {}
                let symbolId = param.symbolId || param.showSymbolId
                if (symbolId == null) return
                activityContentArr.push(
                    { cid: symbolId, type: 110, count: reward.count, activityId: reward.activityId }
                )
            })
        }
        // order.activityRewards.push(
        //     { cid: 2, type: 110, count: 8,activityId:270001 }
        // )
        let activityRewardsMaxCount = 2
        let activityrewardTemplete = GameKit.ControllerTable.GetNode(this.activityRewards_layout, "item");
        if (activityContentArr && activityContentArr.length && activityContentArr.length > 0) {
            let activityRewardsContent = Game.Content.FromContents(activityContentArr)
            for (let i = 0; i < activityRewardsMaxCount; i++) {
                let activityReward;
                if (this.activityRewards.length > i) {
                    activityReward = this.activityRewards[i]
                } else {
                    activityReward = cc.instantiate(activityrewardTemplete)
                    activityReward.parent = this.activityRewards_layout
                    this.activityRewards[i] = activityReward
                }
                if (i < activityRewardsContent.length) {
                    let activityRewardContent = activityRewardsContent[i]

                    activityReward.active = true
                    activityReward.getComponent(ContentModel).show(activityRewardContent, { activityId: activityContentArr[i].activityId })
                    if (activityRewardContent.type == Game.Content.Types.RandomPack || activityRewardContent.type == Game.Content.Types.Gift) {
                        activityReward.getChildByName("info").active = true
                    } else {
                        activityReward.getChildByName("info").active = false
                    }
                } else {
                    activityReward.active = false
                }
            }
        } else {
            for (let i = 0; i < this.activityRewards.length; i++) {
                let activityReward = this.activityRewards[i]
                activityReward.active = false
            }
        }


        let additionMaxCount = 1
        let additionTemplete = GameKit.ControllerTable.GetNode(this.additionalRewards_layout, "item");
        if (order.additionRewards && order.additionRewards.length && order.additionRewards.length > 0) {
            let additionalRewards = Game.Content.FromContents(order.additionRewards)
            // console.log(additionalRewards,'additionalRewards');
            for (let i = 0; i < additionMaxCount; i++) {
                let additionalReward;
                if (this.additionalRewards.length > i) {
                    additionalReward = this.additionalRewards[i]
                } else {
                    additionalReward = cc.instantiate(additionTemplete)
                    additionalReward.parent = this.additionalRewards_layout
                    this.additionalRewards[i] = additionalReward
                }
                if (i < additionalRewards.length) {
                    let additionalRewardContent = additionalRewards[i]
                    additionalReward.active = true
                    additionalReward.getComponent(ContentModel).show(additionalRewardContent)
                    if (additionalRewardContent.type == Game.Content.Types.RandomPack || additionalRewardContent.type == Game.Content.Types.Gift) {
                        additionalReward.getChildByName("info").active = true
                    } else {
                        additionalReward.getChildByName("info").active = false
                    }
                } else {
                    additionalReward.active = false
                }
            }
        } else {
            for (let i = 0; i < this.additionalRewards.length; i++) {
                let additionalReward = this.additionalRewards[i]
                additionalReward.active = false
            }
        }

    },
    GetSlotIndex() {
        if (!this.node.active) {
            return -1
        }
        return this.slotIndex
    },

    /**检查是否完成
     * @param {Array} stageIds 
     */
    CheckComplete(stageIds, shouldPlayCompleteAnim) {
        let completeIds = []
        let okCount = 0
        let newstageIds = stageIds.concat()
        this.globalPosList = []
        // console.log(newstageIds,'CheckComplete',this.ids);
        for (let i = 0; i < this.orderItems.length; i++) {
            let item = this.orderItems[i]
            let okNode = GameKit.ControllerTable.GetNode(item, "ok");
            let icon = GameKit.ControllerTable.GetComponent(item, "icon", cc.Sprite);
            if (item.active && i < this.ids.length) {
                okNode.active = false
                let iconId = parseInt(this.ids[i])
                if (newstageIds.includes(iconId)) {
                    newstageIds.splice(newstageIds.indexOf(iconId), 1)
                    okNode.active = true
                    completeIds.push(iconId)

                    okCount++
                } else {
                    okNode.active = false
                }
                this.globalPosList.push({
                    id: iconId,
                    globalPos: icon.node.convertToWorldSpaceAR(cc.v2(0, 0)),
                })
            }
        }
        let wasComplete = this.isComplete || (this.completeBtn && this.completeBtn.active)
        let isCompleteNow = okCount == this.ids.length
        if (isCompleteNow || wasComplete) {
            MergeOrderDebugLog("CheckComplete", {
                orderId: this._orderData ? this._orderData.orderId : null,
                slotIndex: this.slotIndex,
                ids: this.ids ? this.ids.concat() : [],
                requiredPieces: this._orderData ? MergeOrderDebugClone(this._orderData.requiredPieces) : null,
                matchedCells: this._orderData ? MergeOrderDebugClone(this._orderData.matchedCells) : null,
                stageIds: stageIds ? stageIds.concat() : [],
                completeIds: completeIds.concat(),
                okCount: okCount,
                idsLength: this.ids.length,
                wasComplete: wasComplete,
                isCompleteNow: isCompleteNow,
            })
        }
        if (isCompleteNow) {
            if (shouldPlayCompleteAnim && !wasComplete) {
                this.PlayComplete()
            }
            this.isComplete = true
            this.light.active = true

            this.completeBtn.active = true
            this.light1.active = true
        } else {
            this.completeBtn.active = false
            this.light1.active = false
            this.light.active = false
            this.isComplete = false
        }
        return completeIds
    },
    /**隐藏完成按钮 */
    HideCompleteBtn() {
        this.completeBtn.active = false
        this.light1.active = false
        this.isComplete = false
        this.light.active = false
    },
    PlayCompleteBtnEffect() {
        let mergeUI = GamePlay.instance.mergeRoot.mergeNodeUI
        let completeBtnWorldPos = this.completeBtn ? this.completeBtn.convertToWorldSpaceAR(cc.v2(0, 0)) : null
        if (completeBtnWorldPos && completeBtnWorldPos.clone) {
            completeBtnWorldPos = completeBtnWorldPos.clone()
        }
        if (completeBtnWorldPos && mergeUI && mergeUI.PlayJueSeWanChengEnter) {
            mergeUI.PlayJueSeWanChengEnter(completeBtnWorldPos)
        }
    },
    /**
     * 当前帧：每个需求 mergeId（与 matchedCells / requiredPieces 的键一致）对应订单槽位上图标的世界坐标。
     * @returns {Object.<string, cc.Vec2>}
     */
    getIconWorldPosByMergeIdMap() {
        let map = {}
        if (!this.ids || !this.orderItems) return map
        for (let i = 0; i < this.orderItems.length; i++) {
            if (i >= this.ids.length) break
            let item = this.orderItems[i]
            if (!item || !item.active) continue
            let icon = GameKit.ControllerTable.GetComponent(item, 'icon', cc.Sprite)
            if (!icon || !icon.node) continue
            let idKey = String(this.ids[i])
            let wp = icon.node.convertToWorldSpaceAR(cc.v2(0, 0))
            map[idKey] = wp.clone()
        }
        return map
    },
    /**
     * 点击完成按钮
     * @returns 
     */
    onClickCompleteBtn() {
        if (GamePlay.instance.mergeRoot.mergeLevelNode.IsNetRunning()) {
            GamePlay.instance.mergeRoot.mergeNodeUI.PlayAdditionDscAnim('正在操作，请稍候…')
            return
        }
        let slotIndex = this.GetSlotIndex()
        if (slotIndex == -1) {
            return
        }
        if (!Game.MergeTutorialManager) {
            try {
                require('MergeTutorialManager')
            } catch (e) {
            }
        }
        this.PlayCompleteBtnEffect()
        if (Game.MergeTutorialManager && Game.MergeTutorialManager.TryClaimTutorialOrder && Game.MergeTutorialManager.TryClaimTutorialOrder(slotIndex, this)) {
            return
        }
        let orderId = this._orderData && this._orderData.orderId
        let orderBeforeClaim = orderId != null && Game.SUserMerge.GetOrderDataByOrderId
            ? Game.SUserMerge.GetOrderDataByOrderId(orderId)
            : Game.SUserMerge.GetOrderDataBySlotIndex(slotIndex)
        let boardData = Game.SUserMerge.GetMergeMapData()
        let warehouseData = Game.SUserMerge.GetStoreData()
        MergeOrderDebugLog("onClickCompleteBtn.beforeClaim", {
            orderId: orderBeforeClaim ? orderBeforeClaim.orderId : null,
            uiOrderId: orderId,
            slotIndex: slotIndex,
            slotIndexType: typeof slotIndex,
            uiIds: this.ids ? this.ids.concat() : [],
            uiIsComplete: this.isComplete,
            completeBtnActive: this.completeBtn ? this.completeBtn.active : null,
            order: MergeOrderDebugClone(orderBeforeClaim),
            pieceCounts: SR && SR.SRMerge && SR.SRMerge.DebugCountPieces ? SR.SRMerge.DebugCountPieces(boardData, warehouseData) : null,
            boardData: MergeOrderDebugClone(boardData),
            warehouseData: MergeOrderDebugClone(warehouseData),
        })
        let mergeUI = GamePlay.instance.mergeRoot.mergeNodeUI
        mergeUI.orderGroup.BeginClaimTransition()
        mergeUI.HideOrderCompleteBtn()

        let currentOrder = orderBeforeClaim || Game.SUserMerge.GetOrderDataBySlotIndex(slotIndex)
        if (!currentOrder) {
            console.error("order claim missing order data", { orderId: orderId, slotIndex: slotIndex })
            mergeUI.orderGroup.EndClaimTransition()
            return
        }
        let orderData = currentOrder.matchedCells || {}
        let globalPosByMergeId = this.getIconWorldPosByMergeIdMap()

        let storeDataStrArr = []
        for (const mergeIdKey in orderData) {
            if (!Object.prototype.hasOwnProperty.call(orderData, mergeIdKey)) continue
            const pnameArr = orderData[mergeIdKey]
            pnameArr.forEach(pname => {
                if (pname.indexOf('warehouse') > -1) {
                    let storeIndex = pname.split('_')[1]
                    let mergeDataStr = Game.SUserMerge.GetStoreData()[storeIndex]
                    storeDataStrArr.push(mergeDataStr)
                }
            });

        }


        GamePlay.instance.mergeRoot.mergeLevelNode.SetNetRunning(true)
        let lv = GamePlay.instance.mergeRoot.mergeLevelNode
        lv.updateMergeMapEvent({ actionType: MergeTypes.MergeActionType.CLAIM_ORDER, slotIndex: slotIndex, orderId: orderId, forceServer: true }).then((result) => {
            lv.ClaimOrderReward(orderData, globalPosByMergeId, storeDataStrArr, () => {
                this.showRewardAnim(() => {
                    mergeUI.orderGroup.PlayClaimedOrderRemoveAnim(this, () => {
                        mergeUI.InitOrderList()
                        GamePlay.instance.mergeRoot.mergeLevelNode.SetNetRunning(false)
                    })
                })

            })
        }).catch((err) => {
            console.error(err, "order claim error");
            mergeUI.orderGroup.EndClaimTransition()
            GamePlay.instance.mergeRoot.mergeLevelNode.SetNetRunning(false)
        });
    },

    /**
     * 显示奖励动画
     */
    showRewardAnim(cb) {
        this.scheduleOnce(() => {
            this.playActivityRewardAnim(() => {
                this.playRewardItemAnim(this.rewardItems.concat(this.additionalRewards), cb)
            })
        });

    },
    playActivityRewardAnim(cb) {
        let activityData = []
        for (let index = 0; index < this.activityRewards.length; index++) {
            let reward_node = this.activityRewards[index]
            if (reward_node.active) {
                reward_node.active = false
                let contentModel = reward_node.getComponent(ContentModel)
                if (contentModel && contentModel.content && contentModel.params && contentModel.icon) {
                    let activityId = contentModel.params.activityId
                    if (activityId) {
                        activityData.push({
                            activityId: activityId,
                            animCount: contentModel.content.Count(),
                            fromWorldPos: contentModel.icon.node.convertToWorldSpaceAR(cc.v2(0, 0))
                        })
                    }
                }
            }
        }

        GamePlay.instance.mergeRoot.mergeNodeUI.PlayCollectAnimation(activityData, cb)
    },
    playRewardItemAnim(rewardItems, cb) {
        let flyRewardData = []
        for (let i = 0; i < rewardItems.length; i++) {
            let reward_node = rewardItems[i]
            if (reward_node.active) {
                let contentModel = reward_node.getComponent(ContentModel)
                reward_node.active = false
                if (contentModel && contentModel.content && contentModel.icon) {
                    let reward = contentModel.content
                    flyRewardData.push({
                        contentType: reward.Type(),
                        globalFromPos: contentModel.icon.node.convertToWorldSpaceAR(cc.v2(0, 0)),
                        spriteFrame: contentModel.icon.spriteFrame
                    })
                }
            }
        }

        if (flyRewardData.length <= 0) {
            if (cb) cb()
            return
        }

        let finishedCount = 0
        let finishOne = () => {
            finishedCount++
            if (finishedCount >= flyRewardData.length) {
                if (cb) cb()
            }
        }

        for (let i = 0; i < flyRewardData.length; i++) {
            let data = flyRewardData[i]
            GamePlay.instance.mergeRoot.mergeNodeUI.PlayCoinFlyToTargetAnim(data.globalFromPos, Math.floor(Math.random() * 8) + 1, [data.spriteFrame], data.contentType, undefined, finishOne)
        }
    }
});
