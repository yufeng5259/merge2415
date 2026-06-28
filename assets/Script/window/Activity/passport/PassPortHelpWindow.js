
var PassPortHelpWindow = cce.Window({

    statics: {
        windowPath: "Activity/passport/PassPortHelpWindow",
    },

    properties: {
        labelMsg: cc.Label,
        labelTitle: cc.Label,
        svt_reward: require('ScrollViewTool'),
        icon_raid: cc.SpriteFrame,
    },

    onShow(showParams) {
        // const metas=Meta.MetaManager.GetMetas(Meta.MetaType.PassPortTask)
        // const keys=Object.keys(metas)
        // let id_list = []
        // for (let i = 1; i <= keys.length; i++) {
        //     id_list.push(i)
        // }

        // this.svt_reward.setItem(id_list, (index, id, node) => {
        //     let key=keys[index]
        //     let meta=metas[key]
        //     let icon=GameKit.ControllerTable.GetComponent(node, "icon",cc.Sprite)
        //     let title=GameKit.ControllerTable.GetComponent(node, "title",cc.Label)
        //     let icon1=GameKit.ControllerTable.GetComponent(node, "icon1",cc.Sprite)
        //     let expTitle=GameKit.ControllerTable.GetComponent(node, "exp",cc.Label)
        //     title.string=meta.Des()
        //     expTitle.string=meta.Exp().toString()
        
        // })

        this.node.active=false
        this.get_data().then(v => {
            if (!this.node) return
            this.node.active = true
            this.update_page(v)
        }, e =>{})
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

            // console.log(title);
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

    call_close() {
        this.closeAnim()
    },
});