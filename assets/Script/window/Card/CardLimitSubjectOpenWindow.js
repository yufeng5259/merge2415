const C = {
    BASE_PATH: "Card",      // set-icon的基础path
    SET_ICON_FILENAME: "set-icon",
}
cce.Window({

    statics: {
        windowPath: "Card/CardLimitSubjectOpenWindow",
    },

    properties: {
        nodes: [cc.Node],
        labelTimer:cc.Label,
        content:cc.Node,
        spBg:cc.Sprite,
    },

    onShow (showParams) {
        this.meta=showParams.meta
        this.leftTime=0

        this.nodes.forEach(x => {
            CCTools.SetNodeByParam(x, this.meta.Param().ui[x.name])
        })

        let img = this.meta.Image()
        if(!img||img==='')return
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


        this.all_set_meta = Meta.MetaManager.GetMetas(Meta.MetaType.CardSets)

        let arr=this.meta.Param().sets
        let cont=this.content
        for (let index = 0; index < 3; index++) {
            let node=cont.getChildByName('item'+index)
            node.active=true

            let id=arr[index]
                // 获取子节点
            let sp_icon = GameKit.ControllerTable.GetNode(node, "icon").getComponent(cc.Sprite)
            let label_set_name = GameKit.ControllerTable.GetNode(node, "label-set-name").getComponent(cc.Label)
            let pb = GameKit.ControllerTable.GetNode(node, "progress").getComponent(cc.ProgressBar)
            let label_pb = GameKit.ControllerTable.GetNode(node, "label-progress").getComponent(cc.Label)
            let completed = GameKit.ControllerTable.GetNode(node, "label-completed")
            let sp_lock = GameKit.ControllerTable.GetNode(node, "lock").getComponent(cc.Sprite)
            let label_lock = GameKit.ControllerTable.GetNode(node, "label-lock").getComponent(cc.Label)
            // 获取单个数据
            let meta = this.all_set_meta[id]
            // 根据数据修改子节点样式
            label_set_name.string = id.toString() + "." + meta.Name()
            cce.loadRes(`${C.BASE_PATH}/${meta.Res()}/${C.SET_ICON_FILENAME}`, cc.SpriteFrame, (err, res) => {
                if (!err && sp_icon) {
                    sp_icon.spriteFrame = res
                }
            })
            let count = 0
            for (let i = 1; i <= 9; i++) {
                count += Game.SUserCard.HaveCard(id * 100 + i) ? 1 : 0
            }
            pb.progress = count / 9
            label_pb.string = `${count} / 9`
            // 判定是否为lock
            label_lock.string = String.format(GameKit.i18n.t("CardAllSetWindowLock"), meta.MinVillage())
            let flag_lock = Game.SUserVillage.MapId() < meta.MinVillage() && count <= 0 // true表示被lock
            sp_lock.node.active = false
            node.getComponent(cc.Button).interactable = false
            // require("SpriteGray").SetGray(sp_icon, flag_lock)
            // sp_icon.node.color = flag_lock ? cc.color(50, 50, 50) : cc.Color.WHITE
            label_set_name.node.active = !flag_lock
        }
    },

    onClose() {
        
    },

    update (dt) {
        if (this.leftTime != null) {

            let currentTime = GameKit.TimeUtil.getCurrentTime()
            this.leftTime = this.meta.EndTime() - currentTime
            this.labelTimer.string = GameKit.i18n.t("ActivityTimeleft") + " " + GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, true)
            if (this.leftTime <= 0) {
                this.leftTime = null
            }
        }
    },

    callClose() {
        this.closeAnim(() => {
            
        })
    },

    callGo() {
        if (this.childWindowChain) {
            this.clearOnCloseFunc()
            this.childWindowChain.end()
        }
        
        this.closeAnim()
        UIRoot.instance.openChildWindow("CardAllSetWindow", {showCallback: (wnd) => {
            if(UIRoot.instance.GetWindow('ShopWindow')){
                UIRoot.instance.closeChildWindow("ShopWindow")
            }
        }})
    },

});
