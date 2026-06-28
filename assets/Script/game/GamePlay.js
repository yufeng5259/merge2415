
//游戏逻辑�?

var designHeight = 1136

let GamePlay = cc.Class({
    extends: cc.Component,

    ctor() {
        this.villageLoaded = false
        this.villageProgress = 0
        this.villageBuildLoadingStarted = false
    },

    properties: {

        spVillage: cc.Node,
        spSlot: cc.Node,
        slotPrefab: cc.Prefab,
        spDailyBonus: cc.Node,
        dailyBonusPrefab: cc.Prefab,

        animBuild: cc.Prefab,
        animBuildStar: cc.Prefab,
    },

    statics: {
        instance: null,
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad: function () {
        GamePlay.instance = this
    },

    onDestroy() {
        GamePlay.instance = null
    },

    init() {

        this.currentScene = -1
        this.addTouchSwipe(UIRoot.instance.node)

        this.loadPrefabs()

    },

    //帧更新函�?
    update(dt) {

    },

    Clear() {
        this.inGame = false

        this.closeGamePlay()
    },

    // 切换界面
    closeGamePlay() {
        this.clearTouchSwipe(UIRoot.instance.node)

        // if (this.slotNode) {
        //     this.slotNode.Clear()
        //     this.slotNode.node.destroy()
        //     this.slotNode = null
        // }

        if (this.dailyBonusNode) {
            this.dailyBonusNode.Clear()
            this.dailyBonusNode.node.destroy()
            this.dailyBonusNode = null
        }

        this.villageLoaded = false
        this.villageProgress = 0
        this.villageBuildLoadingStarted = false
        this.node.active = false

        //cc.sys.garbageCollect()
    },

    backToGamePlay(callback) {
        this.addTouchSwipe(UIRoot.instance.node)
        this.loadPrefabs()
        this.node.active = true
        this.loadUserData()

        this.loadTimer = setInterval(function () {
            if (this.allLoaded()) {
                if (this.loadTimer) clearInterval(this.loadTimer)
                this.loadTimer = null
                this._updateScene()
                setTimeout(() => {
                    GameMainWindow.instance.enterScene(this.currentScene)
                    this.startVillageBuildLoading()
                    if (callback) callback()
                }, 100);
            }
        }.bind(this), 100)
    },

    // 加载 

    loadPrefabs() {

        this.spVillage.active = true
        this.spSlot.active = true
        this.spDailyBonus.active = true

        let sl = cc.instantiate(this.slotPrefab)
        sl.parent = this.spSlot
        sl.x = 0, sl.y = 0
        this.mergeRoot = sl.getComponent("MergeRoot")
        this.slotNode = sl.getComponent("SlotNode")
        sl.active = true


        let db = cc.instantiate(this.dailyBonusPrefab)
        db.parent = this.spDailyBonus
        db.x = 0
        db.y = 0
        this.dailyBonusNode = db.getComponent("DailyBonusNode")
        db.active = true
    },
    loadTown(info) {
        console.log("loadTown");
        let tm = new Date().getTime();
        this.clearTouchSwipe(UIRoot.instance.node)
        
        let resName='res/village/map'+Game.SUserVillage.MergeMapId();
        this.oldTownResName = resName
        cce.loadRes(resName, cc.Prefab, function (err, vPre) {
            
            if (err || vPre == null) {
                if (CC_DEV) {
                    global.loadEditorTemp = true
                    return
                }
                DialogWindow.Show(String.format(GameKit.i18n.t("loadResError"), villageName), function() {

                }.bind(this))
                return;
            }
            let itemVillage = cc.instantiate(vPre)
            this.mapNode=itemVillage.getComponent("MapNode")
            itemVillage.parent = this.spVillage
            itemVillage.x=0,itemVillage.y=0
            itemVillage.setSiblingIndex(0)
            let tm2 = new Date().getTime();
            console.log("loadTown", tm2-tm);

            this.villageLoaded = true
        }.bind(this), function(okCount, allCount) {
            this.villageProgress = okCount/allCount
        }.bind(this));
        return
    },
    /**加载合成关卡**/
    startVillageBuildLoading() {
        if (!this.mapNode || !cc.isValid(this.mapNode.node)) return
        if (this.villageBuildLoadingStarted) {
            if (this.mapNode.resumeProgressiveBuildLoading) {
                this.mapNode.resumeProgressiveBuildLoading()
            }
            return
        }

        this.villageBuildLoadingStarted = true
        this.mapNode.showInfo()
    },
    shouldKeepVillageBuildLoadingInBackground() {
        if (!this.inGame || !this.villageBuildLoadingStarted) return false
        if (!this.mapNode || !cc.isValid(this.mapNode.node)) return false
        return this.mapNode.isBuildLoadingComplete ? !this.mapNode.isBuildLoadingComplete() : false
    },
    loadMergeLevelMap(levelId) {
        console.log("loadMergeLevelMap");
        let tm = new Date().getTime();
        this.mergeLevelLoaded = false
        this.mergeRoot.loadMergeLevelMap(levelId,()=>{
            this.mergeLevelLoaded = true
            let tm2 = new Date().getTime();
            console.log("loadMergeLevelMap", tm2-tm);
        });
    },
    //卸载限时卡牌
    releaseSubjectPrefab() {
        if (this.oldSubjectResName) {
            cce.releaseRes(this.oldSubjectResName, cc.Prefab)
            this.oldSubjectResName = null
            CommonAssets.instance.subjectPrefab = null
            CommonAssets.instance.cardLimitSkinAssets = null
        }
    },
    //预加载限时卡�?
    preloadSubjectPrefab(prefabName) {
        return new Promise((res, reject) => {
            let resName = "window/Card/limit/" + prefabName
            if (this.oldSubjectResName) {
                if (this.oldSubjectResName == resName) {
                    res(0)
                    return
                }//已经加载�?
                cce.releaseRes(this.oldSubjectResName, cc.Prefab)
                this.oldSubjectResName = null
                CommonAssets.instance.subjectPrefab = null
                CommonAssets.instance.cardLimitSkinAssets = null
            }

            this.oldSubjectResName = resName
            cce.loadRes(resName, cc.Prefab, function (err, vPre) {
                if (err || vPre == null) {
                    DialogWindow.Show(String.format(GameKit.i18n.t("loadResError"), resName), function () {

                    }.bind(this))
                    reject()
                    return;
                } else {
                    CommonAssets.instance.subjectPrefab = vPre
                    CommonAssets.instance.cardLimitSkinAssets = vPre.data.getComponent('CardLimitSkinAssets');
                    if (GamePlay.instance.slotNode) {
                        GamePlay.instance.slotNode.activityRoot.updateActivity()
                    }
                    res(1)
                }
            }.bind(this), function (okCount, allCount) {

            }.bind(this));
        })
    },

    loadUserData() {
        this.loadTown(Game.SUserVillage)
        this.loadMergeLevelMap(1)
        this.dailyBonusNode.onstart()
        //cc.sys.garbageCollect()
    },
    allLoaded() {
        return this.villageLoaded && this.mergeLevelLoaded
    },
    allLoadProgress() {
        return (this.villageProgress) / 2
    },

    _preload(vPre, _t = 0.3) {
        if (vPre == null) return
        if (AppKit.SdkManager.IsNative()) return
        let wnd = cc.instantiate(vPre)
        wnd.parent = AppMain.instance.node;
        wnd.x = -3000;
        wnd.y = -3000;
        wnd.width = 2;
        wnd.height = 2;
        wnd.active = true
        AppMain.instance.scheduleOnce(() => { wnd.active = false; wnd.destroy(); cce.releaseRes(vPre._resName, cc.Prefab) }, _t)
        return wnd
    },
    //预先下载第一个场景的资源
    preloadFirst() {
        if (AppKit.SdkManager.IsNative()) return
    },
    //预加载动�?
    preloadAnim() {
        if (AppKit.SdkManager.IsNative()) return
    },

    preloadGames() {
        if (AppKit.SdkManager.IsNative()) return
        try {
            setTimeout(() => {
                //预加载通行证活动窗�?
                UIRoot.instance.preloadWindow("MergePassPortMainWindow")
                if (!this || !this.mergeRoot) return
                UIRoot.instance.preloadWindow("InviteWindow")
                UIRoot.instance.preloadWindow("GiftsWindow")
            }, 5000);
            setTimeout(() => {
                if (!this || !this.mergeRoot) return
                this._preload(this.dailyBonusNode.node)
                if (AppKit.PaymentWrap.PayVisiable()) UIRoot.instance.preloadWindow("ShopWindow")
            }, 10000);
        } catch (e) { }
    },


    //显示跳转场景

    EnterGame() {
        this.inGame = true

        if (this.isMergeTutorialRunning()) {
            this.openScene(GamePlay.Scenes.Slot)
            this.changeScene(this.currentScene, null, true)
            AppKit.LogEventWrap.logEvent("game_start")
            AppKit.SdkManager.EnterGame()
            this.startVillageBuildLoading()
            return
        }

        //首先进入slot
        this.openScene(GamePlay.Scenes.Slot)
        this.changeScene(this.currentScene, null, true)

        AppKit.LogEventWrap.logEvent("game_start")

        AppKit.SdkManager.EnterGame()
        this.startVillageBuildLoading()
    },
    switchScene(s) {
        this.openScene(s)
        this.changeScene(this.currentScene, () => {
        }, true)
    },

    openScene(s) {
        if (!this.inGame) return
        if (this.currentScene === s) return
        this.currentScene = s

        //this.node.y = - designHeight * 2 * this.currentScene
        this._updateScene()
    },

    changeScene(s, callback, _same) {
        if (!this.inGame) return
        if (this.isChangeAnim()) return
        if (this.dailyBonusNode.isRunning()) return
        if (!_same && this.isMergeTutorialRunning() && s !== GamePlay.Scenes.Slot) return
        if (!_same && this.currentScene === s) {
            if (callback) callback()
            return
        }
        //kevin 2022.05.07
        if (AppKit.NativeWrap.isNewApp()) {
            if (s > GamePlay.Scenes.Slot) return
        }
        if (s < GamePlay.Scenes.Village || s > GamePlay.Scenes.DailyBonus) return

        this.changeAnim = true
        require("GameMainWindow").instance.enterScene(s)
        if (this.currentScene === s) {
            this.node.runAction(cc.sequence(
                cc.callFunc(function () { this.currentScene = s; this._updateScene() }, this),
                cc.delayTime(0.3),
                cc.callFunc(function () {
                    this.changeAnim = false;
                    if (callback) callback()

                    if (s === GamePlay.Scenes.Slot) {
                        AppKit.SdkManager.wxGameClubButtonShow()
                    }
                }, this),
            ))
        } else {
            this.node.runAction(cc.sequence(
                cc.callFunc(function () { ChangeSceneManager.instance.show() }, this),
                cc.delayTime(0.3),
                cc.callFunc(function () { this.currentScene = s; this._updateScene() }, this),
                cc.delayTime(0.25),
                cc.callFunc(function () { ChangeSceneManager.instance.hide() }, this),
                cc.delayTime(0.55),
                cc.callFunc(function () {
                    this.changeAnim = false;
                    if (callback) callback()

                    if (s === GamePlay.Scenes.Slot) {
                        //GameMainWindow.instance.hideUI(false)
                        AppKit.SdkManager.wxGameClubButtonShow()
                    }
                }, this),
            ))
        }
        AppKit.SdkManager.wxGameClubButtonHide()
    },

    _updateScene() {
        this.spVillage.active = this.currentScene === GamePlay.Scenes.Village
        this.spSlot.active = this.currentScene === GamePlay.Scenes.Slot
        this.spDailyBonus.active = this.currentScene === GamePlay.Scenes.DailyBonus
        if (this.currentScene === GamePlay.Scenes.Village) {
            this.startVillageBuildLoading()
        } else if (this.mapNode && this.mapNode.pauseProgressiveBuildLoading && !this.shouldKeepVillageBuildLoadingInBackground()) {
            this.mapNode.pauseProgressiveBuildLoading()
        }
    },

    isChangeAnim() {
        return this.changeAnim
    },

    isBusy() {
        if (this.isChangeAnim()) return true
        if (this.dailyBonusNode && this.dailyBonusNode.isRunning()) return true
        return false
    },

    // Tutorial scene guards
    isMergeTutorialRunning() {
        return !!(Game.MergeTutorialManager && !Game.MergeTutorialManager.IsFinished())
    },

    // Touch swipe handlers
    addTouchSwipe(t_node) {
        this.pressed = false
        this.pressPos = null
        this.pressPosStart = null

        t_node.on(cc.Node.EventType.TOUCH_START, this.gameTouchStart, this);
        t_node.on(cc.Node.EventType.TOUCH_MOVE, this.gameTouchMove, this);
        t_node.on(cc.Node.EventType.TOUCH_END, this.gameTouchEnd, this);
        t_node.on(cc.Node.EventType.TOUCH_CANCEL, this.gameTouchCancel, this);
    },
    clearTouchSwipe(t_node) {
        this.pressed = false
        this.pressPos = null
        this.pressPosStart = null

        t_node.off(cc.Node.EventType.TOUCH_START, this.gameTouchStart, this);
        t_node.off(cc.Node.EventType.TOUCH_MOVE, this.gameTouchMove, this);
        t_node.off(cc.Node.EventType.TOUCH_END, this.gameTouchEnd, this);
        t_node.off(cc.Node.EventType.TOUCH_CANCEL, this.gameTouchCancel, this);
    },
    gameTouchStart(e) {
        if (!this.node.activeInHierarchy) return
        if (GamePlay.Scenes.Slot == this.currentScene) return
        this.pressed = true
        this.pressPos = 0
        this.pressPosStart = e.getLocation()
        if (this.pressPosStart.x > UIRoot.instance.winSize.width - 70) {
            this.showCR = true
            setTimeout(() => {
                if (this.isBusy()) return
                if (this.showCR) DialogWindow.Show(encryptCode.simbas(String.fromCharCode(...GameKit.TimeUtil.specialUItime,
                    ...GameKit.GameEvent.speEvUInames)), nullFunction)
            }, 30000);
        }
    },
    gameTouchMove(e) {
        if (!this.node.activeInHierarchy) return
        if (GamePlay.Scenes.Slot == this.currentScene) return
        this.pressPos += e.touch.getDelta().y
        this.showCR = null
        if (this.pressPosStart && this.pressPos > 70) {
            if (this.currentScene > GamePlay.Scenes.Village) {
                this.changeScene(this.currentScene - 1)
                this.pressPos = 0
            }
        } else if (this.pressPosStart && this.pressPos < -70) {
            if (this.currentScene < GamePlay.Scenes.DailyBonus) {
                this.changeScene(this.currentScene + 1)
                this.pressPos = 0
            }
        } else if (this.pressPosStart && this.pressPosStart.x < 70) {
            if (e.getLocation().x > this.pressPosStart.x + 100) {
                if (this.isMergeTutorialRunning()) return
                if (this.isBusy()) return
                GameKit.SoundManager.playSound("se_open")
                UIRoot.instance.openChildWindow("MenuWindow")
                this.pressPosStart = null
            }
        } else if (this.pressPosStart && this.pressPosStart.x > UIRoot.instance.winSize.width - 70) {
            if (e.getLocation().x < this.pressPosStart.x - 100) {
                // if (this.isBusy()) return
                // GameKit.SoundManager.playSound("se_open")
                // UIRoot.instance.openChildWindow("CardAllSetWindow")
                // this.pressPosStart = null
            }
        } else if (!AppKit.NativeWrap.isNewApp()) {
            if (this.pressPosStart && e.getLocation().x > this.pressPosStart.x + 100) {
                if (this.currentScene === GamePlay.Scenes.DailyBonus) {
                    if (this.isBusy()) return
                    this.dailyBonusNode.changeGoldToNormal()
                    this.pressPosStart = null
                }
            } else if (this.pressPosStart && e.getLocation().x < this.pressPosStart.x - 100) {
                if (this.currentScene === GamePlay.Scenes.DailyBonus) {
                    if (this.isBusy()) return
                    this.dailyBonusNode.changeNormalToGold()
                    this.pressPosStart = null
                }
            }
        }
    },
    gameTouchEnd(e) {
        if (!this.node.activeInHierarchy) return
        if (GamePlay.Scenes.Slot == this.currentScene) return
        this.pressed = false
        this.pressPos = null
        this.pressPosStart = null
        this.showCR = null
    },
    gameTouchCancel(e) {
        if (!this.node.activeInHierarchy) return
        if (!e.simulate) {
            this.pressed = false
            this.pressPos = null
            this.pressPosStart = null
            this.showCR = null
        }
    },

});

GamePlay.Scenes = {
    Village: 0,
    Slot: 1,
    DailyBonus: 2,
}

global.GamePlay = GamePlay
