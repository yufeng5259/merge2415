const { default: DataCache } = require("../GameKit/DataCache");
const { default: PlayerPrefs } = require("../GameKit/PlayerPrefs");
require("UserMergeTutorial")
require("MergeTutorialManager")


window.AppGame = cc.Class({
    extends: cc.Component,

    properties: {

    },

    statics: {
        instance: null,
        inited: false,
    },

    // LIFE-CYCLE CALLBACKS:

    ctor() {

    },

    onLoad() {
        Logs.Log("Launched AppGame")
        AppGame.instance = this
    },

    start() {
        cc.game.on(cc.game.EVENT_HIDE, function () {
            SR.SRMerge.AutoSendSaveMapLite()
            this.leaveTime = GameKit.TimeUtil.getCurrentTime()
        }, this)
        cc.game.on(cc.game.EVENT_SHOW, function () {
            setTimeout(() => {
                if (this.logined && Game.MergeTutorialManager.IsFinished()) {
                    if (GameKit.TimeUtil.getCurrentTime() - this.leaveTime < 120) {
                        SR.SRUserData.heartBeat().Send()
                        return
                    }
                    if (GameKit.TimeUtil.getCurrentTime() - this.leaveTime > GameKit.TimeUtil.HourInSecond * 1) {
                        this.logout()
                        return
                    }
                    this.reqUserData()
                }
            }, 100);
        }, this)
    },

    //登出
    logout() {
        this.logined = false
        GamePlay.instance.node.active = true

        Game.SUser = new Game.User()
        Game.SUserItems = new Game.UserItems()
        Game.SUserVillage = new Game.UserVillage()
        Game.SUserSlot = new Game.UserSlot()
        Game.SUserMergeTutorial = new Game.UserMergeTutorial()
        Game.SUserActivity = new Game.UserActivity()
        Game.SUserCard = new Game.UserCard()
        Game.SUserStatus = new Game.UserStatus()
        Game.SUserRecord = new Game.UserRecord()
        Game.SGuild = new Game.Guild();
        Game.SUserMerge = new Game.UserMerge()

        Game.SUserStory = new Game.UserStory(Game.SUser.UserId());
        Game.SUserMap = new Game.UserMap(Game.SUser.UserId())

        GamePlay.instance.Clear()

        GameKit.DataCache.Clear()
        GameKit.WebEvent.Clear()
        GameKit.GameEvent.Clear()
        Game.ChatMgr.Clear()
        if (Game.MergeTutorialManager && Game.MergeTutorialManager.Clear) Game.MergeTutorialManager.Clear()
        Game.ActivityManager.Clear()
        GameKit.ClockUtil.Clear()
        GameKit.BackKeyManager.Clear()

        AppKit.NativeWrap.init()

        if (this._hbid) {
            clearTimeout(this._hbid)
            this._hbid = null
        }

        this.activityItemCache = []
        if (!!this.activityItemCacheTid) clearTimeout(this.activityItemCacheTid)
        this.activityItemCacheTid = null

        GameMainWindow.isFirstEnter = false
        UIRoot.instance.stopShowWindow = true
        AppMain.instance.HasError = false
        AppMain.instance.unschedule(AppKit.PaymentWrap.GetOnlineList)

        UIRoot.instance.openWindow("LoginWindow")
    },

    //预登陆
    prelogin() {
        if (this.prelogined) return
        this.prelogined = true

        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.MessageEvent, "Game", function (data) {
            //记录message数字
            let NewMessageNum = GameKit.DataCache.GetData("NewMessageNum")
            if (NewMessageNum == null) NewMessageNum = 0
            NewMessageNum++
            GameKit.DataCache.SetData("NewMessageNum", NewMessageNum)

            if (!this.logined) return
            if (data.isFriend && !data.user) {
                data.user = Game.SUser.FriendsList()[data.userId].getUserInfo()
            }

            GameKit.GameEvent.DispatcherEvent(GameKit.GameEvent.EventName.MessageEvent, data)
        }.bind(this))

        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.GiftEvent, "Game", function (data) {
            //记录gifts数字
            let GiftsNum = GameKit.DataCache.GetData("GiftsNum")
            if (GiftsNum == null) GiftsNum = 0
            GiftsNum++
            GameKit.DataCache.SetData("GiftsNum", GiftsNum)

            if (!this.logined) return
            GameKit.GameEvent.DispatcherEvent(GameKit.GameEvent.EventName.GiftEvent, data)
        }.bind(this))

        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.CardChest, "Game", function (data) {
            // console.log('RegisterEvent_CardChest',data);
            // let chest = GameKit.DataCache.GetData("UserCardChest")
            let chestArr = GameKit.DataCache.GetData("UserCardChestArr")
            if (!chestArr) {
                chestArr = []
            }
            chestArr = chestArr.concat(data)
            GameKit.DataCache.SetData("UserCardChestArr", chestArr)
            GameKit.DataCache.SetData("UserCardChest", data.chest)
            require("CardChestOpenWindow").enqueueShow()
            console.log("GameKit.WebEvent.EventName.CardChest", data)
        }.bind(this))

        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.RandomPack, "Game", function (data) {
            //GameKit.DataCache.SetData("UserRandomPack", data.randomPack)
            let randomPackArr = GameKit.DataCache.GetData("UserRandomPackArr") || []
            randomPackArr = randomPackArr.concat(data)
            GameKit.DataCache.SetData("UserRandomPackArr", randomPackArr)
            require("CardChestOpenWindow").enqueueShow()
            console.log("GameKit.WebEvent.EventName.RandomPack", data)
        }.bind(this))

        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.SlotCollectRankEvent, "Game", function (data) {
            GameKit.DataCache.SetData("SlotCollectRankEnd", true)

            if (!this.logined) return
            UIRoot.instance.openChildWindow("ActivitySlotSymbolRankWindow", {
                showCallback: (wnd) => {
                    wnd.addOnCloseFunc(() => {
                        UIRoot.instance.openChildWindow("ActivitySlotSymbolRankRewardWindow")
                    })
                }
            })
        }.bind(this))
    },

    //登陆
    login() {
        this.logined = true
        this.prelogined = null

        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.ApEvent, "Game", function (data) {
            Game.SUser.updateData(data)
            GameKit.GameEvent.DispatcherEvent(GameKit.GameEvent.EventName.ApEvent, data)
        }.bind(this))
        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.CoinEvent, "Game", function (data) {
            Game.SUser.updateData(data)
            GameKit.GameEvent.DispatcherEvent(GameKit.GameEvent.EventName.CoinEvent, data)
            if (Game.MergeTutorialManager && Game.MergeTutorialManager.EmitTrigger) {
                Game.MergeTutorialManager.EmitTrigger('coin_reach', { coin: Game.SUser.Coin() })
            }
        }.bind(this))
        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.CashEvent, "Game", function (data) {
            Game.SUser.updateData(data)
            GameKit.GameEvent.DispatcherEvent(GameKit.GameEvent.EventName.CashEvent, data)
        }.bind(this))
        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.ShieldEvent, "Game", function (data) {
            Game.SUser.updateData(data)
            GameKit.GameEvent.DispatcherEvent(GameKit.GameEvent.EventName.ShieldEvent, data)
        }.bind(this))
        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.TimeShieldEvent, "Game", function (data) {
            Game.SUser.updateData(data)
            GameKit.GameEvent.DispatcherEvent(GameKit.GameEvent.EventName.TimeShieldEvent, data)
        }.bind(this))
        // GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.StarEvent, "Game", function(data) {
        //     Game.SUser.updateData(data)
        // }.bind(this))

        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.ToraidEvent, "Game", function (data) {
            Game.SUserSlot.updateData(data)
            GameKit.GameEvent.DispatcherEvent(GameKit.GameEvent.EventName.ToraidEvent, data)
        }.bind(this))

        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.VillageEvent, "Game", function (data) {
            Game.SUserVillage.updateData(data)
            GameKit.GameEvent.DispatcherEvent(GameKit.GameEvent.EventName.VillageEvent, data)
        }.bind(this))

        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.ActivityEvent, "Game", function (data) {
            Game.SUserActivity.updateData(data)
            GameKit.GameEvent.DispatcherEvent(GameKit.GameEvent.EventName.ActivityEvent, data)
        }.bind(this))

        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.ActivityItem, "Game", function (data) {
            let contents = []
            data.contents.forEach(x => {
                contents.push(Game.Content.FromContent(x))
                this.activityItemCache.push(Game.Content.FromContent(x))
            })
            //整合弹出 防止弹出过多
            if (!!this.activityItemCacheTid) clearTimeout(this.activityItemCacheTid)
            this.activityItemCacheTid = setTimeout(() => {
                let conts = Game.Content.Merge(this.activityItemCache)
                GameKit.AutoWindowQueue.enqueue("SimpleRewardWindow", { contents: conts }, { stage: "runtime_reward", source: "activity_item" })
                this.activityItemCacheTid = null
                this.activityItemCache = []
            }, 1800);

            data.contents = contents
            GameKit.GameEvent.DispatcherEvent(GameKit.GameEvent.EventName.ActivityItem, data)
        }.bind(this))

        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.TaskCompleteCount, "Game", function (data) {
            GameKit.DataCache.SetData("UserTaskCompleteCount", data.count || 0)
            GameKit.GameEvent.DispatcherEvent(GameKit.GameEvent.EventName.TaskCompleteCount, data)
        }.bind(this))

        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.GetReward, "Game", function (data) {
            let rewards = []
            data.rewards.forEach(x => {
                let c = Game.Content.FromContent(x)
                switch (c.Type()) {
                    case Game.Content.Types.Servant:

                        break;
                    case Game.Content.Types.Exp:
                        GameKit.DataCache.SetData("GET_EXP", c)
                        break;
                    default:
                        rewards.push(c)
                        break;
                }
                // if (c.Type() != Game.Content.Types.Servant&&c.Type() != Game.Content.Types.Exp) {
                //     rewards.push(c)
                // }
            })
            let hg = GameKit.DataCache.GetData("HijackGetReward")
            if (hg != null) {
                hg(rewards)
                GameKit.DataCache.RemoveData("HijackGetReward")
                return
            }

            if (rewards == null || rewards.length == 0) return;
            if (data.simple) GameKit.AutoWindowQueue.enqueue("SimpleRewardWindow", { contents: rewards }, { stage: "runtime_reward", source: "get_reward" })
            else {
                GameKit.AutoWindowQueue.enqueue("GetRewardWindow", {
                    contents: rewards, showCallback: (wnd) => {
                        wnd.addOnCloseFunc(() => {
                            console.log("奖励结束,根据道具来源模块进行后续操作")
                        })
                    }
                })
            }
        }.bind(this))

        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.StatusEvent, "Game", function (data) {
            Game.SUserStatus.updateData(data.userdata)
            GameKit.GameEvent.DispatcherEvent(GameKit.GameEvent.EventName.StatusEvent, data)
        }.bind(this))
        ///flytosky 道具的事件

        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.RecordEvent, "Game", function (data) {
            Game.SUserRecord.updateData(data.userdata)
            GameKit.GameEvent.DispatcherEvent(GameKit.GameEvent.EventName.RecordEvent, data)
        }.bind(this))

        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.ItemsEvent, "Game", function (data) {
            Game.SUserItems.updateData(data)
            Game.ActivityManager.AddLocalDymicActiveToolList()
            GameKit.GameEvent.DispatcherEvent(GameKit.GameEvent.EventName.ItemsEvent, data)
        }.bind(this))

        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.CardEvent, "Game", function (data) {
            Game.SUserCard.updateData(data)
            GameKit.GameEvent.DispatcherEvent(GameKit.GameEvent.EventName.CardEvent, data)
        }.bind(this))

        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.PresentEvent, "Game", function (data) {
            GameKit.DataCache.SetData("UserPresentList", data)
            GameKit.GameEvent.DispatcherEvent(GameKit.GameEvent.EventName.PresentEvent, data)
        }.bind(this))

        /**奖励临时数据更新 */
        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.PendingRewardsUpdated, "Game", function (data) {
            Game.SUserMerge.UpdateMergePendingRewards(data.pendingRewards)
            console.log('PendingRewardsUpdated', data);
            GameKit.GameEvent.DispatcherEvent(GameKit.GameEvent.EventName.PendingRewardsUpdated, data)
        }.bind(this))

        //新的奖励的公共事件
        //   "activity.activityReward": "活动奖励",
        //   "activity.activityAllReward": "活动全部奖励",

        //   "activity.blackjack": "21点奖励",

        //   "activity.cannonReward": "打炮奖励",
        //   "activity.cannonFinal": "打炮最终奖励",

        //   "activity.collectFlagNormal": "集旗普通奖励",
        //   "activity.collectFlagKing": "集旗高级奖励",
        //   "activity.collectFlagAll": "集旗全部奖励",

        //   "activity.dailyTask": "每日任务奖励",
        //   "activity.dailyStep": "每日阶段奖励",
        //   "activity.dailyFinal": "每日最终奖励",

        //   "activity.heistFreeBuy": "劫案免费购买奖励",
        //   "activity.flytoskyFree": "冲天免费奖励",
        //   "activity.flytoskyBuy": "冲天购买奖励",
        //   "activity.heistChoosePack": "劫案选包奖励",
        //   "activity.flytoskyFinish": "冲天完成奖励",

        //   "activity.jigsaw": "拼图奖励",

        //   "activity.merge": "合成活动奖励",

        //   "activity.coinhit": "金币打击奖励",

        //   "activity.newPassportFree": "新通行证免费奖励",
        //   "activity.newPassportPaid": "新通行证付费奖励",
        //   "activity.newPassportAll": "新通行证全部奖励",

        //   "activity.passportFree": "通行证免费奖励",
        //   "activity.passportPaid": "通行证付费奖励",
        //   "activity.passportAll": "通行证全部奖励",

        //   "activity.travel": "旅行奖励",

        //   "village.mapElementLevelUp": "村庄建筑升级奖励",

        //   "user.cashExchange": "现金兑换奖励",
        //   "user.slotDrop": "老虎机掉落奖励",

        //   "status.levelBonus": "等级奖励",

        //   "quest.taskReward": "任务奖励",
        //   "quest.taskAllReward": "全部任务奖励",

        //   "card.cardSetReward": "卡册收集奖励",

        //   "legion.bossReward": "军团Boss奖励",

        //   "servant.servantAction": "随从行动奖励",

        //   "slot.collectPresent": "邮件领取奖励",

        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.GetNewReward, "Game", function (data) {
            console.log("GameKit.WebEvent.EventName.GetNewReward", data)
            // "activity": {
            //     "flytoskyBuy": [
            //         {
            //             "type": 2,
            //             "cid": 0,
            //             "count": 400
            //         },
            //         {
            //             "type": 11,
            //             "cid": 37,
            //             "count": 1.5
            //         }
            //     ]
            // }
            let rewards = []
            let addRewards = function (contents) {
                if (!contents || !Array.isArray(contents)) return
                contents.forEach(x => {
                    let content = Game.Content.FromContent(x)
                    if (content.Type() == Game.Content.Types.MergeIcon) return
                    if (content.Type() == Game.Content.Types.CardChest) return
                    rewards.push(content)
                })
            }
            let collectRewards = function (rewardData) {
                if (!rewardData) return
                for (let key in rewardData) {
                    if (!Object.prototype.hasOwnProperty.call(rewardData, key)) continue
                    addRewards(rewardData[key])
                }
            }

            collectRewards(data)
            collectRewards(data.activity)
            collectRewards(data.village)
            collectRewards(data.user)
            collectRewards(data.status)
            collectRewards(data.quest)
            collectRewards(data.card)
            collectRewards(data.legion)
            collectRewards(data.servant)
            collectRewards(data.slot)
            let filters = [
                "activity.heistFreeBuy",
                "activity.flytoskyFree",
                "activity.flytoskyBuy"
            ]
            let hasFilterReward = function (path) {
                let keys = path.split(".")
                let value = data
                for (let i = 0; i < keys.length; i++) {
                    if (!value) return false
                    value = value[keys[i]]
                }
                return !!value
            }

            if (rewards.length > 0) {
                if (filters.some(hasFilterReward)) return
                UIRoot.instance.openChildWindow("GetRewardWindow", { contents: rewards })
            }
        }.bind(this))

        var _heartBeat = function () {
            if (this._hbid) clearTimeout(this._hbid)
            this._hbid = setTimeout(() => {
                setTimeout(() => {
                    if (this.logined && Game.MergeTutorialManager.IsFinished()) {
                        SR.SRUserData.heartBeat().Send()
                    }
                    _heartBeat()
                }, 100)
            }, 300000)
        }.bind(this)
        _heartBeat()

        //Game.ChatMgr.init()

        // 任务刷新倒计时，服务器时间0点时自动关闭窗口
        GameKit.ClockUtil.RegisterClock("AppGameZero", 0, 0, () => {
            // 服务器时间0点时自动关闭窗口
            let questwindow = UIRoot.instance.GetWindow("QuestCenterWindow")
            if (questwindow) {
                questwindow.closeAnim(() => {
                    UIRoot.instance.openChildWindow("DialogWindow", { msg: GameKit.i18n.t("quest_center_window_refresh_dialog") })
                })
            }

            SR.SRTask.getTaskList().Send()

            let req = SR.SRSign.getSignData()
            req.SetCallBack(() => { if (GameMainWindow.instance != null) GameMainWindow.instance.updateQuestBadge() })
            req.Send()

            SR.SRCard.getUserCard().Send()

            if (GameMainWindow.instance != null) {
                GameMainWindow.instance.updateCoinAd()
                GameMainWindow.instance.updateSpinAd()
            }

        })
        GameKit.ClockUtil.init()

        AppKit.SdkManager.logined()
    },

    reqUserData() {
        let breqb = [
            SR.SRSlot.getUserSlot(),
        ]
        let reqb = [
            SR.SRUserData.getData(),
            SR.SRVillage.getUserVillage(),
        ]
        let reqGameData = new GameKit.BatchRequest(reqb, breqb)
        reqGameData.SetSilence(false)
        reqGameData.SetCallBack(function () {
            if (GamePlay.instance && GamePlay.instance.slotNode && GamePlay.instance.slotNode.userinfo) GamePlay.instance.slotNode.userinfo.Flush()
            if (GameMainWindow.instance) GameMainWindow.instance.userinfo.Flush()
        }.bind(this))
        reqGameData.SetErrorCallBack(function (e) {
            this.logout()
        }.bind(this))
        reqGameData.Send()
    },

    onDestroy() {

    },
    // update (dt) {},
});
