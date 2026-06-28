//求两个vec2的距离 （cocos2.0中cc.pDistance被移除）
cce.pDistance = function(p1, p2) {
    return p1.sub(p2).mag()
}

cce.Window = function(p) {
    p = p || {}
    p.extends = require("UIWindow")
    return cc.Class(p)
}

//cc.resources.load
cce.DepList = {}
cce.loading = 0
cce.loadRes = function(resName, type, cb, onProgress = undefined) {
    cce.loading++

    var CARD_ROOT = "Card/"
    var DEFAULT_CARD_RES = "Playing cards"
    var CARD_UI_DIRS = {
        atlas: true,
        Change: true,
        chest: true,
        chestOpen: true,
        common: true,
        raw: true,
        subject: true,
    }

    var getCardContentInfo = function() {
        if (!resName || resName.indexOf(CARD_ROOT) !== 0) return null

        var cardPath = resName.substring(CARD_ROOT.length)
        var slashIndex = cardPath.indexOf("/")
        if (slashIndex < 0) return null

        var firstDir = cardPath.substring(0, slashIndex)
        if (CARD_UI_DIRS[firstDir]) return null

        return {
            bundlePath: cardPath,
            defaultResourcesPath: firstDir === DEFAULT_CARD_RES ? "res/" + resName : null,
        }
    }

    var cardContentInfo = getCardContentInfo()

    var finishError = function(err, message) {
        cce.loading--
        if (cb) cb(err || new Error(message), null)
    }

    var handleResourceLoaded = function(err, res, bundle, loadResName) {
        if (err) AppKit.LogEventWrap.logEvent("http_res_fail", {res:resName, code:err.name, msg:err.message})
        if ((err || !res) && !CC_DEV) {
            cce.loading--
            console.log("cce.loadRes-Error:", resName)
            if (cb) cb(err, res)
            return
        }

        if (res) {
            res._resName = resName
            res._loadResName = loadResName || resName
            if (bundle) {
                let asset = bundle.get(loadResName || resName)
                if (asset) {
                    let deps = cc.assetManager.dependUtil.getDepsRecursively(asset._uuid)
                    deps.forEach(x => {
                        cce.DepList[x] = cce.DepList[x] || 0
                        cce.DepList[x]++
                    })
                }
            }
        }

        cce.loading--
        if (cb) cb(err, res)
    }

    var loadFromResources = function(loadResName, onMiss) {
        var resourcesCallback = function(err, res) {
            if (!err && res) {
                handleResourceLoaded(err, res, cc.resources, loadResName)
            } else {
                onMiss ? onMiss(err) : finishError(err, "resource not found in resources")
            }
        }

        try {
            if (onProgress) {
                cc.resources.load(loadResName, type, onProgress, resourcesCallback)
            } else {
                cc.resources.load(loadResName, type, resourcesCallback)
            }
        } catch (error) {
            console.error("load from resources failed:", error)
            onMiss ? onMiss(error) : finishError(error, "resources load failed")
        }
    }

    var loadFromBundle = function(bundleName, loadResName, onMiss) {
        var runLoad = function(bundle) {
            var bundleCallback = function(err, res) {
                if (!err && res) {
                    handleResourceLoaded(err, res, bundle, loadResName)
                } else {
                    onMiss ? onMiss(err) : finishError(err, "resource not found in " + bundleName + " bundle")
                }
            }

            try {
                if (onProgress) {
                    bundle.load(loadResName, type, onProgress, bundleCallback)
                } else {
                    bundle.load(loadResName, type, bundleCallback)
                }
            } catch (error) {
                console.error("load from " + bundleName + " bundle failed:", error)
                onMiss ? onMiss(error) : finishError(error, bundleName + " bundle load failed")
            }
        }

        var bundle = cc.assetManager.getBundle(bundleName)
        if (bundle) {
            runLoad(bundle)
            return
        }

        cc.assetManager.loadBundle(bundleName, function(err, loadedBundle) {
            if (err || !loadedBundle) {
                onMiss ? onMiss(err) : finishError(err, bundleName + " bundle load failed")
                return
            }
            runLoad(loadedBundle)
        })
    }

    var loadFromTextureBundle = function() {
        loadFromBundle("Texture", resName, null)
    }

    var loadFromFallbacks = function() {
        if (cardContentInfo && cardContentInfo.defaultResourcesPath) {
            loadFromResources(cardContentInfo.defaultResourcesPath, loadFromTextureBundle)
            return
        }

        if (cardContentInfo) {
            loadFromBundle("Card", cardContentInfo.bundlePath, loadFromTextureBundle)
            return
        }

        loadFromTextureBundle()
    }

    loadFromResources(resName, loadFromFallbacks)
}
cce.releaseRes = function(resName, type) {
    if (!resName) return
    var _exe = function() {
        let asset = cc.resources.get(resName);
        let depHaveIds = []
        if(asset){
            let deps = cc.assetManager.dependUtil.getDepsRecursively(asset._uuid);
        
            deps.forEach(x => {
                if (cce.DepList[x]) {
                    cce.DepList[x]--
                }
                if (cce.DepList[x]) depHaveIds.push(x)
            })
            
            depHaveIds.forEach(x => {
                deps.remove(x)
            })
            cc.assetManager.releaseAsset(deps)
        }
        if (depHaveIds.length > 0) return
        cc.resources.release(resName, type)
    }
    var exe = function() {
        setTimeout(() => {
            if (cce.loading) {
                exe()
            } else {
                _exe()
            }
        }, 100)
    }
    exe()
}
cce.releaseSpriteFrame = function(sprite, res) {
    if (!sprite || !sprite.spriteFrame) return
    if (res && sprite.spriteFrame._resName == res._resName) return
    let _orn = sprite.spriteFrame._loadResName || sprite.spriteFrame._resName
    if (_orn) {
        sprite.spriteFrame = null
        cce.releaseRes(_orn, cc.SpriteFrame)
    }
}

//cc.loader.load
let md5 = require("md5")
cce.loaderLoad = function(res, cb, nologerror) {
    let url = res.url
    if (CC_JSB && AppKit.SdkManager.IsNative()) {
        let localUrl = jsb.fileUtils.getWritablePath() + "temp_res/" + md5.b64_md5(url) + "." + res.type;

        var loadImg = function() {
            let tex = new cc.RenderTexture()
            let img = new Image()
            function loadCallback () {
                img.removeEventListener('load', loadCallback);
                img.removeEventListener('error', errorCallback);
    
                tex.initWithElement(img)
                tex._rawUrl = url
                if (cb) cb(null, tex)
            }
            function errorCallback (e) {
                img.removeEventListener('load', loadCallback);
                img.removeEventListener('error', errorCallback);
    
                Logs.Error("img src error", url, localUrl)
                if (cb) cb(e||"src error " + url)
            }
    
            img.addEventListener('load', loadCallback);
            img.addEventListener('error', errorCallback);
            img.src = localUrl;
        }
        if (jsb.fileUtils.isFileExist(localUrl)) {
            loadImg()
            return
        }

        if (!jsb.fileUtils.isDirectoryExist(jsb.fileUtils.getWritablePath() + "temp_res")) {
            jsb.fileUtils.createDirectory(jsb.fileUtils.getWritablePath() + "temp_res")
        }
        let req = new XMLHttpRequest();
        req.open('GET', url, true)
        req.responseType = "arraybuffer"
        req.onload = function(e) { 
            e = e || {msg:"unknown"}
            if (req.readyState == 4 && (req.status >= 200 && req.status < 400)) {
                let buffer = req.response;
                let dataview = new DataView(buffer);
                let ints = new Uint8Array(buffer.byteLength);
                for (let i = 0; i < ints.length; i++) {
                    ints[i] = dataview.getUint8(i);
                }

                jsb.fileUtils.writeDataToFile(ints, localUrl)
                loadImg()
            } else {
                if (!nologerror) AppKit.LogEventWrap.logEvent("http_res_fail", {res:JSON.stringify(res), readyState:req.readyState, code:req.status, msg:(e.toString())})
                if (cb) cb(e)
            }
        }
        req.ontimeout = function(e) {
            e = e || {code:0, msg:"unknown"}
            if (e && !nologerror) AppKit.LogEventWrap.logEvent("http_res_fail", {res:JSON.stringify(res), code:e.code||0, msg:"ontimeout" + (e.toString())})
            if (cb) cb(e)
        }
        req.onerror = function(e) {
            e = e || {code:-1, msg:"unknown"}
            if (e && !nologerror) AppKit.LogEventWrap.logEvent("http_res_fail", {res:JSON.stringify(res), code:e.code||-1, msg:"onerror" + (e.toString())})
            if (cb) cb(e)
        }
        req.send()
    } else {
        // Non-JSB: for external images, prefer Image -> RenderTexture.
        // This avoids cases where assetManager.loadAny on some jpg URLs
        // returns an incompletely-initialized texture (SpriteFrame ends up with _texture == null).
        if (url && typeof url === 'string' && url.startsWith("http")) {
            let img = new Image()
            let tex = new cc.RenderTexture()

            function loadCallback() {
                img.removeEventListener('load', loadCallback);
                img.removeEventListener('error', errorCallback);
                try {
                    tex.initWithElement(img)
                    tex._rawUrl = url
                    if (cb) cb(null, tex)
                } catch (e) {
                    if (cb) cb(e)
                }
            }

            function errorCallback(e) {
                img.removeEventListener('load', loadCallback);
                img.removeEventListener('error', errorCallback);
                if (cb) cb(e || ("src load error " + url))
            }

            // Best-effort: avoid CORS blocking of pixel operations.
            try { img.crossOrigin = "anonymous" } catch (e) {}

            img.addEventListener('load', loadCallback)
            img.addEventListener('error', errorCallback)
            img.src = url
            return
        }

        cc.assetManager.loadAny(res, (err, tex) => {
            if (!err && tex) {
                tex._rawUrl = url
            }
            console.log(res,"cce.loaderLoad-callback:",tex);
            if (cb) cb(err, tex)
        })
    }
}
