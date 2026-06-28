const shopId = 1401

//活动类型
const type = 1;
//活动子类型
const subType = 13;
let ContentModel = require('ContentModel');

// 2086    活动已结束
// 2082    奖励已领取过
// 2083    进度不足（还没完成）
// 2088    轮转任务类型不是今天的
// 2087    taskId 不存在

// 这是通行证用到的错误码

var MergePassPortMainWindow = cce.Window({

    statics: {
        windowPath: "Activity/mergePassport/MergePassPortMainWindow",
        // pocker:{
        //     'PassPortMainWindow':'Activity/passport/pocker/PassPortMainWindow',
        //     'PassPortDesWindow':'Activity/passport/pocker/PassPortDesWindow',
        //     'PassPortHelpWindow':'Activity/passport/pocker/PassPortHelpWindow',
        // }
    },

    properties: {
        // daily_page: require('QuestDailyPage'),

        labelLevel1: cc.Label,//当前等级
        exp_progress: cc.ProgressBar,//经验进度条
        buyLevelButton: cc.Button,//购买等级按钮
        hoverBg: cc.Node,//悬停背景
        hoverLine: cc.Node,//悬停线
        labelActive: cc.Label,//激活按钮文本
        maxRewardItem: cc.Node,//最大奖励物品 （10级奖励）
        buyPassportButton: cc.Button,//购买护照按钮
        reward_item: cc.Node,//奖励物品
        svt_reward: require('List'),//奖励列表（等级奖励）
        labelTimer: cc.Label,//时间标签
        animFlagFly: cc.Node,//动画旗帜（旗帜动画）
        taskContainer: cc.Node,//任务内容容器
        svt_task: require('List'),//任务列表

        activityTitlebg: cc.Sprite,//标题背景
        bottomBg: cc.Sprite,//底部背景
        currentlvBg: cc.Sprite,//当前等级背景
        nextlvBg: cc.Sprite,//下一等级背景
        next10lvBg: cc.Sprite,//下一10级背景
        next10ItemBg: cc.Sprite,//下一10级ITEM背景
        activityBg: cc.Sprite,//背景
        buyTitleBg: cc.Sprite,//购买标题背景
        buy_item: cc.Sprite,//购买物品背景
        freeTitleBg: cc.Sprite,//免费标题背景
        free_item: cc.Sprite,//免费物品背景
        // atlas: cc.SpriteAtlas,//图集
    },

    onShow(showParams) {

        this.activityMeta = showParams.meta
        this.activityId = this.activityMeta.Id()
        this.subjectName = this.activityMeta.ShortName()


        let atlasPath = 'res/Activity/newpassort/'+this.subjectName+'/atlas';
        cce.loadRes(atlasPath, cc.SpriteAtlas, (err, atlas) => {
            if (err) {
                Logs.Warning(err);
                return;
            }
            this.atlas = atlas;
            // console.log(atlas,'atlas');
            this.initBg(() => {


            })
        });

        setTimeout(() => {

            this.setRewardListAndTaskList()

        }, 10);

        this.hoverBg.width = cc.winSize.width
        this.hoverBg.height = cc.winSize.height
        this.hoverBg.x = 0

        this.exp_progress.node.on(cc.Node.EventType.TOUCH_END, (e) => {
            let parent = this.exp_progress.node.parent
            let dpos = this.node.convertToNodeSpaceAR(parent.convertToWorldSpaceAR(cc.Vec2.ZERO))
            require("PassPortDesWindow").Show(this.content, { parent: this.node, pos: dpos, height: parent.height })
            e.stopPropagation()

        }, this)

        this.leftTime = 0
    },
    initBg(onDone) {
        const queue = [
            ['activityTitlebg', this.activityTitlebg],
            ['bottomBg', this.bottomBg],
            ['lvbg', this.currentlvBg],
            ['lvbg', this.nextlvBg],
            ['lvbg', this.next10lvBg],
            ['next10ItemBg', this.next10ItemBg],
            ['activityBg', this.activityBg],
            ['buyTitleBg', this.buyTitleBg],
            ['buy_item', this.buy_item],
            ['freeTitleBg', this.freeTitleBg],
            ['free_item', this.free_item]
        ]
        const loadNext = (index) => {
            if (index >= queue.length) {
                if (onDone) onDone()
                return
            }
            const [imgName, sprite] = queue[index]
            this.loadBg(imgName, sprite, () => loadNext(index + 1))

        }
        loadNext(0)
    },
    loadBg(imgName, sprite, onDone) {
        let frame = this.atlas.getSpriteFrame(imgName)
        if (frame && sprite) {
            sprite.spriteFrame = frame;
        }
        if (onDone) onDone()
    },
    event_buy_level() {
        // if (GamePlay.instance.isBusy()) return
        // UIRoot.instance.openChildWindow("PassPortShopWindow")
    },
    event_buy_passport() {
        // if (GamePlay.instance.isBusy()) return
        // if(!this.activityData.buyPassport){
        //     UIRoot.instance.openChildWindow("PassPortTicketWindow")
        // }else{
        //     //一键收集
        //     this.UpdateData()
        //     this.UpdateActiveButton()

        //     let req = SR.SRActivityPassport.collectAllReward(this.unReceive_freeLevels,this.unReceive_buyLevels)
        //     req.SetCallBack(function(res) {
        //         this.collectOver()
        //     }.bind(this))
        //     req.Send()
        // }
    },
    event_open_Info() {

    },
    event_open_Help() {
        UIRoot.instance.openChildWindow("PassPortHelpWindow")
    },
    onClose() {

    },
    setRewardListAndTaskList() {
        let userActivityData = Game.SUserActivity.GetActivityData(this.activityId)
        let received_free = userActivityData.received_free

        this.rewardMetas = Meta.MetaManager.GetMetas(Meta.MetaType.NewpassPort)
        
        this.rewardIds = Object.keys(this.rewardMetas)


        this.setTotalLevel()
        this.svt_reward.numItems = this.rewardIds.length;

        // let lv=0;
        let rewardIndex = 0;
        for (let index = 0; index < this.unlockLevel; index++) {
            if (index <= this.unlockLevel) {
                rewardIndex = index;
                if (!received_free.contains(index)) {
                    break;
                }
            }
        }
        // console.log(rewardIndex,'rewardIndex');

        this.svt_reward.scrollTo(rewardIndex)
        // console.log(this.rewardIds,'ids',this.rewardMetas,'metas');

        let dailyTask = userActivityData.dailyTask

        this.taskMetasArr = Meta.NewPassPortTaskMeta.GetTaskByType(userActivityData.dailyTask.type)
        this.taskMetasArr = this.taskMetasArr.filter(meta => !dailyTask.received.includes(meta.Id()))
        this.taskMetasArr.push(null)
        this.taskMetasArr.push(Meta.MetaManager.GetMeta(Meta.MetaType.NewpassPortTask, 0))
        // console.log(this.taskMetasArr,'taskMetasArr');
        this.svt_task.numItems = this.taskMetasArr.length;
    },
    /**
     * 设置总等级，此处只能通过经验值来计算，因为经验值是唯一的，而等级是根据经验值计算的
     * 不考虑购买解锁的item等级，只考虑经验值
     */
    setTotalLevel() {
        let userActivityData = Game.SUserActivity.GetActivityData(this.activityId)
        let levelExp = userActivityData.exp   //当前总经验
        let lv = 1
        let meta = null
        for (let i = 0; i < this.rewardIds.length; i++) {
            const id = this.rewardIds[i]
            meta = this.rewardMetas[id]
            if (levelExp >= meta._data.exp) {
                levelExp -= meta._data.exp
                lv++
            }
        }
        let maxLevel=meta._data.level;

        while (levelExp >= meta._data.exp) {
            levelExp -= meta._data.exp
            lv++
        }

        let currentLevel = Math.min(lv,maxLevel);
        let nextLevel=Math.min(currentLevel+1,maxLevel);
        this.labelLevel1.string = nextLevel.toString()
        console.log(nextLevel,'nextLevel',maxLevel);
        

        ///升级到下一等级所需的总经验
        let nextLevelTotalMeta = Meta.NewPassPortMeta.GetMetaByLevel(currentLevel)
        let progress = levelExp / nextLevelTotalMeta.Exp()
        this.exp_progress.node.getChildByName("quest-progress-string").getComponent(cc.Label).string = levelExp + "/" + nextLevelTotalMeta.Exp()
        this.exp_progress.progress = progress

        // console.log(nextLevel,'nextLevel',userActivityData.buyLevel,'nextLevelTotalMeta');

        this.unlockLevel = Math.max(currentLevel, userActivityData.buyLevel)

    },
    update(dt) {
        if (this.leftTime != null) {

            let currentTime = GameKit.TimeUtil.getCurrentTime()

            this.leftTime = this.activityMeta.EndTime() - currentTime

            this.labelTimer.string = GameKit.i18n.t("ActivityTimeleft") + ": " + GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, true)


            if (this.leftTime <= 0) {
                this.leftTime = null
            }
        }
    },
    //////////////////////////////////////
    callClose() {
        this.closeAnim()
    },

    /**
     * 任务列表渲染
     * @param {*} index 
     * @param {*} node 
     */
    onTaskItemRender(node, index) {
        const meta = this.taskMetasArr[index]
        let des = GameKit.ControllerTable.GetNode(node, 'des')
        if (!meta) {
            des.active = true;
            return;
        }
        let taskId = meta.Id()
        let taskType = meta.Type()

        des.active = false;
        let userActivityData = Game.SUserActivity.GetActivityData(this.activityId)
        let dailyTask = userActivityData.dailyTask
        let round = dailyTask.round

        let icon = GameKit.ControllerTable.GetComponent(node, 'icon', cc.Sprite)
        icon.spriteFrame = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.MergeIcon, meta.Icon())
        let timelabel = GameKit.ControllerTable.GetComponent(node, 'timelabel', cc.Label)
        let deslabel = GameKit.ControllerTable.GetComponent(node, 'deslabel', cc.Label)
        let progressbar = GameKit.ControllerTable.GetComponent(node, 'progressbar', cc.ProgressBar)
        let progresslabel = GameKit.ControllerTable.GetComponent(node, 'progresslabel', cc.Label)
        let rewardModel = GameKit.ControllerTable.GetComponent(node, 'rewardModel', ContentModel)
        let completebtn = GameKit.ControllerTable.GetNode(node, 'completebtn')
        let bg = GameKit.ControllerTable.GetNode(node, 'bg')
        bg.scale = 1
        timelabel.string = GameKit.i18n.t("ActivityTimeleft") + ": " + GameKit.TimeUtil.FormatRemainTimeSimple(meta.RemainingTime(), true)



        let expValue = 0
        let progress = 0
        let currentCount = 0
        let maxCount = 0

        if (taskId == 0) {
            //固定任务
            timelabel.node.active = false;
            round = 1
            maxCount = meta.Count() * round
            currentCount = Math.min(dailyTask.fixedStats[taskType], maxCount)
        } else {
            //动态任务
            timelabel.node.active = true;
            maxCount = meta.Count() * round
            currentCount = Math.min(dailyTask.typeCount, maxCount)
        }

        expValue = meta.ExpValue() * round

        deslabel.string = String.format(meta.Name(), maxCount)
        let countWithColorLabel = rewardModel.countWithColor
        countWithColorLabel.string = BigNumber.format(expValue)


        progress = currentCount / maxCount
        progressbar.progress = progress
        progresslabel.string = currentCount.toString() + "/" + maxCount.toString()

        if (progress >= 1) {
            progressbar.node.active = false
            completebtn.active = true
            bg.color = new cc.Color().fromHEX('#7EF783')
            // bg.getComponent("ScaleAnim").play()
        } else {
            progressbar.node.active = true
            completebtn.active = false
            bg.color = new cc.Color().fromHEX('#FFFFFF')
            // bg.getComponent("ScaleAnim").stop()
        }


        // console.log(meta,'meta');
        // console.log(completebtn,'completebtn');

        // completebtn.targetOff(this)
        completebtn.once(cc.Node.EventType.TOUCH_END, () => {
            console.log(meta.Id(), 'taskId');
            let req = SR.SRActivityPassport.NewPassportCollectTask(meta.Id())
            req.SetCallBack(function (res) {
                console.log(res, 'res');
                let seq = cc.sequence(
                    cc.scaleTo(0.5, 0, 0).easing(cc.easeInOut(2)),
                    cc.callFunc(function () {
                        this.setRewardListAndTaskList()
                    }.bind(this))
                )
                bg.runAction(seq)
            }.bind(this))
            req.Send()
        }, this)

    },

    /**
     * 奖励列表渲染
     * @param {*} index 
     * @param {*} node 
     */
    onRewardItemRender(node, index) {
        // return;
        const id = this.rewardIds[index]
        let meta = this.rewardMetas[id]
        let userActivityData = Game.SUserActivity.GetActivityData(this.activityId)

        let level = meta._data.level
        // let userLevel=userActivityData.
        let clctBonus_badge = GameKit.ControllerTable.GetNode(node, 'clctBonus_badge')
        let reward_item = GameKit.ControllerTable.GetNode(node, "reward-item")
        reward_item.active = false
        let labelLevel = GameKit.ControllerTable.GetComponent(node, 'labelLevel', cc.Label)
        let labelIcon = GameKit.ControllerTable.GetNode(node, 'labelIcon')
        labelLevel.string = level.toString()

        ///购买奖励显示
        let buyItem = GameKit.ControllerTable.GetNode(node, 'buy_item')
        let buy_reward_layout = GameKit.ControllerTable.GetNode(buyItem, "reward-layout")
        // let buyRewards = Meta.ShopRewardsMeta.GetRewardsByPackId(meta.BuyRewardID())
        let buyRewards = Game.Content.FromStrings(meta._data.buyContents)
        // console.log(buyRewards, 'buyRewards', meta.BuyContents());

        buy_reward_layout.children.forEach((child, index) => {
            if (index < buyRewards.length) {
                child.active = true
                child.getComponent("ContentModel").show(buyRewards[index],{infoBtnParams:{canTouch:false,showInfoBtn:true}})
                icon=child.getComponent("ContentModel").icon
                // infoBtn=child.getComponent("ContentModel").infoBtn
                // infoBtn.active=true
                // infoBtn.targetOff(this)
                // infoBtn.on(cc.Node.EventType.TOUCH_END, () => {
                //     if(buyRewards[index].Type()==Game.Content.Types.MergeIcon){
                //         UIRoot.instance.openChildWindow("MergeTypeWindow", { mergeId: buyRewards[index].Id()});
                //     }else{
                //         console.log(buyRewards[index],'buyRewards[index]');
                        
                //     }
                // }, this)

            } else {
                child.active = false
            }
        });
        let n = buyRewards.length;
        // 1 个时 1.6，3 个时 1.0，中间线性过渡，并且不小于 1
        let scale = 1.9 - 0.3 * n;
        if (scale < 1) scale = 1;
        buy_reward_layout.scale = scale;

        let buy_lock = GameKit.ControllerTable.GetNode(buyItem, 'buy-lock')
        let buy_quest_btn = GameKit.ControllerTable.GetNode(buyItem, "quest-btn")
        let buy_icon_state = GameKit.ControllerTable.GetNode(buyItem, 'icon_state')
        buy_quest_btn.targetOff(this)
        buy_quest_btn.off(cc.Node.EventType.TOUCH_END)
        buy_quest_btn.on(cc.Node.EventType.TOUCH_END, () => {
            // console.log(level, 'buylevel');
            let req = SR.SRActivityPassport.NewPassportCollectBuy(level)
            req.SetCallBack(function (res) {
                console.log(res, 'res');
                this.svt_reward.updateAll()
            }.bind(this))
            req.Send()
        }, this)

        // console.log(userActivityData.received_passport,'received_passport');
        if (userActivityData.received_passport.contains(level)) {
            //收费奖励已领取
            //已经领取了
            buy_lock.active = false
            buy_quest_btn.active = false
            buy_icon_state.active = true
        } else {
            //待领取
            if (userActivityData.buyPassport) {
                buy_lock.active = false
                buy_quest_btn.active = true
                buy_icon_state.active = false
            } else {
                buy_lock.active = true
                buy_quest_btn.active = false
                buy_icon_state.active = false
            }
        }

        ///免费奖励显示
        let freeItem = GameKit.ControllerTable.GetNode(node, 'free_item')
        let free_reward_layout = GameKit.ControllerTable.GetNode(freeItem, "reward-layout")
        // let freeRewards = Meta.ShopRewardsMeta.GetRewardsByPackId(meta.FreeRewardID())
        let freeRewards = Game.Content.FromStrings(meta._data.contents)
        // console.log(freeRewards, 'freeRewards', meta.FreeContents());

        free_reward_layout.children.forEach((child, index) => {
            if (index < freeRewards.length) {
                child.active = true
                child.getComponent("ContentModel").show(freeRewards[index],{infoBtnParams:{canTouch:false,showInfoBtn:true}})
                icon1=child.getComponent("ContentModel").icon
                // infoBtn=child.getComponent("ContentModel").infoBtn
                // infoBtn.active=true
                // infoBtn.targetOff(this)
                // infoBtn.on(cc.Node.EventType.TOUCH_END, () => {
                //     if(freeRewards[index].Type()==Game.Content.Types.MergeIcon){
                //         UIRoot.instance.openChildWindow("MergeTypeWindow", { mergeId: freeRewards[index].Id()});

                //     }else{
                //         console.log(freeRewards[index],'freeRewards[index]');
                //     }
                    
                // }, this)
            } else {
                child.active = false
            }
        });

        let n1 = freeRewards.length;
        // 1 个时 1.6，3 个时 1.0，中间线性过渡，并且不小于 1
        let scale1 = 1.9 - 0.3 * n1;
        if (scale1 < 1) scale1 = 1;
        free_reward_layout.scale = scale1;



        let free_lock = GameKit.ControllerTable.GetNode(freeItem, 'buy-lock')
        let free_quest_btn = GameKit.ControllerTable.GetNode(freeItem, "quest-btn")
        let free_icon_state = GameKit.ControllerTable.GetNode(freeItem, 'icon_state')
        // console.log(this.unlockLevel,'unlockLevel',level,'level',userActivityData.received_free,'received_free');

        // console.log(level,'level',this.unlockLevel,'unlockLevel');

        if (userActivityData.received_free.contains(level)) {
            //免费奖励已领取
            //已经领取了
            free_lock.active = false
            free_quest_btn.active = false
            free_icon_state.active = true
        } else {
            //待领取
            if (level <= this.unlockLevel) {
                //已解锁
                free_lock.active = false
                free_quest_btn.active = true
                free_icon_state.active = false
            } else {
                //未解锁
                free_lock.active = true
                free_quest_btn.active = false
                free_icon_state.active = false
            }
        }

        free_quest_btn.targetOff(this)
        free_quest_btn.off(cc.Node.EventType.TOUCH_END)
        free_quest_btn.on(cc.Node.EventType.TOUCH_END, () => {
            console.log(level, 'freelevel');
            let req = SR.SRActivityPassport.NewPassportCollectFree(level)
            req.SetCallBack(function (res) {
                // console.log(res, 'res');
                this.svt_reward.updateAll()
            }.bind(this))
            req.SetErrorCallBack(function (res) {
                console.log(res, 'error');
            }.bind(this))
            req.Send()
        }, this)
    },
    changeAndLogReward(layout,contentModel,mergeId){
        let meta = Meta.MetaManager.GetMeta(Meta.MetaType.MergeElements, mergeId)
        let spf = CommonAssets.instance.getByAtlas(CommonAssets.Atlases.MergeIcon, meta.Icon())
        layout.children.forEach((child, index) => {
            if(child.active){
                let contentModel1 = child.getComponent("ContentModel")
                if(contentModel.uuid==contentModel1.uuid){
                    contentModel1.icon.spriteFrame = spf
                    // console.log(meta,'meta',meta.Icon(),'spf');
                }
            }
        });
    }

});

//设置皮肤
MergePassPortMainWindow.SetSkin = function (meta) {
    let skin = meta.ShortName()
    let object = MergePassPortMainWindow[skin]
    if (object) {
        for (const key in object) {
            if (Object.hasOwnProperty.call(object, key)) {
                const element = object[key];
                if (require(key)) {
                    require(key).windowPath = element
                }
            }
        }
    }
}
