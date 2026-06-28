const List = require('../../GameKit/ui/list/List');
let ContentModel = require('ContentModel')
let MergeContentUtil = require('./MergeContentUtil')

cc.Class({
    extends: cc.Component,

    properties: {
        cookingScrollview: List,

        state1: cc.Node,
        state2: cc.Node,
        state3: cc.Node,

    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    start() {

    },
    /**
     * 鏄剧ず鐑归オ鎻忚堪
     * 鑾峰彇鐑归オ姹犲瓙閲岀殑鐑归オ鏁版嵁锛屾樉绀哄湪鐣岄潰涓?     */
    ShowCookingDes(state, cookingData,toolCellKey) {
        this.toolCellKey = toolCellKey
        this.cookingData = cookingData;
        this.currentState = state
        for (let i = 1; i <= 3; i++) {
            let stateNode = this["state" + i]
            if (stateNode) stateNode.active = i === state
        }
        this.node.active = true;
        let currentStateNode = this["state" + state]
        let toolId = cookingData.toolId

        this.recipeMeta = this.getRecipeMeta(toolId, cookingData.ingredientIds)
        if (state == 1) {
            //state1涓烘坊鍔犲師鏂欎腑
            this.cookingScrollview.numItems = cookingData.ingredientIds.length;
            let btn_cooking = GameKit.ControllerTable.GetNode(currentStateNode, "btn_cooking")
            let cook_itemModel = GameKit.ControllerTable.GetComponent(btn_cooking, "itemModel", ContentModel)

            //鏌ヨ璇ュ伐鍏峰拰鍘熸枡鏌ヨ鑳戒笉鑳界児楗嚭鑿滃搧锛岃兘鐑归オ灏辨樉绀篵tn_cooking鎸夐挳锛屽惁鍒欓殣钘?
            if (btn_cooking) {
                btn_cooking.active = !!this.recipeMeta
            }
            // console.log(this.recipeMeta,"aaa");

            if(this.recipeMeta){
                cook_itemModel.show(Game.Content.FromString("9="+this.recipeMeta.ResultId()+"="+this.recipeMeta.ResultCount()), { iconParams: { dontTouch: true } })
            }

        } else if (state == 2) {
            //state2涓烘鍦ㄧ児楗腑,鏄剧ず鐑归オ鏃堕棿杩涘害
            this.showState2()

        } else if (state == 3) {
            //state3涓虹児楗畬鎴愶紝鏄剧ず鐑归オ缁撴灉锛屾彁绀虹偣鍑婚鍙?
            this.showState3()
        }
    },
    showState3(){
        let cook_itemModel = GameKit.ControllerTable.GetComponent(this.state3, "itemModel", ContentModel)
        if (!cook_itemModel || !this.cookingData || !this.cookingData.resultId) return
        let resultCount = this.cookingData.resultCount || (this.recipeMeta && this.recipeMeta.ResultCount()) || 1
        cook_itemModel.show(Game.Content.FromString("9=" + this.cookingData.resultId + "=" + resultCount), { iconParams: { dontTouch: true } })
    },
    showState2(){
        let btn_reset = GameKit.ControllerTable.GetNode(this.state2, "btn_reset")
        let btn_jump = GameKit.ControllerTable.GetNode(this.state2, "btn_jump")
        let jump_itemModel = GameKit.ControllerTable.GetComponent(btn_jump, "itemModel",ContentModel)
        jump_itemModel.show(Game.Content.FromString(MergeContentUtil.toContentString(this.recipeMeta.CancelCost())), { iconParams: { dontTouch: true } })
        let result_itemModel = GameKit.ControllerTable.GetComponent(this.state2, "itemModel", ContentModel)
        result_itemModel.show(Game.Content.FromString("9="+this.cookingData.resultId+"="+this.recipeMeta.ResultCount()), { iconParams: { dontTouch: true } })
        this.time_progress = GameKit.ControllerTable.GetComponent(this.state2, "time-progress", cc.ProgressBar)
        this.time_label = this.time_progress && this.time_progress.getComponentInChildren(cc.Label)
        this.refreshCookingProgress()
    },
    refreshCookingProgress() {
        if (!this.cookingData || !this.time_progress) return
        let currentTime = GameKit.TimeUtil.getCurrentTime()
        let totalTime = Math.max(0, this.cookingData.finishTime - this.cookingData.startTime)
        let leftTime = Math.max(0, this.cookingData.finishTime - currentTime)
        let progress = totalTime > 0 ? (totalTime - leftTime) / totalTime : 1
        this.time_progress.progress = Math.min(1, Math.max(0, progress))
        if (this.time_label) {
            this.time_label.string = GameKit.TimeUtil.FormatRemainTimeSimple(leftTime, false)
        }
        if (leftTime <= 0) {
            this.refreshNoCookingDataState(true)
        }
    },
    normalizeIngredientIds(ids) {
        let list = []
        if (!Array.isArray(ids)) return list
        for (let i = 0; i < ids.length; i++) {
            let id = parseInt(ids[i])
            if (!isNaN(id)) list.push(id)
        }
        list.sort((a, b) => a - b)
        return list
    },
    buildRecipeKey(ids) {
        return this.normalizeIngredientIds(ids).join("+")
    },
    getRecipeMeta(toolId, ingredientIds) {
        if (!toolId || !Meta.MergeCookingRecipeMeta) return null
        let currentKey = this.buildRecipeKey(ingredientIds)
        if (!currentKey) return null
        let recipes = Meta.MergeCookingRecipeMeta.GetRecipesByToolId(toolId) || []
        for (let i = 0; i < recipes.length; i++) {
            let recipe = recipes[i]
            let ingredientKey = this.buildRecipeKey(recipe.IngredientIds ? recipe.IngredientIds() : [])
            if (ingredientKey == currentKey) {
                return recipe
            }
            let recipeKey = recipe.RecipeKey ? recipe.RecipeKey() : ""
            if (recipeKey && (recipeKey == currentKey || recipeKey == toolId + "+" + currentKey || recipeKey == toolId + "_" + currentKey)) {
                return recipe
            }
        }
        return null
    },
    getCurrentRecipeMeta() {
        if (this.recipeMeta) return this.recipeMeta
        if (this.cookingData && this.cookingData.recipeId) {
            return Meta.MetaManager.GetMeta(Meta.MetaType.MergeCookingRecipe, this.cookingData.recipeId)
        }
        return null
    },
    getCookingConfirmParams(confirmFunc, costStr) {
        let recipeMeta = this.getCurrentRecipeMeta()
        let cookingData = this.cookingData || {}
        return {
            recipeMeta: recipeMeta,
            toolCellKey: this.toolCellKey,
            toolId: cookingData.toolId || (recipeMeta && recipeMeta.ToolId()),
            resultId: cookingData.resultId || (recipeMeta && recipeMeta.ResultId()),
            resultCount: cookingData.resultCount || (recipeMeta && recipeMeta.ResultCount()),
            costStr: costStr,
            confirmFunc: confirmFunc
        }
    },
    /** 鐑归オ鍒楄〃娓叉煋 */
    refreshNoCookingDataState(forceRefresh) {
        this.node.active = false
        let mergeLevelNode = GamePlay.instance.mergeRoot.mergeLevelNode
        let mergeNodeUI = GamePlay.instance.mergeRoot.mergeNodeUI

        let toolNode = this.toolCellKey && mergeLevelNode.node.getChildByName(this.toolCellKey)
        let mergeItem = toolNode && toolNode.getComponent("MergeItem")
        let meta = mergeItem ? Meta.MetaManager.GetMeta(Meta.MetaType.MergeElements, mergeItem.GetMergeId()) : null
        if (!meta && this.cookingData && this.cookingData.toolId) {
            meta = Meta.MetaManager.GetMeta(Meta.MetaType.MergeElements, this.cookingData.toolId)
        }
        if (mergeNodeUI && meta && mergeItem) {
            mergeItem.showCooking(meta)
            if (forceRefresh) {
                mergeNodeUI.ShowMergeDes(null)
            }
            mergeNodeUI.ShowMergeDes(meta, mergeItem)
            return
        }
    },
    playTakeBackItems(result, globalPos) {
        let returned = result && result.cookingReturned
        if (!Array.isArray(returned) || returned.length <= 0) return
        let mergeLevelNode = GamePlay.instance.mergeRoot.mergeLevelNode
        for (let i = 0; i < returned.length; i++) {
            let item = returned[i]
            if (item && item.pieceData && item.cellKey) {
                mergeLevelNode.ExtractTempData(item.pieceData, item.cellKey, globalPos)
            }
        }
    },
    onCookingListRender(node, index) {
        let resultContent = node.getComponent("ContentModel")
        let id = this.cookingData.ingredientIds[index]
        let content = Game.Content.FromString("9=" + id + "=1")
        resultContent.show(content, { iconParams: { dontTouch: true } })
        node.off(cc.Node.EventType.TOUCH_END)
        node.on(cc.Node.EventType.TOUCH_END, () => {
            let globalPos = node.convertToWorldSpaceAR(cc.v2(0, 0))
            let mergeLevelNode = GamePlay.instance.mergeRoot.mergeLevelNode
            let emptypos=mergeLevelNode.getEmptyTilePos(globalPos);
            if (!emptypos) {
                GamePlay.instance.mergeRoot.mergeNodeUI.PlayAdditionDscAnim("没有空格子了，不能取回！");
                return
            }
            let targetCellKeys=[emptypos.x+"_"+emptypos.y];
            mergeLevelNode.updateMergeMapEvent({ actionType: "func", funcAction: "cookingTakeBack",forceServer:true, toolCellKey: this.toolCellKey,"targetCellKeys":targetCellKeys,ingredientIndex:index}).then((result) => {
                // console.log('updateMergeMapEvent_cookingTakeBack', result);
                if(result.success){
                    this.playTakeBackItems(result, globalPos)
                    this.refreshNoCookingDataState()
                }
            }).catch((err) => {
                console.error(err, "updateMergeMapEvent_cookingTakeBack");
            })

        });
    },
    /** 寮€濮嬬児楗?*/
    onClickStartCooking() {
        // console.log("start cooking", this.recipeMeta);

        if (!this.recipeMeta) return
        let mergeLevelNode = GamePlay.instance.mergeRoot.mergeLevelNode
        mergeLevelNode.updateMergeMapEvent({ actionType: "func",forceServer:true, funcAction: "cookingStart", toolCellKey: this.toolCellKey, recipeId: this.recipeMeta.Id() }).then((result) => {
            // console.log('updateMergeMapEvent_cookingStart', result);
            if (result.success) {
                this.refreshNoCookingDataState()
            }
        }).catch((err) => {
            console.log(err, "updateMergeMapEvent_cookingStart");
        })
    },
    /** 閲嶇疆鐑归オ */
    onClickResetCooking() {
        let recipeMeta = this.getCurrentRecipeMeta()
        let costStr = recipeMeta && recipeMeta.CancelCost && recipeMeta.CancelCost()
        UIRoot.instance.openChildWindow("MergeCookingConfirmWindow", this.getCookingConfirmParams(() => {
            this.refreshNoCookingDataState()
        }, costStr));
    },
    /**璺宠繃鐑归オ鏃堕棿绛夊緟 */
    onClickJump() {
        let recipeMeta = this.getCurrentRecipeMeta()
        let quickCost = MergeContentUtil.toContentString(recipeMeta.QuickCost())
        if(!Game.ContentCheck.CheckContent(Game.Content.FromString(quickCost))){
            return;
        }
        let mergeLevelNode = GamePlay.instance.mergeRoot.mergeLevelNode
        mergeLevelNode.updateMergeMapEvent({ actionType: "func", funcAction: "cookingQuickFinish",forceServer:true, toolCellKey: this.toolCellKey }).then((result) => {
            // console.log('updateMergeMapEvent_cookingQuickFinish', result);
            if (result.success) {
                this.refreshNoCookingDataState(true)
            }
        }).catch((err) => {
            console.error(err, "updateMergeMapEvent_cookingQuickFinish");
        })
    },

    update(dt) {
        if (this.currentState == 2 && this.cookingData && this.cookingData.status == "cooking") {
            this.refreshCookingProgress()
        }
    },
});
