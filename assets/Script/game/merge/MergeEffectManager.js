// Learn cc.Class:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/class.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html
let HeChengShi_tx=require("HeChengShi_tx")
let JueSeWanCheng_tx=require("JueSeWanCheng_tx")
let ShouJiJinBi_tx=require("ShouJiJinBi_tx")
let TiShi_tx=require("TiShi_tx")
let ShaGePoSui_tx=require("ShaGePoSui_tx")
let QiZiLuoDi_tx=require("QiZiLuoDi_tx")
let QiZiHeCheng_tx=require("QiZiHeCheng_tx")
cc.Class({
    extends: cc.Component,

    properties: {
        heChengShi_tx:HeChengShi_tx,
        JueSeWanCheng_tx:JueSeWanCheng_tx,
        ShouJiJinBi_tx:ShouJiJinBi_tx,
        TiShi_tx:TiShi_tx,
        ShaGePoSui_tx:ShaGePoSui_tx,
        QiZiLuoDi_tx:QiZiLuoDi_tx,
        QiZiHeCheng_tx:QiZiHeCheng_tx
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
    },

    start () {

    },

    PlayHeChengShiEnter(worldPos) {
        if (!this.heChengShi_tx || !worldPos) return
        let effectNode = this.heChengShi_tx.node
        if (effectNode && effectNode.parent) {
            effectNode.position = effectNode.parent.convertToNodeSpaceAR(worldPos)
        }
        this.heChengShi_tx.PlayEnter()
    },

    PlayHeChengShiLeave() {
        if (!this.heChengShi_tx) return
        this.heChengShi_tx.PlayLeave()
    },

    PlayJueSeWanChengEnter(worldPos) {
        if (!this.JueSeWanCheng_tx || !worldPos) return
        let effectNode = this.JueSeWanCheng_tx.node
        if (effectNode && effectNode.parent) {
            effectNode.position = effectNode.parent.convertToNodeSpaceAR(worldPos)
        }
        this.JueSeWanCheng_tx.PlayEnter()
    },

    PlayShouJiJinBiEnter(worldPos, options) {
        if (!this.ShouJiJinBi_tx || !worldPos) return
        if (options && options.parent) {
            this.ShouJiJinBi_tx.PlayEnter(options)
            return
        }
        let effectNode = this.ShouJiJinBi_tx.node
        if (effectNode && effectNode.parent) {
            effectNode.position = effectNode.parent.convertToNodeSpaceAR(worldPos)
        }
        this.ShouJiJinBi_tx.PlayEnter()
    },

    PlayTiShiEnter(worldPos, options) {
        if (!this.TiShi_tx || !worldPos) return
        options = options || {}
        if (options.parent) {
            this.TiShi_tx.PlayEnter(options)
            return
        }
        let effectNode = this.TiShi_tx.node
        if (effectNode && effectNode.parent) {
            options.parent = effectNode.parent
            options.position = effectNode.parent.convertToNodeSpaceAR(worldPos)
        }
        this.TiShi_tx.PlayEnter(options)
    },

    PlayShaGePoSuiEnter(worldPos, options) {
        if (!this.ShaGePoSui_tx || !worldPos) return
        options = options || {}
        if (options.parent) {
            this.ShaGePoSui_tx.PlayEnter(options)
            return
        }
        let effectNode = this.ShaGePoSui_tx.node
        if (effectNode && effectNode.parent) {
            options.parent = effectNode.parent
            options.position = effectNode.parent.convertToNodeSpaceAR(worldPos)
        }
        this.ShaGePoSui_tx.PlayEnter(options)
    },

    PlayQiZiLuoDiEnter(worldPos, options) {
        if (!this.QiZiLuoDi_tx || !worldPos) return
        options = options || {}
        if (options.parent) {
            this.QiZiLuoDi_tx.PlayEnter(options)
            return
        }
        let effectNode = this.QiZiLuoDi_tx.node
        if (effectNode && effectNode.parent) {
            options.parent = effectNode.parent
            options.position = effectNode.parent.convertToNodeSpaceAR(worldPos)
        }
        this.QiZiLuoDi_tx.PlayEnter(options)
    },

    PlayQiZiHeChengEnter(worldPos, options) {
        if (!this.QiZiHeCheng_tx || !worldPos) return
        options = options || {}
        if (options.parent) {
            this.QiZiHeCheng_tx.PlayEnter(options)
            return
        }
        let effectNode = this.QiZiHeCheng_tx.node
        if (effectNode && effectNode.parent) {
            options.parent = effectNode.parent
            options.position = effectNode.parent.convertToNodeSpaceAR(worldPos)
        }
        this.QiZiHeCheng_tx.PlayEnter(options)
    },

    // update (dt) {},
});
