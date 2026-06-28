const List = require('../../GameKit/ui/list/List');
let ContentModel = require('ContentModel')
let MergeContentUtil = require('./MergeContentUtil')

cc.Class({
    extends: cc.Component,

    properties: {
        btn_broken: cc.Node,
        btn_ad: cc.Node,
        btn_free: cc.Node,
        btn_diamond: cc.Node

    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    start() {

    },
    /**
     *      */
    ShowDes(meta, tx, ty) {
        this.tx = tx
        this.ty = ty
        this.meta = meta
        if (Game.SUserMerge.BubbleFreeCount() > 0) {
            this.showFree()
        } else {
            this.showBuy()
        }
    },
    showFree() {
        this.btn_broken.active = true;
        this.btn_free.active = true;
        this.btn_ad.active = false;
        this.btn_diamond.active = false;
    },
    showBuy() {
        this.btn_broken.active = true;
        this.btn_free.active = false;
        this.btn_ad.active = AppKit.ADWrap.AdEnabled() && Game.SUserMerge.BubbleAdCount() > 0;
        this.btn_diamond.active = true;
        let bubbleCost = MergeContentUtil.toContentString(this.meta.BubbleCost())
        let diamond_itemModel = GameKit.ControllerTable.GetComponent(this.btn_diamond, "itemModel", ContentModel)
        diamond_itemModel.show(Game.Content.FromString(bubbleCost), { iconParams: { dontTouch: true } })
    },
    /** 扎破气泡*/
    onClickBroken() {
        let iconSpriteFrame = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.MergeIcon, this.meta.Icon())
        UIRoot.instance.openChildWindow("MergeDialogWindow", {
            titleStr: GameKit.i18n.t("GuestConfirmTitle"), showRichText: true, iconSpriteFrame: iconSpriteFrame, showIconBubble: true, richTextStr: GameKit.i18n.t("Merge_Broken_Des"), confirmStr: GameKit.i18n.t("Merge_Break"), confirmFunc: function () {
                GamePlay.instance.mergeRoot.mergeLevelNode.BrokenBubble(this.tx, this.ty)

            }.bind(this), cancelStr: GameKit.i18n.t("Merge_Cancel"), cancelFunc: () => {

            }
        })
    },
    /** 点击免费获取 */
    onClickFree() {
        GamePlay.instance.mergeRoot.mergeLevelNode.ClaimBubble(this.tx, this.ty, "free")
    },
    /**璺宠繃鐑归オ鏃堕棿绛夊緟 */
    onClickAD() {
        GamePlay.instance.mergeRoot.mergeLevelNode.ClaimBubble(this.tx, this.ty, "ad")
    },
    /**点击判断是不是能购买，能的话就 */
    onClickDiamond() {
        let bubbleCost = MergeContentUtil.toContentString(this.meta.BubbleCost())
        let costContent = Game.Content.FromString(bubbleCost)
        if (Game.ContentCheck.CheckContent(costContent)) {
            let iconSpriteFrame = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.MergeIcon, this.meta.Icon())
            UIRoot.instance.openChildWindow("MergeDialogWindow", {
                titleStr: GameKit.i18n.t("GuestConfirmTitle"),contentConfirmStr:bubbleCost, showRichText: true, iconSpriteFrame: iconSpriteFrame, showIconBubble: true, richTextStr: GameKit.i18n.t("Merge_Broken_Des"), confirmStr: GameKit.i18n.t("Merge_Break"), confirmFunc: function () {
                    GamePlay.instance.mergeRoot.mergeLevelNode.ClaimBubble(this.tx, this.ty, "cash")

                }.bind(this)
            })
        }

    }
});
