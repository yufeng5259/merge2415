var OpeningVideoWindow = cce.Window({

    statics: {
        windowPath: "Common/OpeningVideoWindow",
    },

    properties: {
        videoPlayer: cc.VideoPlayer,
        btnSkip: cc.Node,
        fallbackTimeout: 15,
        pauseGameAudio: {
            default: true,
        },
        muteOnWeb: {
            default: true,
        },
    },

    onShow(showParams) {
        showParams = showParams || {}
        this.finishCallback = showParams.finishCallback
        this.finished = false
        this.timeoutId = null
        this.gameAudioPaused = false
        this.started = false
        this.pollElapsed = 0
        this.hiddenVideoBlockers = []
        this.cameraStates = []

        this.pauseAudio()

        if (this.btnSkip) {
            this.btnSkip.active = true
            this.btnSkip.on(cc.Node.EventType.TOUCH_END, this.skip, this)
        }

        if (!this.videoPlayer) {
            Logs.Error("OpeningVideoWindow missing videoPlayer")
            this.finish(false)
            return
        }

        this.prepareVideoPlayer()
        this.enterVideoSceneMode()
        this.bindVideoEvents()

        try {
            this.videoPlayer.play()
            this.onVideoStarted()
            AppKit.LogEventWrap.logEvent("LoadDetail", {phase:"openingVideo"})
        } catch (e) {
            Logs.Error("OpeningVideoWindow play error", e)
            this.finish(false)
        }

        GameKit.BackKeyManager.registerBackEvent(this.skip.bind(this))
    },

    pauseAudio() {
        if (!this.pauseGameAudio || !cc.audioEngine || !cc.audioEngine.pauseAll) return

        try {
            cc.audioEngine.pauseAll()
            this.gameAudioPaused = true
        } catch (e) {
            this.gameAudioPaused = false
        }
    },

    resumeAudio() {
        if (!this.gameAudioPaused || !cc.audioEngine || !cc.audioEngine.resumeAll) return

        try {
            cc.audioEngine.resumeAll()
        } catch (e) {}
        this.gameAudioPaused = false
    },

    prepareVideoPlayer() {
        var node = this.videoPlayer.node
        var size = UIRoot.instance && UIRoot.instance.winSize ? UIRoot.instance.winSize : cc.winSize

        node.active = true
        node.width = size.width
        node.height = size.height
        node.x = 0
        node.y = 0

        this.node.width = size.width
        this.node.height = size.height

        // Prefab fullscreen can hide sizing problems and behaves differently
        // between web preview and native. Keep it as an in-window video layer.
        this.videoPlayer.isFullscreen = false
        this.videoPlayer.stayOnBottom = true
        this.videoPlayer.keepAspectRatio = true

        if (!cc.sys.isNative && this.muteOnWeb) {
            this.videoPlayer.mute = true
        }
    },

    enterVideoSceneMode() {
        this.hideVideoBlockers()
        this.makeCamerasTransparent()
    },

    leaveVideoSceneMode() {
        this.restoreCameras()
        this.restoreVideoBlockers()
    },

    hideVideoBlockers() {
        var nodes = []

        if (GamePlay.instance && GamePlay.instance.node) nodes.push(GamePlay.instance.node)
        if (UIRoot.instance) {
            if (UIRoot.instance.loadingWindow) nodes.push(UIRoot.instance.loadingWindow)
            if (UIRoot.instance.cantClick && UIRoot.instance.cantClick.node) nodes.push(UIRoot.instance.cantClick.node)
            if (UIRoot.instance.bl_top) nodes.push(UIRoot.instance.bl_top)
            if (UIRoot.instance.bl_bottom) nodes.push(UIRoot.instance.bl_bottom)
            if (UIRoot.instance.bl_left) nodes.push(UIRoot.instance.bl_left)
            if (UIRoot.instance.bl_right) nodes.push(UIRoot.instance.bl_right)
        }

        for (var i = 0; i < nodes.length; i++) {
            var node = nodes[i]
            if (!node || node === this.node || !cc.isValid(node)) continue
            this.hiddenVideoBlockers.push({
                node: node,
                active: node.active,
            })
            node.active = false
        }
    },

    restoreVideoBlockers() {
        for (var i = 0; i < this.hiddenVideoBlockers.length; i++) {
            var item = this.hiddenVideoBlockers[i]
            if (item.node && cc.isValid(item.node)) item.node.active = item.active
        }
        this.hiddenVideoBlockers = []
    },

    makeCamerasTransparent() {
        if (!UIRoot.instance || !UIRoot.instance.node) return

        var cameras = UIRoot.instance.node.getComponentsInChildren(cc.Camera)
        for (var i = 0; i < cameras.length; i++) {
            var camera = cameras[i]
            this.cameraStates.push({
                camera: camera,
                clearFlags: camera.clearFlags,
                backgroundColor: camera.backgroundColor ? camera.backgroundColor.clone() : null,
            })

            camera.clearFlags = 0
            if (camera.backgroundColor) camera.backgroundColor = new cc.Color(0, 0, 0, 0)
        }
    },

    restoreCameras() {
        for (var i = 0; i < this.cameraStates.length; i++) {
            var item = this.cameraStates[i]
            if (!item.camera || !cc.isValid(item.camera.node)) continue
            item.camera.clearFlags = item.clearFlags
            if (item.backgroundColor) item.camera.backgroundColor = item.backgroundColor
        }
        this.cameraStates = []
    },

    bindVideoEvents() {
        if (!this.videoPlayer || !this.videoPlayer.node || !cc.VideoPlayer || !cc.VideoPlayer.EventType) return

        var eventType = cc.VideoPlayer.EventType
        if (eventType.READY_TO_PLAY) this.videoPlayer.node.on(eventType.READY_TO_PLAY, this.onVideoStarted, this)
        if (eventType.META_LOADED) this.videoPlayer.node.on(eventType.META_LOADED, this.onVideoStarted, this)
        if (eventType.PLAYING) this.videoPlayer.node.on(eventType.PLAYING, this.onVideoStarted, this)
        if (eventType.COMPLETED) this.videoPlayer.node.on(eventType.COMPLETED, this.onVideoCompleted, this)
        if (eventType.STOPPED) this.videoPlayer.node.on(eventType.STOPPED, this.finish, this)
        if (eventType.ERROR) this.videoPlayer.node.on(eventType.ERROR, this.onVideoError, this)
    },

    unbindVideoEvents() {
        if (!this.videoPlayer || !this.videoPlayer.node || !cc.VideoPlayer || !cc.VideoPlayer.EventType) return

        var eventType = cc.VideoPlayer.EventType
        if (eventType.READY_TO_PLAY) this.videoPlayer.node.off(eventType.READY_TO_PLAY, this.onVideoStarted, this)
        if (eventType.META_LOADED) this.videoPlayer.node.off(eventType.META_LOADED, this.onVideoStarted, this)
        if (eventType.PLAYING) this.videoPlayer.node.off(eventType.PLAYING, this.onVideoStarted, this)
        if (eventType.COMPLETED) this.videoPlayer.node.off(eventType.COMPLETED, this.onVideoCompleted, this)
        if (eventType.STOPPED) this.videoPlayer.node.off(eventType.STOPPED, this.finish, this)
        if (eventType.ERROR) this.videoPlayer.node.off(eventType.ERROR, this.onVideoError, this)
    },

    onVideoStarted() {
        if (this.finished) return
        this.started = true
        if (this.timeoutId) {
            clearTimeout(this.timeoutId)
            this.timeoutId = null
        }
    },

    onVideoError(event) {
        Logs.Error("OpeningVideoWindow video error", event)
        this.finish(false)
    },

    onVideoCompleted() {
        this.freezeAtLastFrame()
        this.finish()
    },

    update(dt) {
        if (this.finished || !this.started || !this.videoPlayer) return

        this.pollElapsed += dt
        if (this.pollElapsed < 0.2) return
        this.pollElapsed = 0

        if (this.isVideoEnded()) {
            this.finish()
        }
    },

    isVideoEnded() {
        if (!this.videoPlayer) return false

        var duration = this.getVideoDuration()
        var currentTime = this.getVideoCurrentTime()
        if (duration > 0 && currentTime >= Math.max(0, duration - 0.5)) {
            this.freezeAtLastFrame()
            return true
        }

        var videoElement = this.getWebVideoElement()
        if (videoElement && videoElement.ended) {
            this.freezeAtLastFrame()
            return true
        }

        return false
    },

    getVideoDuration() {
        try {
            if (this.videoPlayer.getDuration) return Number(this.videoPlayer.getDuration()) || 0
        } catch (e) {}

        try {
            if (this.videoPlayer.duration) return Number(this.videoPlayer.duration) || 0
        } catch (e) {}

        var videoElement = this.getWebVideoElement()
        if (videoElement && videoElement.duration) return Number(videoElement.duration) || 0

        return 0
    },

    getVideoCurrentTime() {
        try {
            if (this.videoPlayer.getCurrentTime) return Number(this.videoPlayer.getCurrentTime()) || 0
        } catch (e) {}

        try {
            if (typeof this.videoPlayer.currentTime === "number") return this.videoPlayer.currentTime
        } catch (e) {}

        var videoElement = this.getWebVideoElement()
        if (videoElement && typeof videoElement.currentTime === "number") return videoElement.currentTime

        return 0
    },

    getWebVideoElement() {
        if (!this.videoPlayer || !this.videoPlayer._impl) return null
        return this.videoPlayer._impl._video || this.videoPlayer._impl.video || null
    },

    freezeAtLastFrame() {
        var duration = this.getVideoDuration()
        if (duration <= 0 || !this.videoPlayer) return

        var lastFrameTime = Math.max(0, duration - 0.1)

        try {
            if (this.videoPlayer.pause) this.videoPlayer.pause()
        } catch (e) {}

        try {
            if (this.videoPlayer.seekTo) this.videoPlayer.seekTo(lastFrameTime)
        } catch (e) {}

        var videoElement = this.getWebVideoElement()
        if (videoElement) {
            try {
                videoElement.pause()
                videoElement.currentTime = lastFrameTime
            } catch (e) {}
        }
    },

    skip() {
        AppKit.LogEventWrap.logEvent("LoadDetail", {phase:"openingVideoSkip"})
        this.finish()
    },

    finish(markCompleted) {
        if (this.finished) return
        this.finished = true

        if (this.timeoutId) {
            clearTimeout(this.timeoutId)
            this.timeoutId = null
        }

        var finishCallback = this.finishCallback
        this.finishCallback = null
        this.scheduleOnce(function() {
            this.close()
            if (finishCallback) finishCallback(markCompleted !== false)
        }.bind(this), 0)
    },

    onClose() {
        if (this.timeoutId) {
            clearTimeout(this.timeoutId)
            this.timeoutId = null
        }

        if (this.btnSkip) {
            this.btnSkip.off(cc.Node.EventType.TOUCH_END, this.skip, this)
        }

        this.unbindVideoEvents()
        this.leaveVideoSceneMode()
        this.resumeAudio()
        GameKit.BackKeyManager.unregisterBackEvent()
    },
});

module.exports = OpeningVideoWindow
