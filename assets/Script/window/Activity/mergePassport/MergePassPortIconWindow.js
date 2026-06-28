// Learn cc.Class:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/class.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/2.4/manual/en/scripting/life-cycle-callbacks.html

var MergePassPortIconWindow = cce.Window({

    statics: {
        windowPath: "Activity/mergePassport/MergePassPortIconWindow",
    },

    properties: {
        svt_reward: require('List'),
        rewardsLayout: cc.Node,
        des_label: cc.Label,
    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    onShow(showParams) {
        this.showParams = showParams
        this.rewards = showParams.rewards || [];
        this.selectedId = showParams.mergeId || -1;
        this.rewardsSelectIndex = this.rewards.findIndex(x => x.Id() == this.selectedId)
        if (this.rewardsSelectIndex == -1) this.rewardsSelectIndex = 0;


        // this.update_page()
        const metas = Meta.MetaManager.GetMetas(Meta.MetaType.MergeElements)
        this.id_list = []
        let setokCount = 0;
        let setNoCount = 0;
        let ids = Object.keys(metas)
        for (let i = 0; i < ids.length; i++) {
            let metaId = parseInt(ids[i])
            this.id_list.push(metaId)
            let meta = Meta.MetaManager.GetMeta(Meta.MetaType.MergeElements, metaId)
            if (meta.Name() == "Grenades") {
                setNoCount++;
            } else {
                let generateMeta = Meta.MergeGeneraterMeta.GetGenerateByMergeId(metaId);
                if (generateMeta) {
                    if (generateMeta.Output().length > 0) {
                        setokCount++;
                    } else {
                        setNoCount++;
                    }
                } else {
                    setokCount++;
                }
            }
        }


        this.des_label.string = "共" + this.id_list.length + "种棋子" + "配置好" + setokCount + "种，未配置好" + setNoCount + "种";


        this.svt_reward.numItems = this.id_list.length

        this.updateRewards();

        this.listIndex = this.id_list.findIndex(x => x == this.selectedId) || 0;
        this.svt_reward.scrollTo(this.listIndex);
    },
    logEvent() {
        let contents = []
        this.rewardsLayout.children.forEach((child, index) => {
            if (child.active) {
                let icon = child.getComponent("ContentModel").icon
                if (icon.node.opacity == 255) {
                    let iconname = icon.spriteFrame.name;
                    let cid = Meta.MergeElementsMeta.GetIdByIconName(iconname);
                    if (cid != -1) {
                        contents.push("9=" + cid + "=1")
                    }
                }
            }
        });
        if (contents.length > 0) {
            console.log('contentsString:',contents.join(";"));
        }

        this.rewards = Game.Content.FromStrings(contents.join(";"));


        const metas = Meta.MetaManager.GetMetas(Meta.MetaType.MergeElements)
        let setokCount = 0;
        let setNoCount = 0;
        let ids = Object.keys(metas)
        for (let i = 0; i < ids.length; i++) {
            let metaId = parseInt(ids[i])
            let meta = Meta.MetaManager.GetMeta(Meta.MetaType.MergeElements, metaId)
            if (meta.Name() == "Grenades") {
                setNoCount++;
            } else {
                let generateMeta = Meta.MergeGeneraterMeta.GetGenerateByMergeId(metaId);
                if (generateMeta) {
                    if (generateMeta.Output().length > 0) {
                        setokCount++;
                    } else {
                        setNoCount++;
                    }
                } else {
                    setokCount++;
                }
            }
        }


        this.des_label.string = "共" + this.id_list.length + "种棋子" + "配置好" + setokCount + "种，未配置好" + setNoCount + "种";
    },
    completeEvent() {
        this.logEvent();
        this.closeAnim()
    },
    /**
     * 棋子列表渲染
     * @param {*} node 
     * @param {*} index 
     */
    itemRender(node, index) {
        let meta = Meta.MetaManager.GetMeta(Meta.MetaType.MergeElements, this.id_list[index])
        let mergeId = meta.Id()
        let icon = GameKit.ControllerTable.GetComponent(node, "icon", cc.Sprite)
        let infoBtn = GameKit.ControllerTable.GetNode(node, "info")
        let title = GameKit.ControllerTable.GetComponent(node, "text-count", cc.Label)
        let okbtn = GameKit.ControllerTable.GetNode(node, "ok_tb")//已经配置好的显示该icon
        title.string = mergeId
        let spf = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.MergeIcon, meta.Icon())
        icon.spriteFrame = spf

        let shiningAnim = GameKit.ControllerTable.GetComponent(node, "particle_texture1", cc.ParticleSystem)

        let generateMeta = Meta.MergeGeneraterMeta.GetGenerateByMergeId(mergeId);
        if (generateMeta) {
            this.ShowShiningAnim(shiningAnim);
        } else {
            this.HideShiningAnim(shiningAnim);
        }

        let itemName = meta.Name()
        if (itemName == "Grenades") {
            okbtn.active = false;
        } else {
            if (generateMeta) {
                if (generateMeta.Output().length > 0) {
                    okbtn.active = true;
                } else {
                    okbtn.active = false;
                }
            } else {
                okbtn.active = true;
            }
        }
        // console.log(generateMeta,'generateMeta');


        // console.log(this.selectedId,'this.selectedId',mergeId,'mergeId');

        if (this.selectedId == mergeId) {
            icon.node.opacity = 255;
        } else {
            icon.node.opacity = 128;
        }


        icon.node.targetOff(this)
        icon.node.on(cc.Node.EventType.TOUCH_END, () => {
            this.selectedId = mergeId
            let meta = Meta.MetaManager.GetMeta(Meta.MetaType.MergeElements, mergeId)
            this.changeSelectRewards(meta)
            this.svt_reward.updateAll()
        }, this)

        infoBtn.targetOff(this)
        infoBtn.on(cc.Node.EventType.TOUCH_END, () => {
            UIRoot.instance.openChildWindow("MergeTypeWindow", { mergeId: mergeId })
        }, this)
    },
    /**播放粒子动画 */
    ShowShiningAnim(shiningAnim) {
        if (shiningAnim) {
            // 设置粒子系统为循环播放模式（duration为-1表示持续发射）
            shiningAnim.duration = -1;
            // 确保粒子系统激活
            shiningAnim.node.active = true;
            // 重置并启动粒子系统
            shiningAnim.resetSystem();
        }
    },
    /**隐藏粒子动画 */
    HideShiningAnim(shiningAnim) {
        if (!shiningAnim) return;
        shiningAnim.stopSystem()
        shiningAnim.node.active = false;
    },
    /**
     * 选中奖励
     * @param {*} meta 
     * @returns 
     */
    changeSelectRewards(meta) {
        if (this.rewardsSelectIndex == -1) return;
        // console.log(this.rewardsSelectIndex,'this.rewardsSelectIndex');
        let contentModel = this.rewardsLayout.children[this.rewardsSelectIndex].getComponent("ContentModel");
        contentModel.icon.spriteFrame = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.MergeIcon, meta.Icon())
        this.logEvent();
    },
    /**
     * 更新奖励列表(3个奖励)
     */
    updateRewards() {
        this.rewardsLayout.children.forEach((child, index) => {
            let selectFrame = GameKit.ControllerTable.GetNode(child, "picframe");
            let icon1 = child.getComponent("ContentModel").icon
            icon1.node.opacity = 128;
            if(selectFrame){
                selectFrame.active = false;
            }
            this.registerRewardsItem(child, index);
        });
    },
    registerRewardsItem(child, index) {
        let icon1 = child.getComponent("ContentModel").icon
        let infoBtn = child.getComponent("ContentModel").infoBtn
        let selectFrame = GameKit.ControllerTable.GetNode(child, "picframe");

        infoBtn.off(cc.Node.EventType.TOUCH_END);
        infoBtn.on(cc.Node.EventType.TOUCH_END, () => {
            //切换图片的透明度
            icon1.node.opacity = icon1.node.opacity == 255 ? 128 : 255;
        }, this)

        icon1.node.off(cc.Node.EventType.TOUCH_END);
        icon1.node.on(cc.Node.EventType.TOUCH_END, () => {
            if (this.lastSelectFrame) {
                this.lastSelectFrame.active = false;
            }
            this.lastSelectFrame = selectFrame;
            this.lastSelectFrame.active = true;
            this.rewardsSelectIndex = index;
            let iconname = icon1.spriteFrame.name;
            let cid = Meta.MergeElementsMeta.GetIdByIconName(iconname);
            this.selectedId = cid;
            this.svt_reward.updateAll()
            this.listIndex = this.id_list.findIndex(x => x == this.selectedId) || 0;
            this.svt_reward.scrollTo(this.listIndex);
        }, this)
    },
    call_close() {
        this.closeAnim()
    },
});
