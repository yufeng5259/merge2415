// Learn cc.Class:
//  - [Chinese] https://docs.cocos.com/creator/manual/zh/scripting/class.html
//  - [English] http://docs.cocos2d-x.org/creator/manual/en/scripting/class.html
// Learn Attribute:
//  - [Chinese] https://docs.cocos.com/creator/manual/zh/scripting/reference/attributes.html
//  - [English] http://docs.cocos2d-x.org/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - [Chinese] https://docs.cocos.com/creator/manual/zh/scripting/life-cycle-callbacks.html
//  - [English] https://www.cocos2d-x.org/docs/creator/manual/en/scripting/life-cycle-callbacks.html

let MergeOrder = require('MergeOrder')
cc.Class({
    extends: cc.Component,

    properties: {
        orderList: {
            type: MergeOrder,
            default: [],
            displayName: "Order List Item",
            tooltip: "The list of orders to display",
        },
        orderItem:{
            type: cc.Node,
            default: null,
            displayName: "Order Item Node",
            tooltip: "Node for each order item",
        }
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        this._initOrderListFromOrderItem()
    },

    start () {
        this._cacheOrderNodeDefaultPos()
        this._isPlayingClaimAnim = false
        this._pendingOrdersForInit = null
        this._ensureRuntimeState()
    },
    _initOrderListFromOrderItem() {
        let maxOrderCount = 8
        this.orderList = []
        if (!this.orderItem) {
            return
        }

        let parent = this.orderItem.parent || this.node
        let sourceIndex = this.orderItem.getSiblingIndex()
        for (let i = 0; i < maxOrderCount; i++) {
            let itemNode = i === 0 ? this.orderItem : cc.instantiate(this.orderItem)
            if (i > 0) {
                itemNode.parent = parent
                itemNode.setSiblingIndex(sourceIndex + i)
            }
            itemNode.active = false

            let order = itemNode.getComponent(MergeOrder)
            if (order) {
                this.orderList.push(order)
            }
        }
    },
    _ensureRuntimeState() {
        if (!this._orderKeyByUuid) {
            this._orderKeyByUuid = {}
        }
        if (!this._lastCompleteStateByOrderKey) {
            this._lastCompleteStateByOrderKey = {}
        }
        if (!this._lastSortedOrderKeys) {
            this._lastSortedOrderKeys = []
        }
    },
    _resetRuntimeState() {
        this._orderKeyByUuid = {}
        this._lastCompleteStateByOrderKey = {}
        this._lastSortedOrderKeys = []
    },
    _buildOrderIdentityKey(order) {
        if (!order) return ''
        if (order.orderId != null) {
            return String(order.orderId)
        }
        let requiredPieces = order.requiredPieces || {}
        let requiredPieceKeys = Object.keys(requiredPieces).sort()
        let requiredPiecePart = requiredPieceKeys.map(k => `${k}:${requiredPieces[k]}`).join('|')
        return [
            order.slotIndex,
            order.roleName,
            requiredPiecePart,
        ].join('#')
    },
    _buildOrderDataKey(order) {
        if (!order) return ''
        let requiredPieces = order.requiredPieces || {}
        let requiredPieceKeys = Object.keys(requiredPieces).sort()
        let requiredPiecePart = requiredPieceKeys.map(k => `${k}:${requiredPieces[k]}`).join('|')
        let rewardsPart = JSON.stringify(order.rewards || [])
        let collectRewardsPart = JSON.stringify(order.collectRewards || [])
        let additionRewardsPart = JSON.stringify(order.additionRewards || [])
        return [
            order.orderId,
            order.slotIndex,
            order.roleName,
            requiredPiecePart,
            rewardsPart,
            collectRewardsPart,
            additionRewardsPart,
        ].join('#')
    },
    _getOrderLayout() {
        let layout = this.node.getComponent(cc.Layout)
        if (layout) return layout
        if (this.orderList && this.orderList.length > 0 && this.orderList[0].node.parent) {
            return this.orderList[0].node.parent.getComponent(cc.Layout)
        }
        if (this.orderItem && this.orderItem.parent) {
            return this.orderItem.parent.getComponent(cc.Layout)
        }
        return null
    },
    _updateLayout() {
        let layout = this._getOrderLayout()
        if (layout) {
            layout.updateLayout()
        }
        return layout
    },
    _snapshotActiveOrderPosByKey() {
        this._ensureRuntimeState()
        let posByKey = {}
        for (let i = 0; i < this.orderList.length; i++) {
            let order = this.orderList[i]
            if (!order.node.active) continue
            let key = this._orderKeyByUuid[order.node.uuid]
            if (!key) continue
            posByKey[key] = order.node.position.clone()
        }
        return posByKey
    },
    _getActiveOrdersBySiblingIndex() {
        return this.orderList
            .filter(order => order.node.active)
            .sort((a, b) => a.node.getSiblingIndex() - b.node.getSiblingIndex())
    },
    _moveOrdersFromOldPos(oldPosByKey, duration) {
        let layout = this._getOrderLayout()
        let layoutWasEnabled = !!(layout && layout.enabled)
        let targetPosByKey = this._snapshotActiveOrderPosByKey()
        if (layout && layoutWasEnabled) {
            layout.enabled = false
        }
        let hasMove = false
        for (let i = 0; i < this.orderList.length; i++) {
            let order = this.orderList[i]
            if (!order.node.active) continue
            let key = this._orderKeyByUuid[order.node.uuid]
            let fromPos = oldPosByKey[key]
            let toPos = targetPosByKey[key]
            if (!fromPos || !toPos) continue
            if (fromPos.equals && fromPos.equals(toPos)) continue
            hasMove = true
            order.node.position = fromPos
            order.node.stopAllActions()
            order.node.runAction(cc.moveTo(duration, toPos).easing(cc.easeCubicActionOut()))
        }
        if (layout && layoutWasEnabled) {
            this.scheduleOnce(() => {
                layout.enabled = true
                layout.updateLayout()
            }, hasMove ? duration : 0)
        }
    },
    _cacheOrderNodeDefaultPos() {
        this._orderNodeDefaultPos = this.orderList.map(order => order.node.position.clone())
    },
    _restoreOrderNodeTransformByIndex(index) {
        if (!this._orderNodeDefaultPos || this._orderNodeDefaultPos.length !== this.orderList.length) {
            this._cacheOrderNodeDefaultPos()
        }
        let order = this.orderList[index]
        if (!order) return
        order.node.stopAllActions()
        order.node.scale = cc.v2(1, 1)
        order.node.opacity = 255
        order.node.position = this._orderNodeDefaultPos[index].clone()
    },
    _findReusableOrderForData(orderData, usedOrders) {
        let identityKey = this._buildOrderIdentityKey(orderData)
        for (let i = 0; i < this.orderList.length; i++) {
            let order = this.orderList[i]
            if (usedOrders.indexOf(order) !== -1) continue
            if (!order.node.active) continue
            if (this._orderKeyByUuid[order.node.uuid] === identityKey) {
                return order
            }
        }
        for (let i = 0; i < this.orderList.length; i++) {
            let order = this.orderList[i]
            if (usedOrders.indexOf(order) !== -1) continue
            if (!order.node.active) {
                return order
            }
        }
        for (let i = 0; i < this.orderList.length; i++) {
            let order = this.orderList[i]
            if (usedOrders.indexOf(order) === -1) {
                return order
            }
        }
        return null
    },
    _buildDisplayOrderDataList(orders) {
        let sourceOrders = orders || []
        let sourceOrderByIdentityKey = {}
        for (let i = 0; i < sourceOrders.length; i++) {
            sourceOrderByIdentityKey[this._buildOrderIdentityKey(sourceOrders[i])] = sourceOrders[i]
        }

        let result = []
        let usedIdentityKeys = {}
        let activeOrders = this._getActiveOrdersBySiblingIndex()
        for (let i = 0; i < activeOrders.length; i++) {
            let oldKey = this._orderKeyByUuid[activeOrders[i].node.uuid]
            let orderData = sourceOrderByIdentityKey[oldKey]
            if (!orderData) continue
            result.push(orderData)
            usedIdentityKeys[oldKey] = true
        }

        for (let i = 0; i < sourceOrders.length; i++) {
            let key = this._buildOrderIdentityKey(sourceOrders[i])
            if (usedIdentityKeys[key]) continue
            result.push(sourceOrders[i])
        }
        return result
    },
    _applyInitOrderList(orders) {
        this._ensureRuntimeState()
        orders = this._buildDisplayOrderDataList(orders || [])
        let oldPosByKey = this._snapshotActiveOrderPosByKey()
        let nextOrderKeys = orders.map(order => this._buildOrderDataKey(order))
        let currentOrderKeys = this._getActiveOrdersBySiblingIndex()
            .map(order => this._buildOrderDataKey(order._orderData))
        if (currentOrderKeys.length === nextOrderKeys.length) {
            let same = true
            for (let i = 0; i < nextOrderKeys.length; i++) {
                if (currentOrderKeys[i] !== nextOrderKeys[i]) {
                    same = false
                    break
                }
            }
            if (same) {
                return
            }
        }
        // console.log('InitOrderList',orders);
        let usedOrders = []
        for(let i=0;i<orders.length && i<this.orderList.length;i++){
            let orderData = orders[i]
            let order = this._findReusableOrderForData(orderData, usedOrders)
            if (!order) continue
            usedOrders.push(order)
            let identityKey = this._buildOrderIdentityKey(orderData)
            let dataKey = this._buildOrderDataKey(orderData)
            let oldIdentityKey = this._orderKeyByUuid[order.node.uuid]
            let oldDataKey = this._buildOrderDataKey(order._orderData)
            if (oldIdentityKey !== identityKey) {
                let defaultIndex = this.orderList.indexOf(order)
                this._restoreOrderNodeTransformByIndex(defaultIndex)
                delete oldPosByKey[identityKey]
            }
            order.node.active = true
            if (oldIdentityKey !== identityKey || oldDataKey !== dataKey) {
                order.Init(orderData)
            }
            order._orderData = orderData
            this._orderKeyByUuid[order.node.uuid] = identityKey
            order.node.setSiblingIndex(i)
        }
        for(let i=0;i<this.orderList.length;i++){
            let order = this.orderList[i]
            if(usedOrders.indexOf(order) === -1){
                this._restoreOrderNodeTransformByIndex(i)
                order.node.active = false
                order._orderData = null
                delete this._orderKeyByUuid[order.node.uuid]
            }
        }
        this._lastSortedOrderKeys = this._getActiveOrdersBySiblingIndex()
            .map(order => this._orderKeyByUuid[order.node.uuid] || '')
        this._updateLayout()
        this._moveOrdersFromOldPos(oldPosByKey, 0.22)
    },
    InitOrderList(orders){
        if (this._isPlayingClaimAnim) {
            this._pendingOrdersForInit = orders
            return
        }
        this._applyInitOrderList(orders)
    },
    BeginClaimTransition() {
        this._isPlayingClaimAnim = true
    },
    EndClaimTransition() {
        this._isPlayingClaimAnim = false
        this._flushPendingInitOrderList()
    },
    _flushPendingInitOrderList() {
        if (!this._pendingOrdersForInit) return
        let pendingOrders = this._pendingOrdersForInit
        this._pendingOrdersForInit = null
        this._applyInitOrderList(pendingOrders)
    },
    PlayClaimedOrderRemoveAnim(claimedOrderRef, cb) {
        let activeOrders = this._getActiveOrdersBySiblingIndex()
        let claimedOrder = null
        if (claimedOrderRef && claimedOrderRef.node) {
            claimedOrder = claimedOrderRef
        } else {
            let claimedSlotIndex = claimedOrderRef
            claimedOrder = activeOrders.find(o => Number(o.slotIndex) === Number(claimedSlotIndex))
        }
        if (!claimedOrder) {
            this.EndClaimTransition()
            if (cb) cb()
            return
        }
        let claimedIndex = activeOrders.indexOf(claimedOrder)
        let actionDuration = 0.2
        let moveDuration = 0.22
        let layout = this._getOrderLayout()
        let layoutWasEnabled = !!(layout && layout.enabled)
        let followOrders = activeOrders.slice(claimedIndex + 1)
        let oldPosByUuid = {}
        let targetPosByUuid = {}
        followOrders.forEach(order => {
            oldPosByUuid[order.node.uuid] = order.node.position.clone()
        })
        for (let i = claimedIndex + 1; i < activeOrders.length; i++) {
            let order = activeOrders[i]
            let targetOrder = activeOrders[i - 1]
            if (!order || !targetOrder) continue
            targetPosByUuid[order.node.uuid] = targetOrder.node.position.clone()
        }

        claimedOrder.node.stopAllActions()
        if (claimedOrder.PlayLeave) {
            claimedOrder.PlayLeave()
        }
        claimedOrder.node.runAction(cc.sequence(
            cc.spawn(
                cc.scaleTo(actionDuration, 0, 0),
                cc.fadeOut(actionDuration)
            ),
            cc.callFunc(() => {
                claimedOrder.node.active = false
                if (layout && layoutWasEnabled) {
                    layout.enabled = false
                }
                followOrders.forEach(order => {
                    if (!order.node.active) return
                    let toPos = targetPosByUuid[order.node.uuid]
                    let fromPos = oldPosByUuid[order.node.uuid]
                    if (!fromPos || !toPos) return
                    order.node.position = fromPos
                    order.node.stopAllActions()
                    order.node.runAction(cc.moveTo(moveDuration, toPos).easing(cc.easeCubicActionOut()))
                })
                this.scheduleOnce(() => {
                    if (layout && layoutWasEnabled) {
                        layout.enabled = true
                        layout.updateLayout()
                    }
                    followOrders.forEach(order => {
                        if (!order.node.active) return
                        let toPos = targetPosByUuid[order.node.uuid]
                        if (toPos) order.node.position = toPos
                    })
                    this.EndClaimTransition()
                    if (cb) cb()
                }, moveDuration)
            })
        ))
    },
    /**隐藏订单完成按钮 */
    HideOrderCompleteBtn(){
        for(let i=0;i<this.orderList.length;i++){
            let order = this.orderList[i]
            order.HideCompleteBtn()
        }
    },
    _isOrderComplete(order, stageIds) {
        if (!order.ids || order.ids.length === 0) return false
        let s = stageIds.concat()
        for (let i = 0; i < order.ids.length; i++) {
            let idx = s.indexOf(parseInt(order.ids[i]))
            if (idx === -1) return false
            s.splice(idx, 1)
        }
        return true
    },
    _sortActiveOrdersByComplete(stageIds) {
        let activeOrders = this._getActiveOrdersBySiblingIndex()
        let oldPosByKey = this._snapshotActiveOrderPosByKey()
        let orderIndexByUuid = {}
        activeOrders.forEach((order, index) => {
            orderIndexByUuid[order.node.uuid] = index
        })
        activeOrders.sort((a, b) => {
            let aComplete = this._isOrderComplete(a, stageIds)
            let bComplete = this._isOrderComplete(b, stageIds)
            if (aComplete === bComplete) {
                return orderIndexByUuid[a.node.uuid] - orderIndexByUuid[b.node.uuid]
            }
            return aComplete ? -1 : 1
        })
        let nextSortedKeys = activeOrders.map(order => this._orderKeyByUuid[order.node.uuid] || '')
        let sameOrder = this._lastSortedOrderKeys.length === nextSortedKeys.length
        if (sameOrder) {
            for (let i = 0; i < nextSortedKeys.length; i++) {
                if (this._lastSortedOrderKeys[i] !== nextSortedKeys[i]) {
                    sameOrder = false
                    break
                }
            }
        }
        if (sameOrder) return
        for (let i = 0; i < activeOrders.length; i++) {
            activeOrders[i].node.setSiblingIndex(i)
        }
        this._lastSortedOrderKeys = nextSortedKeys
        this._updateLayout()
        this._moveOrdersFromOldPos(oldPosByKey, 0.22)
    },
    CheckOrderComplete(stageIds){
        this._ensureRuntimeState()
        this._sortActiveOrdersByComplete(stageIds)
        let allcompleteIds = []
        let completeOrderIds = []
        let hasNewCompleteOrder = false
        for (let i = 0; i < this.orderList.length; i++) {
            let order = this.orderList[i]
            if (order.node.active) {
                let key = this._orderKeyByUuid[order.node.uuid]
                let isCompleteNow = this._isOrderComplete(order, stageIds)
                let hasLastState = Object.prototype.hasOwnProperty.call(this._lastCompleteStateByOrderKey, key)
                let shouldPlayCompleteAnim = hasLastState && !this._lastCompleteStateByOrderKey[key] && isCompleteNow
                if (shouldPlayCompleteAnim) {
                    hasNewCompleteOrder = true
                }
                let completeIds = order.CheckComplete(stageIds, shouldPlayCompleteAnim)
                this._lastCompleteStateByOrderKey[key] = isCompleteNow
                allcompleteIds.push(...completeIds)
                if (isCompleteNow) {
                    completeOrderIds.push(...completeIds)
                }
            }
        }
        // 去重
        allcompleteIds = [...allcompleteIds]
        completeOrderIds = [...completeOrderIds]
        return {
            completeIds: allcompleteIds,
            completeOrderIds: completeOrderIds,
            hasNewCompleteOrder: hasNewCompleteOrder,
        }
    },

    // update (dt) {},
});
