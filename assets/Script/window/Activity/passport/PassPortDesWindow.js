
var PassPortDesWindow = cce.Window({

    statics: {
        windowPath: "Activity/passport/PassPortDesWindow",
    },

    properties: {
        svt_reward: require('ScrollViewTool'),
        arrow: cc.Node,
        icon_raid: cc.SpriteFrame,
    },

    // data = null,

    show(showParams) {
        this.node.active=false
        this.get_data().then(v => {
            if (!this.node) return
            this.node.active = true
            this.update_page(v)
        }, e =>{})

        this.scheduleOnce(() => {
            this.callClose();
        }, 5)
    },
    update_page(data){
        const metas=Meta.MetaManager.GetMetas(Meta.MetaType.PassPortTask)
        let id_list = []
        let ids = Object.keys(data)
        for (let i = 0; i < ids.length; i++) {
            let metaId = parseInt(ids[i])
            id_list.push(metaId)
        }

        this.svt_reward.setItem(id_list, (index, id, node) => {
            let da = data[id]
            let meta=Meta.PassPortTaskMeta.GetById(id)
            let icon=GameKit.ControllerTable.GetComponent(node, "icon",cc.Sprite)
            let title=GameKit.ControllerTable.GetComponent(node, "title",cc.Label)
            let icon1=GameKit.ControllerTable.GetComponent(node, "icon1",cc.Sprite)
            let expTitle=GameKit.ControllerTable.GetComponent(node, "exp",cc.Label)
            let height = icon.node.height
            if(this[meta.Icon()]){
                icon.spriteFrame=this[meta.Icon()]
            }else{
                icon.spriteFrame=CommonAssets.instance[meta.Icon()]
            }
            require("fixedSizeRatio").fitByHeight(icon, height)
            title.string=meta.Des()+" "+da["compCount"]+"/"+meta.MaxCount()
            expTitle.string=meta.Exp().toString()
        })
    },
    /** 获取daily-page依赖的数据 */
    get_data() {
        return new Promise((res, rej) => {
            // old_data
            if (this.data) { res(this.data); return }
            let sr = SR.SRActivityPassport.getTaskList()
            sr.SetCallBack(v => { res(v.list) })
            sr.SetErrorCallBack(() => { rej() })
            sr.Send()
        })
    },

    callClose() {
        if (this.closing) return
        this.closing = true
        require("EnterCloseAnim").playClose(this.node)
        this.scheduleOnce(() => {
            this.node.destroy()
        }, 0.5)
    }
});

PassPortDesWindow.Show = function(content, params, x, y) {
    UIRoot.instance.ShowCantClick()
    let resName = 'window/' +PassPortDesWindow.windowPath
    cce.loadRes(resName, cc.Prefab, function (err, winPre) {
                
        if (err) {
            Logs.Error("openModelWindow windowPath:" + resName + (err.message || err));
            DialogWindow.Show(GameKit.i18n.t("loadResError"), function() {
                PassPortDesWindow.Show(content, parent, x, y)
            }.bind(this), nullFunction)
            UIRoot.instance.CloseCantClick()
            return;
        }
        if (winPre == null) {
            UIRoot.instance.CloseCantClick()
            return
        }

        let wnd = cc.instantiate(winPre)
        wnd.parent = params.parent
        wnd.x = params.pos.x
        wnd.y = params.pos.y + params.height / 2 + params.height / 10
        let panel = wnd.getComponent(PassPortDesWindow)
        panel.pheight = params.height
        panel.show(content)
        UIRoot.instance.CloseCantClick()
    }.bind(this))
}