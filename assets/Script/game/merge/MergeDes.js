let ContentModel = require('ContentModel')
var MergeTypes = require('MergeTypes');
var MergeCookingDes = require('MergeCookingDes');
var MergeBubbleDes = require('MergeBubbleDes');

cc.Class({
    extends: cc.Component,

    properties: {
        desLabel: cc.RichText,
        contentDesNode: cc.Node,
        defaultDesNode: cc.Node,
        mergeElementBack: cc.Node,
        cookingDes: MergeCookingDes,
        bubbleDesNode: MergeBubbleDes,

        deleteButton: cc.Node,
        sellButton: cc.Node,
        openButton: cc.Node,
        nameLabel: cc.Label,
    },
    onLoad() {
        this.mergeElementBack.active = false;
        this.contentDesNode.active = false;
        this.defaultDesNode.active = true;
        this.cookingDes.node.active = false;
        this.bubbleDesNode.node.active=false;
        this._lastShowKey = null;
    },

    Show(meta, mergeItem) {
        if (meta) {
            let mergeDataStr = mergeItem.GetMergeData();
            let instanceId = mergeItem.GetGeneratorInstanceId();
            let isBubble = mergeItem.IsBubble();
            let bubbleData = isBubble ? Game.SUserMerge.GetBubbleByTilePos(mergeItem.tx, mergeItem.ty) : null;
            let cookingData = null
            if (meta.FunctionType() == MergeTypes.MergeFunctionType.COOKING) {
                let cookingId = Game.SUserMerge.getGeneratorIdByMergeTilePos(mergeItem.tx, mergeItem.ty);
                cookingData = Game.SUserMerge.GetCookingState(cookingId);
            }
            let showKey = [
                meta.Id(),
                mergeItem.tx,
                mergeItem.ty,
                mergeDataStr,
                instanceId,
                isBubble ? JSON.stringify(bubbleData || {}) : "",
                isBubble ? Game.SUserMerge.BubbleFreeCount() : "",
                cookingData ? JSON.stringify(cookingData) : ""
            ].join("_");
            if (this._lastShowKey == showKey) {
                return;
            }
            this._lastShowKey = showKey;

            this.mergeDataStr = mergeDataStr;
            this.instanceId = instanceId;

            this.generateNode = mergeItem.node;

            this.meta = meta;
            this.tx = mergeItem.tx;
            this.ty = mergeItem.ty;
            let canDrag = mergeItem.IfCanDrag();

            this.contentDesNode.active = true;
            this.defaultDesNode.active = false;
            this.mergeElementBack.active = false;
            this.cookingDes.node.active = false;
            this.bubbleDesNode.node.active = false;
            this.desLabel.string = meta.Description();
            this.desLabel.node.active = true;

            // console.log(meta.Description());


            let typeMeta = Meta.MetaManager.GetMeta(Meta.MetaType.MergeType, meta.Type());
            let generatorMeta = Meta.MergeGeneraterMeta.GetGenerateByMergeId(meta.Id())

            let levels = typeMeta.Levels();
            let selectIndex = levels.indexOf(meta.Id());
            this.mergeId = meta.Id();
            if (selectIndex == -1) {
                this.nameLabel.string = meta.Name();
            } else {
                this.nameLabel.string = meta.Name();
            }

            // console.log(mergeItem.tx,"xxx",mergeItem.ty);

            // console.log("meta.IfCanSell()",meta.IfCanSell());
            // console.log("meta.SellPrice()",meta.SellPrice());

            if (isBubble) {
                this.sellButton.active = false;
                this.deleteButton.active = false;
                this.openButton.active = false;
                this.bubbleDesNode.node.active = true;
                this.bubbleDesNode.ShowDes(meta, this.tx, this.ty);
                this.refreshDesLabelLayout();
                return;
            }

            if (this.isHighestGeneratorInType(meta.Id())) {
                this.sellButton.active = false;
                this.deleteButton.active = false;
                this.openButton.active = false;
            } else if (meta.IfCanSell()) {
                /**可以出售 */
                if (canDrag) {
                    /**可以拖拽 */
                    if (meta.SellType() == MergeTypes.MergeActionType.SELL) {
                        let itemModel = GameKit.ControllerTable.GetComponent(this.sellButton, "itemModel", ContentModel)
                        itemModel.show(Game.Content.FromString(meta.SellPrice()))
                        this.sellButton.active = true;
                        this.deleteButton.active = false;
                        this.openButton.active = false;
                    } else if (meta.SellType() == MergeTypes.MergeActionType.DELETE) {
                        this.sellButton.active = false;
                        this.deleteButton.active = true;
                        this.openButton.active = false;
                    } else {
                        this.sellButton.active = false;
                        this.deleteButton.active = false;
                        this.openButton.active = false;
                    }
                } else {
                    /**不可以拖拽 */
                    this.deleteButton.active = false;
                    this.sellButton.active = false;
                    this.openButton.active = false;
                }
            } else {
                /**不可以出售 */
                if (meta.SellType() == MergeTypes.MergeActionType.OPEN) {
                    if (mergeItem.IfNeedOpen()) {
                        this.sellButton.active = false;
                        this.deleteButton.active = false;
                        this.openButton.active = true;
                        let timeLabel = GameKit.ControllerTable.GetComponent(this.openButton, "label_time", cc.Label)
                        timeLabel.string = mergeItem.GetOpenTime();
                    } else {
                        this.sellButton.active = false;
                        this.deleteButton.active = false;
                        this.openButton.active = false;
                    }
                } else {

                    if (meta.FunctionType() == MergeTypes.MergeFunctionType.COOKING) {
                        let toolCellKey = this.tx + "_" + this.ty;
                        if (!cookingData || cookingData.ingredientIds.length == 0) {
                            this.cookingDes.node.active = false;
                            // console.log("烹饪数据不存在");
                            this.desLabel.node.active = true;
                        } else {
                            let state1 = 2
                            if (cookingData.status == "loaded") {
                                state1 = 1;
                                this.desLabel.node.active = false;
                            } else if (cookingData.status == "cooking") {
                                if (GameKit.TimeUtil.getCurrentTime() >= cookingData.finishTime) {
                                    state1 = 3;
                                    this.desLabel.node.active = true;
                                    this.desLabel.string = GameKit.i18n.t("Merge_Cooking_Finish_Des");
                                } else {
                                    this.desLabel.node.active = false;
                                    state1 = 2;
                                }

                            }
                            this.cookingDes.ShowCookingDes(state1, cookingData, toolCellKey)

                        }
                    }
                    this.deleteButton.active = false;
                    this.sellButton.active = false;
                    this.openButton.active = false;
                }
            }
            this.refreshDesLabelLayout();
        } else {
            /**没有meta */
            this._lastShowKey = null;
            this.contentDesNode.active = false;
            this.defaultDesNode.active = true;
            this.mergeElementBack.active = false;
            this.cookingDes.node.active = false;
            this.bubbleDesNode.node.active = false;
        }
    },
    refreshDesLabelLayout() {
        if (!this.desLabel || !this.desLabel.node || !this.desLabel.node.active) return
        if (!this.contentDesNode || !this.contentDesNode.active) return

        let bg = this.contentDesNode.getChildByName("bg")
        if (!bg) return

        let left = bg.x - bg.anchorX * bg.width + 5
        let right = bg.x + (1 - bg.anchorX) * bg.width - 5
        let blockNodes = this.getDesRightBlockNodes()
        for (let i = 0; i < blockNodes.length; i++) {
            let nodeLeft = this.getNodeLeftInDesContent(blockNodes[i])
            if (nodeLeft == null) continue
            right = Math.min(right, nodeLeft - 2)
        }

        this.desLabel.node.x = left
        this.desLabel.node.width = Math.max(0, right - left)
    },
    getDesRightBlockNodes() {
        let nodes = [
            this.deleteButton,
            this.sellButton,
            this.openButton,
        ]

        if (this.cookingDes && this.cookingDes.node && this.cookingDes.node.activeInHierarchy) {
            nodes.push(
                GameKit.ControllerTable.GetNode(this.cookingDes.node, "btn_cooking"),
                GameKit.ControllerTable.GetNode(this.cookingDes.node, "btn_reset"),
                GameKit.ControllerTable.GetNode(this.cookingDes.node, "btn_jump")
            )
        }

        if (this.bubbleDesNode && this.bubbleDesNode.node && this.bubbleDesNode.node.activeInHierarchy) {
            let bubbleLayout = this.bubbleDesNode.node.getComponent(cc.Layout)
            if (bubbleLayout) bubbleLayout.updateLayout()
            nodes.push(
                this.bubbleDesNode.btn_broken,
                this.bubbleDesNode.btn_ad,
                this.bubbleDesNode.btn_free,
                this.bubbleDesNode.btn_diamond
            )
        }

        return nodes
    },
    getNodeLeftInDesContent(node) {
        if (!node || !node.activeInHierarchy || !this.contentDesNode) return null
        if (node.width <= 0 || node.height <= 0) return null

        let corners = [
            cc.v2(-node.anchorX * node.width, -node.anchorY * node.height),
            cc.v2((1 - node.anchorX) * node.width, -node.anchorY * node.height),
            cc.v2(-node.anchorX * node.width, (1 - node.anchorY) * node.height),
            cc.v2((1 - node.anchorX) * node.width, (1 - node.anchorY) * node.height),
        ]
        let minX = null
        for (let i = 0; i < corners.length; i++) {
            let worldPos = node.convertToWorldSpaceAR(corners[i])
            let localPos = this.contentDesNode.convertToNodeSpaceAR(worldPos)
            minX = minX == null ? localPos.x : Math.min(minX, localPos.x)
        }
        return minX
    },
    isHighestGeneratorInType(mergeId) {
        if (!Meta.MergeGeneraterMeta.GetGenerateByMergeId(mergeId)) {
            return false;
        }
        let meta = Meta.MetaManager.GetMeta(Meta.MetaType.MergeElements, mergeId);
        let typeMeta = meta ? Meta.MetaManager.GetMeta(Meta.MetaType.MergeType, meta.Type()) : null;
        let levels = typeMeta ? typeMeta.Levels() : [];
        let currentLevel = levels.indexOf(mergeId);
        if (currentLevel < 0) {
            return false;
        }
        let highestLevel = currentLevel;
        this.forEachUserMergePieceId((id) => {
            if (id == mergeId) {
                return;
            }
            if (!Meta.MergeGeneraterMeta.GetGenerateByMergeId(id)) {
                return;
            }
            let level = levels.indexOf(id);
            if (level > highestLevel) {
                highestLevel = level;
            }
        });
        return currentLevel >= highestLevel;
    },
    forEachUserMergePieceId(callback) {
        let readId = (dataStr) => {
            if (!dataStr) {
                return;
            }
            let id = parseInt(dataStr.split("=")[0].split("_")[0]);
            if (!isNaN(id)) {
                callback(id);
            }
        };
        let mapData = Game.SUserMerge.GetMergeMapData() || {};
        for (let key in mapData) {
            readId(mapData[key]);
        }
        let storeData = Game.SUserMerge.GetStoreData() || {};
        for (let key in storeData) {
            readId(storeData[key]);
        }
    },
    GetMergeId() {
        return this.mergeId;
    },
    initMergeElementBack(actionType) {
        this.mergeElementBack.active = true;
        let icon = GameKit.ControllerTable.GetComponent(this.mergeElementBack, "icon", cc.Sprite)
        icon.spriteFrame = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.MergeIcon, this.meta.Icon())
        let itemModel = GameKit.ControllerTable.GetComponent(this.mergeElementBack, "itemModel", ContentModel)
        if (actionType == "sell") {
            itemModel.node.active = true;
            itemModel.show(Game.Content.FromString(this.meta.SellPrice()))
        } else {
            itemModel.node.active = false;
        }

    },
    /**删除合并物品 */
    onClickDelete() {
        //通过点击删除按钮删除物品
        let isRare = this.meta.IsRare();
        // if(isRare){

        // UIRoot.instance.openChildWindow("MergeDialogWindow", {msg:GameKit.i18n.t("ErrorLogin"), confirmStr:GameKit.i18n.t("Reconnect"), confirmFunc:function() {
        //     console.log("onClickDelete");

        // }.bind(this)})
        // return;
        // }
        GamePlay.instance.mergeRoot.mergeLevelNode.DeleteSelectMergeItem(null, null, true, { actionType: "delete", showAnim: true, forceSend: true }, () => {
            this.initMergeElementBack("delete");
        });
    },
    /**出售合并物品 */
    onClickSell() {
        GamePlay.instance.mergeRoot.mergeLevelNode.DeleteSelectMergeItem(null, null, true, { actionType: "sell", showAnim: true, forceSend: true }, () => {
            this.initMergeElementBack("sell");
        });
    },
    /**还原卖出合并物品 */
    onClickReset() {
        GamePlay.instance.mergeRoot.mergeLevelNode.UndoItemFromUI(this.tx + "_" + this.ty, this.mergeDataStr, () => {
            this.defaultDesNode.active = true;
            this.mergeElementBack.active = false;
            this.contentDesNode.active = false;
        });
    },
    /**需要先解锁的，点击开始解锁合并物品 */
    onClickOpenMergeItem() {
        let generatorData = Game.SUserMerge.GetGeneratorByInstanceId(this.instanceId)
        let { onetimeDestroy, nextRefillTime, remainingCount, maxOutputCount } = generatorData
        this.onetimeDestroy = onetimeDestroy;
        this.remainingCount = remainingCount;
        GamePlay.instance.mergeRoot.mergeLevelNode.OpenGenerator(this.mergeId, this.instanceId, this.onetimeDestroy, this.remainingCount, this.tx + "_" + this.ty, this.generateNode, () => {
            this.defaultDesNode.active = true;
            this.mergeElementBack.active = false;
            this.contentDesNode.active = false;
        });
    },

});
