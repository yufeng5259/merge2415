
cc.Class({
    extends: cc.Component,

    properties: {
        _updating: false,
        _canRetry: false,
        _storagePath: ''
    },

    SetCallBack(func) {
        this.overCallback = func
    },
    SetUpdatingCallBack(func) {
        this.updatingCallback = func
    },
    SetErrorCallBack(func) {
        this.errorCallback = func
    },
    CallOver() {
        if (this.overCallback) this.overCallback()
    },
    CallUpdating(n) {
        if (this.updatingCallback) this.updatingCallback(n)
    },
    CallError(e) {
        if (this.errorCallback) this.errorCallback(e)
    },

    checkUpdate: function (rversion, func, ndunc, errfunc) {
        this.rversion = rversion
        if (!AppKit.SdkManager.IsNative()) {
            return;
        }
        this.SetCallBack(func)
        this.SetUpdatingCallBack(ndunc)
        this.SetErrorCallBack(errfunc)
        
        if (!this._am) {
            this.hotUpdate()
            return
        }
        
        if (this._updating) {
            Logs.Log('Checking or uping ...');
            return;
        }
        if (this._am.getState() === jsb.AssetsManager.State.UNINITED) {
            this._am.loadLocalManifest("./project.manifest");
        }
        if (!this._am.getLocalManifest() || !this._am.getLocalManifest().isLoaded()) {
            Logs.Log('Failed to load local manifest ...');
            this.CallOver()
            return;
        }

        let localVersion = this._am.getLocalManifest().getVersion();
        if (GameKit.StringUtil.VersionOver(rversion, localVersion) <= 0) {
            Logs.Log("Already latest by rversion.");
            this.CallOver()
            return
        }

        this._am.setEventCallback(this.checkCb.bind(this));

        this._am.checkUpdate();
        this._updating = true;
    },
    checkCb: function (event) {
        //cc.log('Code: ' + event.getEventCode());
        switch (event.getEventCode())
        {
            case jsb.EventAssetsManager.ERROR_NO_LOCAL_MANIFEST:
                Logs.Log("No local manifest file found, up skipped.");
                this.CallOver()
                break;
            case jsb.EventAssetsManager.ERROR_DOWNLOAD_MANIFEST:
            case jsb.EventAssetsManager.ERROR_PARSE_MANIFEST:
                Logs.Log("Fail to download manifest file, up skipped.");
                this.CallError("Fail to download manifest file, up skipped.")
                break;
            case jsb.EventAssetsManager.ALREADY_UP_TO_DATE:
                Logs.Log("Already latest.");
                this.CallOver()
                break;
            case jsb.EventAssetsManager.NEW_VERSION_FOUND:
                Logs.Log('New up found, please try.');
                this._am.setEventCallback(null);
                this._checkListener = null;
                this._updating = false;
                this.hotUpdate()
                this.CallUpdating(-1)
                return;
            default:
                return;
        }
        
        this._am.setEventCallback(null);
        this._checkListener = null;
        this._updating = false;
    },

    hotUpdate: function () {
        if (!this._am) {
            this.CallOver()
            return
        }
        if (!this._updating) {
            this._am.setEventCallback(this.updateCb.bind(this));

            if (this._am.getState() === jsb.AssetsManager.State.UNINITED) {
                this._am.loadLocalManifest("./project.manifest");
            }

            this._failCount = 0;
            this._am.update();
            this._updating = true;
        }
    },
    updateCb: function (event) {
        var needRestart = false;
        var failed = false;
        switch (event.getEventCode())
        {
            case jsb.EventAssetsManager.ERROR_NO_LOCAL_MANIFEST:
                Logs.Log('No local manifest file found, up skipped.');
                failed = 'No local manifest file found, up skipped.';
                break;
            case jsb.EventAssetsManager.UPDATE_PROGRESSION:
                //this.panel.byteProgress.progress = event.getPercent();
                //this.panel.fileProgress.progress = event.getPercentByFile();

                //this.panel.fileLabel.string = event.getDownloadedFiles() + ' / ' + event.getTotalFiles();
                //this.panel.byteLabel.string = event.getDownloadedBytes() + ' / ' + event.getTotalBytes();

                this.CallUpdating(event.getDownloadedBytes() / event.getTotalBytes())

                var msg = event.getMessage();
                if (msg) {
                    //Logs.Log('Updated file: ' + msg);
                    // cc.log(event.getPercent()/100 + '% : ' + msg);
                }
                break;
            case jsb.EventAssetsManager.ERROR_DOWNLOAD_MANIFEST:
            case jsb.EventAssetsManager.ERROR_PARSE_MANIFEST:
                Logs.Log('Fail to download manifest file, skipped.');
                failed = 'Fail to download manifest file, skipped.';
                break;
            case jsb.EventAssetsManager.ALREADY_UP_TO_DATE:
                Logs.Log('Already latest.');
                failed = true;
                break;
            case jsb.EventAssetsManager.UPDATE_FINISHED:
                Logs.Log('up finished. ' + event.getMessage());
                needRestart = true;
                break;
            case jsb.EventAssetsManager.UPDATE_FAILED:
                Logs.Log('up failed. ' + event.getMessage());
                this._updating = false;
                this._canRetry = true;
                DialogWindow.Show(GameKit.i18n.t("AppHotUpdateFail"), () => {this.retry()}, () => {AppMain.RestartApp()})
                break;
            case jsb.EventAssetsManager.ERROR_UPDATING:
                Logs.Log('Asset u error: ' + event.getAssetId() + ', ' + event.getMessage());
                break;
            case jsb.EventAssetsManager.ERROR_DECOMPRESS:
                Logs.Log(event.getMessage());
                break;
            default:
                break;
        }

        if (failed) {
            this._am.setEventCallback(null);
            this._updateListener = null;
            this._updating = false;
            if (failed === true) {
                this.CallOver()
            } else {
                this.CallError(failed)
            }
        }

        if (needRestart) {
            this._am.setEventCallback(null);
            this._updateListener = null;
            var newPaths = this._am.getLocalManifest().getSearchPaths();
            cc.sys.localStorage.setItem('HotUpdateSearchPath', newPaths);
            cc.sys.localStorage.setItem('HotUpdateVersion', this.rversion);
            jsb.fileUtils.addSearchPath(newPaths, true);

            AppMain.RestartApp();
        }
    },
    
    retry: function () {
        if (!this._updating && this._canRetry) {
            this._canRetry = false;
            
            Logs.Log('Retry failed Assets...');
            this._am.downloadFailedAssets();
        }
    },

    
    show: function () {
        if (this.updateUI.active === false) {
            this.updateUI.active = true;
        }
    },

    // use this for initialization
    onLoad: function () {
        
        // Hot update is only available in Native build
        if (!AppKit.SdkManager.IsNative()) {
            return;
        }

        this._storagePath = ((jsb.fileUtils ? jsb.fileUtils.getWritablePath() : '/') + 'hot_res');

        /*let version = AppKit.NativeWrap.getVersion()
        let lastVersion = GameKit.PlayerPrefs.GetString("LAST_APP_VERSION", version)
        if (GameKit.StringUtil.VersionOver(version, lastVersion) > 0) {
            jsb.fileUtils.removeDirectory(this._storagePath)
        }
        GameKit.PlayerPrefs.SetString("LAST_APP_VERSION", version)*/
        //cc.log('Storage path for remote asset : ' + this._storagePath);

        // Init with empty manifest url for testing custom manifest
        this._am = new jsb.AssetsManager('./project.manifest', this._storagePath, GameKit.StringUtil.VersionOver);

        // Setup the verification callback, but we don't have md5 check function yet, so only print some message
        // Return true if the verification passed, otherwise return false
        this._am.setVerifyCallback(function (path, asset) {
            return true;
        });

        Logs.Log('up is ready, please check or directly u.');

        if (cc.sys.os === cc.sys.OS_ANDROID) {
            // Some Android device may slow down the download process when concurrent tasks is too much.
            // The value may not be accurate, please do more test and find what's most suitable for your game.
            this._am.setMaxConcurrentTask(2);
            Logs.Log("Max concurrent tasks count have been limited to 2");
        }
    },

    onDestroy: function () {
        if (this._updateListener) {
            this._am.setEventCallback(null);
            this._updateListener = null;
        }
    }
});
