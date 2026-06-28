var BUILD_LAYOUT = {
    1: { x: 267.845, y: -1436.43, index: 1 },
    2: { x: -82.493, y: -1327.19, index: 2 },
    3: { x: 445.927, y: -996.48, index: 3 },
    4: { x: -489.483, y: -1058.938, index: 4 },
    5: { x: -258.41, y: -861.261, index: 5 },
    6: { x: 39, y: -760, index: 6 },
    7: { x: -198.951, y: -618.75, index: 7 },
    8: { x: -1179.267, y: -537.086, index: 8 },
    9: { x: -918.517, y: -382.79, index: 9 },
    10: { x: -645.703, y: -346.657, index: 10 },
    11: { x: -457.97, y: -446.763, index: 11 },
    12: { x: -202.717, y: -238.607, index: 12 },
    13: { x: -439.727, y: -157.852, index: 13 },
    14: { x: -157.288, y: -41.044, index: 14 },
    15: { x: 98.738, y: -136.165, index: 15 },
    16: { x: 149.237, y: -461.66, index: 16 },
    17: { x: 400.291, y: -573.24, index: 17 },
    18: { x: 631.246, y: -680.187, index: 18 },
    19: { x: 904.64, y: -807.799, index: 19 },
    20: { x: 1462.698, y: -518.862, index: 20 },
    21: { x: 645.401, y: -258.313, index: 21 },
    22: { x: 424.806, y: 10.172, index: 22 },
    23: { x: 396.579, y: 220.395, index: 23 },
    24: { x: 632, y: 112, index: 24 },
    25: { x: 975, y: -65, index: 25 },
    26: { x: 938.889, y: 278.714, index: 26 },
    27: { x: 703.025, y: 608.546, index: 27 },
    28: { x: -301.153, y: 240.923, index: 28 },
    29: { x: -882.704, y: -61.311, index: 29 },
    30: { x: -1276.046, y: -237.2, index: 30 },
    31: { x: -1497.649, y: -357.176, index: 31 },
    32: { x: -1526.532, y: -126.023, index: 32 },
    33: { x: -1208.695, y: 30.884, index: 33 },
    34: { x: -843.849, y: 241.332, index: 34 },
    35: { x: -108.236, y: 531.911, index: 35 },
    36: { x: -378.035, y: 648.709, index: 36 },
    37: { x: -838.6, y: 523.818, index: 37 },
    38: { x: -1224.508, y: 359.307, index: 38 },
    39: { x: -1446, y: 212, index: 39 },
};

cc.Class({
    extends: cc.Component,

    properties: {
        buildNode: cc.Node,
        buildPrefab: cc.Prefab,
        mapData: cc.JsonAsset,
        enableBuildVisibilityCulling: false,
    },

    onLoad() {
        this.buildCount = this.buildNode ? this.buildNode.getChildrenCount() : 0;
        this.mapControlle = null;
        this.buildObj = {};
        this.dynamicBuilds = {};
        this.loadingBuildPromises = {};
        this.loadedBuildPrefabs = {};
        this.visibleCheckHalfSize = 150;
        this.visibleCheckInterval = 0.2;
        this.visibleFadeDuration = 0.4;
        this.progressiveLoadInterval = 0.05;
        this._buildLoadVersion = 0;
        this._buildQueueLoading = false;
        this._buildLoadingComplete = false;
        this._destroyed = false;
        this._buildElementUpdateDirty = false;
        this._buildElementRefreshScheduled = false;
        this._buildElementRefreshDelay = 0.08;
    },

    onDestroy() {
        this._destroyed = true;
        this._buildLoadVersion++;
        this.pendingBuildIds = [];
        this.cancelBuildElementRefresh();
        this.stopBuildSchedules();
        GameKit.GameEvent.UnRegisterEvent(GameKit.GameEvent.EventName.MapElementLevelUp, "MapNode");
        GameKit.GameEvent.UnRegisterEvent(GameKit.GameEvent.EventName.CoinEvent, "MapNode");
        GameKit.GameEvent.UnRegisterEvent(GameKit.GameEvent.EventName.MapElementUnlocked, "MapNode");
        GameKit.WebEvent.UnRegisterEvent(GameKit.WebEvent.EventName.UnlockBuildingsEvent, "MapNode");
    },

    stopBuildSchedules() {
        if (this._visibleCheckCallback) {
            this.unschedule(this._visibleCheckCallback);
            this._visibleCheckCallback = null;
        }
        if (this._loadBuildQueueCallback) {
            this.unschedule(this._loadBuildQueueCallback);
            this._loadBuildQueueCallback = null;
        }
        this._buildQueueLoading = false;
    },

    cancelBuildElementRefresh() {
        if (this._refreshBuildElementCallback) {
            this.unschedule(this._refreshBuildElementCallback);
        }
        this._buildElementRefreshScheduled = false;
    },

    pauseProgressiveBuildLoading() {
        if (this._loadBuildQueueCallback) {
            this.unschedule(this._loadBuildQueueCallback);
        }
        if (this._buildElementRefreshScheduled) {
            this.cancelBuildElementRefresh();
            this._buildElementUpdateDirty = true;
        }
        this._buildQueueLoading = false;
    },

    resumeProgressiveBuildLoading() {
        this.refreshBuildElementsIfDirty();
        if (this._buildLoadingComplete || !this.pendingBuildIds || this.pendingBuildIds.length <= 0) return;
        var loadVersion = this._buildLoadVersion;
        if (!this.isBuildLoadVersionActive(loadVersion)) return;
        if (!this._loadBuildQueueCallback) {
            this._loadBuildQueueCallback = function() {
                this.loadNextBuildFromQueue(loadVersion);
            }.bind(this);
        }
        if (this._buildQueueLoading) return;
        this.unschedule(this._loadBuildQueueCallback);
        this.scheduleOnce(this._loadBuildQueueCallback, this.progressiveLoadInterval);
    },

    isBuildLoadingComplete() {
        return !!this._buildLoadingComplete;
    },

    isBuildLoadVersionActive(loadVersion) {
        return !this._destroyed
            && this.node
            && this.node.isValid
            && this.buildNode
            && this.buildNode.isValid
            && loadVersion === this._buildLoadVersion;
    },

    initEvent() {
        this.mapControlle = this.node.getComponent("MapControlle");

        GameKit.GameEvent.RegisterEvent(GameKit.GameEvent.EventName.MapElementLevelUp, "MapNode", function(data) {
            this.onCanLevelUpEffect();
            if (Game.MergeTutorialManager && Game.MergeTutorialManager.RefreshCurrentWindow) {
                Game.MergeTutorialManager.RefreshCurrentWindow();
            }
        }.bind(this));

        GameKit.GameEvent.RegisterEvent(GameKit.GameEvent.EventName.CoinEvent, "MapNode", function(data) {
            this.requestBuildElementRefresh();
        }.bind(this));

        GameKit.GameEvent.RegisterEvent(GameKit.GameEvent.EventName.MapElementUnlocked, "MapNode", function(data) {
            console.log("解锁新建筑物", data);
            this.onCanLevelUpEffect();
            this.scheduleOnce(function() {
                this.lookBuild(data.buildID);
            }.bind(this), 1);
        }.bind(this));

        GameKit.WebEvent.RegisterEvent(GameKit.WebEvent.EventName.UnlockBuildingsEvent, "MapNode", function(data) {
            var self = this;
            console.log("解锁新建筑物", data.housesUnderUpgrade);
            var delayLookBuild = GameKit.DataCache.GetData("TownUpgradeFlowDelayUnlockLookBuild");

            var req = SR.SRVillage.getUserVillage();
            req.SetCallBack(function() {
                Game.SUserMap.initMapData();
                self.onCanLevelUpEffect();
                if (delayLookBuild) return;
                self.scheduleOnce(function() {
                    if (Object.keys(data.housesUnderUpgrade).length > 0) {
                        self.lookBuild(data.housesUnderUpgrade[Object.keys(data.housesUnderUpgrade)[0]].buildId);
                    } else {
                        self.lookBuild(Game.SUserVillage.GetFirstBuildID());
                    }
                }, 1);
            });
            req.Send();
        }.bind(this));
        Game.SUserMap.initMapData();
    },

    initMapElements() {
        this.prepareDefaultUnlockedBuild();
        GameKit.GameEvent.DispatcherEvent(GameKit.GameEvent.EventName.CoinEvent, Game.SUser.Coin());
        this.lookBuild(Game.SUserVillage.GetFirstBuildID());
    },

    showInfo() {
        console.log("开始初始化地图元素");
        if (this.mapControlle == null) {
            this.initEvent();
        }
        this.prepareDefaultUnlockedBuild();
        this.loadBuilds(function() {
            this.initMapElements();
        }.bind(this));
    },

    prepareDefaultUnlockedBuild() {
        Game.SUserMap.UnlockElement("1_1");
    },

    loadBuilds(callback) {
        this.stopBuildSchedules();
        this.cancelBuildElementRefresh();
        this._buildLoadVersion++;
        this._buildLoadingComplete = false;
        var loadVersion = this._buildLoadVersion;
        this.dynamicBuilds = {};
        this.loadingBuildPromises = {};
        if (this.buildNode) {
            this.buildNode.removeAllChildren();
        }

        this.buildLayout = this.getBuildLayout();
        this.pendingBuildIds = this.getBuildIds().filter(function(buildID) {
            return buildID > 5;
        });

        var firstBuildIds = this.getBuildIds().filter(function(buildID) {
            return buildID <= 5;
        });
        var tasks = firstBuildIds.map(function(buildID) {
            return this.createBuildNode(buildID, loadVersion);
        }, this);

        Promise.all(tasks)
            .then(function() {
                if (!this.isBuildLoadVersionActive(loadVersion)) return;
                this.buildCount = this.buildNode.childrenCount;
                this.startProgressiveBuildLoading(loadVersion);
                this.startVisibleCheck();
                this.updateBuildVisibility();
                if (callback) callback();
            }.bind(this))
            .catch(function(e) {
                if (!this.isBuildLoadVersionActive(loadVersion)) return;
                cc.error("loadBuilds failed", e);
                this.startProgressiveBuildLoading(loadVersion);
                this.startVisibleCheck();
                if (callback) callback();
            }.bind(this));
    },

    getBuildLayout() {
        var json = this.mapData && this.mapData.json;
        var source = json && typeof json === "object" && Object.keys(json).length > 0 ? json : BUILD_LAYOUT;
        var layout = {};
        for (var key in source) {
            if (!Object.prototype.hasOwnProperty.call(source, key)) continue;
            var item = source[key];
            var buildID = Number(item.buildID || key);
            layout[buildID] = {
                buildID: buildID,
                x: Number(item.x) || 0,
                y: Number(item.y) || 0,
                index: Number(item.index || item.zIndex || buildID),
            };
        }
        return layout;
    },

    getBuildIds() {
        return Object.keys(this.buildLayout || {}).map(function(key) {
            return Number(key);
        }).filter(function(buildID) {
            return buildID > 0;
        }).sort(function(a, b) {
            return a - b;
        });
    },

    createBuildNode(buildID, loadVersion) {
        loadVersion = loadVersion || this._buildLoadVersion;
        if (!this.isBuildLoadVersionActive(loadVersion)) {
            return Promise.resolve(null);
        }
        if (this.dynamicBuilds[buildID]) {
            return Promise.resolve(this.dynamicBuilds[buildID]);
        }
        if (this.loadingBuildPromises[buildID]) {
            return this.loadingBuildPromises[buildID];
        }

        var item = this.buildLayout[buildID];
        if (!item) {
            return Promise.resolve(null);
        }

        var resName = "res/village/buildPrefabs/" + buildID + "/" + buildID;
        var loadPromise = new Promise(function(resolve) {
            cce.loadRes(resName, cc.Prefab, function(err, prefab) {
                if (!this.isBuildLoadVersionActive(loadVersion)) {
                    resolve(null);
                    return;
                }
                if (err || !prefab) {
                    cc.error("MapNode load build prefab failed", resName, err);
                    resolve(null);
                    return;
                }

                if (this.dynamicBuilds[buildID]) {
                    resolve(this.dynamicBuilds[buildID]);
                    return;
                }

                var node = cc.instantiate(prefab);
                if (!this.isBuildLoadVersionActive(loadVersion)) {
                    node.destroy();
                    resolve(null);
                    return;
                }
                node.parent = this.buildNode;
                node.name = String(buildID);
                node.setPosition(item.x, item.y);
                node.zIndex = item.index;
                node.setSiblingIndex(Math.max(0, item.index - 1));
                this.dynamicBuilds[buildID] = node;

                var mapElementNode = this.getMapElementNode(node);
                if (mapElementNode) {
                    mapElementNode.initData(buildID);
                } else {
                    cc.error("MapNode missing MapElementNode", buildID, resName);
                }

                this.updateOneBuildVisibility(node);
                resolve(node);
            }.bind(this));
        }.bind(this));
        this.loadingBuildPromises[buildID] = loadPromise;

        return loadPromise.then(function(node) {
            if (this.loadingBuildPromises[buildID] === loadPromise) {
                delete this.loadingBuildPromises[buildID];
            }
            return node;
        }.bind(this));
    },

    startProgressiveBuildLoading(loadVersion) {
        loadVersion = loadVersion || this._buildLoadVersion;
        if (this._loadBuildQueueCallback) {
            this.unschedule(this._loadBuildQueueCallback);
        }

        this._loadBuildQueueCallback = function() {
            this.loadNextBuildFromQueue(loadVersion);
        }.bind(this);
        this.loadNextBuildFromQueue(loadVersion);
    },

    loadNextBuildFromQueue(loadVersion) {
        if (!this.isBuildLoadVersionActive(loadVersion)) return;
        if (!this.shouldContinueBuildLoading()) {
            this._buildQueueLoading = false;
            return;
        }
        if (this._buildQueueLoading) return;
        if (!this.pendingBuildIds || this.pendingBuildIds.length <= 0) {
            this.finishProgressiveBuildLoading(loadVersion);
            return;
        }

        var buildID = this.pendingBuildIds.shift();
        this._buildQueueLoading = true;
        this.createBuildNode(buildID, loadVersion).then(function() {
            if (!this.isBuildLoadVersionActive(loadVersion)) return;
            this._buildQueueLoading = false;
            this.buildCount = this.buildNode.childrenCount;
            this.updateBuildVisibility();
            if (!this.shouldContinueBuildLoading()) return;

            if (!this.pendingBuildIds || this.pendingBuildIds.length <= 0) {
                this.finishProgressiveBuildLoading(loadVersion);
                return;
            }
            this.scheduleOnce(this._loadBuildQueueCallback, this.progressiveLoadInterval);
        }.bind(this));
    },

    shouldContinueBuildLoading() {
        if (this.node && this.node.activeInHierarchy) return true;
        var gamePlay = typeof GamePlay !== "undefined" ? GamePlay : null;
        return !!(gamePlay
            && gamePlay.instance
            && gamePlay.instance.shouldKeepVillageBuildLoadingInBackground
            && gamePlay.instance.shouldKeepVillageBuildLoadingInBackground());
    },

    finishProgressiveBuildLoading(loadVersion) {
        if (!this.isBuildLoadVersionActive(loadVersion)) return;
        if (this._loadBuildQueueCallback) {
            this.unschedule(this._loadBuildQueueCallback);
            this._loadBuildQueueCallback = null;
        }
        this.pendingBuildIds = [];
        this._buildQueueLoading = false;
        this._buildLoadingComplete = true;
        this.updateBuildVisibility();
    },

    refreshBuildElementsIfDirty() {
        if (!this._buildElementUpdateDirty) return;
        if (!this.node || !this.node.activeInHierarchy) return;

        this._buildElementUpdateDirty = false;
        this.onCanLevelUpEffect();
    },

    requestBuildElementRefresh() {
        if (!this.node || !this.node.activeInHierarchy) {
            this._buildElementUpdateDirty = true;
            return;
        }
        if (this._buildElementRefreshScheduled) return;

        if (!this._refreshBuildElementCallback) {
            this._refreshBuildElementCallback = function() {
                this._buildElementRefreshScheduled = false;
                this.onCanLevelUpEffect();
            }.bind(this);
        }

        this._buildElementRefreshScheduled = true;
        this.scheduleOnce(this._refreshBuildElementCallback, this._buildElementRefreshDelay);
    },

    startVisibleCheck() {
        if (!this.enableBuildVisibilityCulling) {
            this.showAllLoadedBuilds();
            return;
        }

        if (this._visibleCheckCallback) {
            this.unschedule(this._visibleCheckCallback);
        }
        this._visibleCheckCallback = function() {
            this.updateBuildVisibility();
        }.bind(this);
        this.schedule(this._visibleCheckCallback, this.visibleCheckInterval);
    },

    updateBuildVisibility() {
        if (!this.enableBuildVisibilityCulling) {
            this.showAllLoadedBuilds();
            return;
        }

        for (var buildID in this.dynamicBuilds) {
            if (!Object.prototype.hasOwnProperty.call(this.dynamicBuilds, buildID)) continue;
            this.updateOneBuildVisibility(this.dynamicBuilds[buildID]);
        }
    },

    showAllLoadedBuilds() {
        if (this._visibleCheckCallback) {
            this.unschedule(this._visibleCheckCallback);
            this._visibleCheckCallback = null;
        }

        for (var buildID in this.dynamicBuilds) {
            if (!Object.prototype.hasOwnProperty.call(this.dynamicBuilds, buildID)) continue;
            var node = this.dynamicBuilds[buildID];
            if (cc.isValid(node)) {
                node.active = true;
                node.opacity = 255;
                node._mapVisibleState = true;
                node._mapFadeInPlaying = false;
                this.stopBuildFade(node);
            }
        }
    },

    updateOneBuildVisibility(node) {
        if (!cc.isValid(node)) return;
        node.active = true;
        if (!this.enableBuildVisibilityCulling) {
            node.opacity = 255;
            node._mapVisibleState = true;
            node._mapFadeInPlaying = false;
            this.stopBuildFade(node);
            return;
        }

        var isVisible = this.isBuildVisibleInCamera(node);
        if (isVisible) {
            this.fadeInBuildNode(node);
        } else {
            this.stopBuildFade(node);
            node._mapVisibleState = false;
            node._mapFadeInPlaying = false;
            node.opacity = 0;
        }
    },

    fadeInBuildNode(node) {
        if (!cc.isValid(node)) return;
        if (node._mapVisibleState && node.opacity >= 255) return;
        if (node._mapVisibleState && node._mapFadeInPlaying) return;

        node._mapVisibleState = true;
        this.stopBuildFade(node);

        if (node.opacity >= 255) {
            node._mapFadeInPlaying = false;
            return;
        }

        node._mapFadeInPlaying = true;
        var action = cc.sequence(
            cc.fadeTo(this.visibleFadeDuration, 255),
            cc.callFunc(function() {
                if (!cc.isValid(node)) return;
                node.opacity = 255;
                node._mapFadeInPlaying = false;
            })
        );
        action.setTag(10001);
        node.runAction(action);
    },

    stopBuildFade(node) {
        if (cc.isValid(node) && node.stopActionByTag) {
            node.stopActionByTag(10001);
        }
    },

    isBuildVisibleInCamera(node) {
        if (!this.mapControlle || !this.mapControlle.camera) return true;

        var halfSize = this.visibleCheckHalfSize;
        var corners = [
            cc.v2(-halfSize, -halfSize),
            cc.v2(-halfSize, halfSize),
            cc.v2(halfSize, -halfSize),
            cc.v2(halfSize, halfSize),
        ];
        var winSize = cc.winSize;
        var camera = this.mapControlle.camera;

        var minX = Infinity;
        var minY = Infinity;
        var maxX = -Infinity;
        var maxY = -Infinity;
        for (var i = 0; i < corners.length; i++) {
            var worldPos = node.convertToWorldSpaceAR(corners[i]);
            var screenPos = this.getWorldToScreenPoint(camera, worldPos);
            minX = Math.min(minX, screenPos.x);
            minY = Math.min(minY, screenPos.y);
            maxX = Math.max(maxX, screenPos.x);
            maxY = Math.max(maxY, screenPos.y);
        }
        return maxX >= 0 && minX <= winSize.width && maxY >= 0 && minY <= winSize.height;
    },

    getWorldToScreenPoint(camera, worldPos) {
        var screenPos = cc.v2();
        if (camera.getWorldToScreenPoint) {
            var result = camera.getWorldToScreenPoint(worldPos, screenPos);
            return result || screenPos;
        }
        return cc.v2(worldPos.x, worldPos.y);
    },

    playElementLevelUpAnimation(buildID, callback, eventData) {
        var element = this.getBuildNode(buildID);
        if (!element) {
            if (callback) callback();
            return;
        }
        var mapElementNode = this.getMapElementNode(element);
        if (!mapElementNode) {
            if (callback) callback();
            return;
        }
        var isStageOnly = eventData && eventData.level === eventData.oldLv;
        var playFunc = isStageOnly && mapElementNode.playStageLevelUpAnimation
            ? mapElementNode.playStageLevelUpAnimation
            : mapElementNode.playLevelUpAnimation;
        if (!playFunc) {
            if (callback) callback();
            return;
        }
        playFunc.call(mapElementNode, function() {
            if (callback) callback();
        });
    },

    onLevelNode(buildID, level) {
        var element = this.getBuildNode(buildID);
        if (element) {
            var mapElementNode = this.getMapElementNode(element);
            mapElementNode.playLevelUpAnimation(function() {
                var m = Game.SUserVillage.MergeMapId();
                var b = buildID;
                var mMeta = Meta.MapMeta.GetMetaById(m, b);
                var obj = { level: level, meta: mMeta, record: false };
                UIRoot.instance.openChildWindow("StoryWindow", obj);
            });
        }
    },

    onLevelStageNode(buildID) {
        var element = this.getBuildNode(buildID);
        if (element) {
            var mapElementNode = this.getMapElementNode(element);
            mapElementNode.playStageLevelUpAnimation(function() {});
        }
    },

    onCanLevelUpEffect() {
        if (!this.node || !this.node.activeInHierarchy) {
            this._buildElementUpdateDirty = true;
            return;
        }

        var userCoin = Game.SUser.Coin();
        for (var buildID in this.dynamicBuilds) {
            if (!Object.prototype.hasOwnProperty.call(this.dynamicBuilds, buildID)) continue;
            var element = this.dynamicBuilds[buildID];
            if (!cc.isValid(element)) continue;
            var mapElementNode = this.getMapElementNode(element);
            if (mapElementNode) {
                mapElementNode.updateElement(userCoin);
            }
        }
    },

    getFirstCanLevelUpBuildContext() {
        
        if (Game.SUserMap.initMapData) {
            Game.SUserMap.initMapData();
        }

        var mapID = Game.SUserVillage.MergeMapId();
        if (mapID == null && Game.SUserVillage.MapId) {
            mapID = Game.SUserVillage.MapId();
        }
        mapID = Number(mapID);
        var metas = Meta.MetaManager.GetMetas(Meta.MetaType.Map);
        if (!metas || !Game.SUserMap.GetBuildActionContext) return null;

        var canActionList = [];
        for (var key in metas) {
            if (!Object.prototype.hasOwnProperty.call(metas, key)) continue;
            var meta = metas[key];
            if (!meta || Number(meta.MapId()) !== mapID) continue;

            var sid = meta.MBId ? meta.MBId() : mapID + "_" + meta.BuildID();
            var context = Game.SUserMap.GetBuildActionContext(sid);
            if (!context || !context.windowName || !context.canAction || context.isLocked || context.isFull) {
                continue;
            }
            canActionList.push(context);
        }

        if (canActionList.length <= 0) return null;
        canActionList.sort(function(a, b) {
            if (a.buildID !== b.buildID) return a.buildID - b.buildID;
            return a.actionLevel - b.actionLevel;
        });
        return canActionList[0];
    },

    openCanLevelUpBuild(callback) {
        var context = this.getFirstCanLevelUpBuildContext();
        if (!context) {
            if (callback) callback(false, null);
            return false;
        }

        this.openBuildAction(context.buildID, callback);
        return true;
    },

    openBuildAction(buildID, callback) {
        var token = (this._openBuildActionToken || 0) + 1;
        this._openBuildActionToken = token;
        this.getOrCreateBuildNode(buildID, function(element) {
            if (this._openBuildActionToken !== token) return;
            if (!cc.isValid(element)) {
                if (callback) callback(false, null);
                return;
            }

            if (!this.mapControlle) {
                this.mapControlle = this.node.getComponent("MapControlle");
            }
            this.lookBuildNode(element);
            var lookDuration = this.mapControlle && this.mapControlle.lookBuildDuration != null
                ? Number(this.mapControlle.lookBuildDuration)
                : 0;
            var openDelay = Math.max(lookDuration || 0, 0) + 0.05;
            this.scheduleOnce(function() {
                if (this._openBuildActionToken !== token || !cc.isValid(element)) return;
                var mapElementNode = this.getMapElementNode(element);
                if (mapElementNode && mapElementNode.showLevelInfo) {
                    mapElementNode.showLevelInfo();
                    if (callback) callback(true, mapElementNode);
                    return;
                }
                if (callback) callback(false, null);
            }.bind(this), openDelay);
        }.bind(this));
    },

    getOrCreateBuildNode(buildID, callback) {
        var element = this.getBuildNode(buildID);
        if (element) {
            if (callback) callback(element);
            return;
        }

        if (!this.buildLayout) {
            this.buildLayout = this.getBuildLayout();
        }
        if (this.buildLayout && this.buildLayout[buildID]) {
            this.createBuildNode(buildID).then(function(node) {
                if (callback) callback(node);
            });
            return;
        }
        if (callback) callback(null);
    },

    lookBuild(buildID) {
        var element = this.getBuildNode(buildID);
        if (element) {
            this.lookBuildNode(element);
            return;
        }

        if (this.buildLayout && this.buildLayout[buildID]) {
            this.createBuildNode(buildID).then(function(node) {
                if (node) {
                    this.lookBuildNode(node);
                }
            }.bind(this));
        }
    },

    lookBuildNode(element) {
        if (!cc.isValid(element)) return;
        element.active = true;
        element.opacity = 255;
        element._mapVisibleState = true;
        element._mapFadeInPlaying = false;
        this.stopBuildFade(element);
        var pos = element.position.clone();
        if (!this.mapControlle) {
            this.mapControlle = this.node.getComponent("MapControlle");
        }
        if (this.mapControlle && this.mapControlle.lookBuild) {
            this.mapControlle.lookBuild(pos);
        }
        this.scheduleOnce(function() {
            this.updateOneBuildVisibility(element);
        }.bind(this), 0);
    },

    getBuildNode(buildID) {
        return this.dynamicBuilds && this.dynamicBuilds[buildID] ? this.dynamicBuilds[buildID] : (this.buildNode ? this.buildNode.getChildByName(buildID + "") : null);
    },

    getMapElementNode(node) {
        if (!cc.isValid(node)) return null;

        var mapElementNode = node.getComponent("MapElementNode");
        if (mapElementNode) {
            return mapElementNode;
        }

        var components = node.getComponents(cc.Component);
        for (var i = 0; i < components.length; i++) {
            var component = components[i];
            if (component && component.initData && component.updateElement && component.showLevelInfo) {
                return component;
            }
        }

        return null;
    },
});
