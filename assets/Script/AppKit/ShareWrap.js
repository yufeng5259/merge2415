//分享
var ShareWrap = {}

ShareWrap.getBase64 = function (img, withUserAvatar = false) {
    let getBase64Image = function(img,width,height, img2,posx,posy,width2,height2) {//width、height调用时传入具体像素值，控制大小 ,不传则默认图像大小
        var canvas = document.createElement("canvas");
        canvas.width = width ? width : img.width;
        canvas.height = height ? height : img.height;

        var ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        if (img2) ctx.drawImage(img2, posx, posy, width2 || img2.width, height2 || img2.height);
        var dataURL = canvas.toDataURL();
        return dataURL;
    }
    return new Promise(function(resolve, reject) {
        if (img) {
            var image = new Image();
            image.crossOrigin = '';
            image.src = img;
            image.onload =function (){
                if (withUserAvatar) {
                    var image2 = new Image();
                    image2.crossOrigin = '';
                    image2.src = Game.SUser.Avatar();
                    image2.onload =function (){
                        resolve(getBase64Image(image, null, null, image2, 45, 90, 140, 140));//将base64传给done上传处理
                    }
                } else {
                    resolve(getBase64Image(image));//将base64传给done上传处理
                }
            }
        } else {
            reject("no img")
        }
    })
}

ShareWrap.arrayBufferToBase64 = function( raw ) {
    var base64 = '';
    var encodings = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    var bytes = raw;
    var byteLength = bytes.byteLength;
    var byteRemainder = byteLength % 4;
    var mainLength = byteLength - byteRemainder;
    var a, b, c, d;
    var chunk;  
    // Main loop deals with bytes in chunks of 3
    for (var i = 0; i < mainLength; i = i + 4) {
     // Combine the three bytes into a single integer
     chunk = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
     // Use bitmasks to extract 6-bit segments from the triplet
     a = (chunk & 16515072) >> 18; // 16515072 = (2^6 - 1) << 18
     b = (chunk & 258048) >> 12; // 258048 = (2^6 - 1) << 12
     c = (chunk & 4032) >> 6; // 4032 = (2^6 - 1) << 6
     d = chunk & 63; // 63 = 2^6 - 1
     // Convert the raw binary segments to the appropriate ASCII encoding
     base64 += encodings[a] + encodings[b] + encodings[c] + encodings[d];
    }
    // Deal with the remaining bytes and padding
    if (byteRemainder == 1) {
     chunk = bytes[mainLength];
     a = (chunk & 252) >> 2 // 252 = (2^6 - 1) << 2;
     // Set the 4 least significant bits to zero
     b = (chunk & 3) << 4 // 3 = 2^2 - 1;
     base64 += encodings[a] + encodings[b] + '==';
    }
    else if (byteRemainder == 2) {
     chunk = (bytes[mainLength] << 8) | bytes[mainLength + 1];
     a = (chunk & 16128) >> 8 // 16128 = (2^6 - 1) << 8;
     b = (chunk & 1008) >> 4 // 1008 = (2^6 - 1) << 4;
     // Set the 2 least significant bits to zero
     c = (chunk & 15) << 2 // 15 = 2^4 - 1;
     base64 += encodings[a] + encodings[b] + encodings[c] + '=';
    }
    return "data:image/jpeg;base64," + base64;
}

ShareWrap.getScreen = function(rect) {
    var node = new cc.Node();
    node.parent = cc.director.getScene();
    var camera = cc.find("Canvas/SnapCamera").getComponent(cc.Camera)

    // 设置你想要的截图内容的 cullingMask
    camera.cullingMask = 0xffffffff;

    // 新建一个 RenderTexture，并且设置 camera 的 targetTexture 为新建的 RenderTexture，这样 camera 的内容将会渲染到新建的 RenderTexture 中。
    var texture = new cc.RenderTexture();
    var gl = cc.game._renderContext;
    // 如果截图内容中不包含 Mask 组件，可以不用传递第三个参数
    texture.initWithSize(cc.visibleRect.width, cc.visibleRect.height, gl.STENCIL_INDEX8);
    camera.targetTexture = texture;

    // 渲染一次摄像机，即更新一次内容到 RenderTexture 中
    camera.render();

    // 这样我们就能从 RenderTexture 中获取到数据了
    var data = texture.readPixels(null, cc.winSize.width/2+rect.x-rect.width/2, cc.winSize.height/2+rect.y-rect.height/2, rect.width, rect.height);

    var filpYImage = function (data, width, height) {
        // create the data array
        let picData = new Uint8Array(width * height * 4);
        let rowBytes = width * 4;
        for (let row = 0; row < height; row++) {
            let srow = height - 1 - row;
            let start = srow * width * 4;
            let reStart = row * width * 4;
            // save the piexls data
            for (let i = 0; i < rowBytes; i++) {
                picData[reStart + i] = data[start + i];
            }
        }
        return picData;
    }
    if (CC_JSB) {
        let filePath = jsb.fileUtils.getWritablePath() + 'render_to_sprite_image.png';

        data = filpYImage(data, rect.width, rect.height)
        let success = jsb.saveImageData(data, rect.width, rect.height, filePath)
        if (success) {
            return filePath;
        }
        else {
            cc.error("save image data failed!");
        }
        return null
    }

    // 接下来就可以对这些数据进行操作了
    var canvas = document.createElement('canvas');
    var ctx = canvas.getContext('2d');
    var width = rect.width
    var height = rect.height
    canvas.width = width;
    canvas.height = height;

    var rowBytes = width * 4;
    for (let row = 0; row < height; row++) {
        let srow = height - 1 - row;
        let imageData = ctx.createImageData(width, 1);
        let start = srow*width*4;
        for (let i = 0; i < rowBytes; i++) {
            imageData.data[i] = data[start+i];
        }

        ctx.putImageData(imageData, 0, row);
    }

    var dataURL = canvas.toDataURL("image/jpeg");
    return dataURL;
}
ShareWrap.FacebookInvite=function(msg,callback, failcallback = null){
    console.log(msg,'FacebookInvite')
    if (AppKit.SdkManager.IsNative()&&Game.SUser.IsFacebook()){
        AppKit.NativeWrap.call("ShareClass", "FacebookInvite", msg, function(info) {
            if (info.success) {
                if (callback != null) callback()
            } else {
                if (failcallback != null) failcallback()
            }
        })
    }
}
ShareWrap.share = function(title, imageurl, data, callback, source, withUserAvatar = false, failcallback = null) {
    data = data || {}
    data.inviteId = Game.SUser.UserId()
    if (wxTools.usewx) {
        wxTools.ShareCommon({
            title: title,
            imageUrl: wxTools.PathToWxPath(imageurl),
            query: wxTools.QueryObjectToString(data),
        })
        if (callback != null) callback()
    } else if (fbInTools.usefbIn) {
        ShareWrap.getBase64(fbInTools.PathToFBInPath(imageurl), withUserAvatar).then(function(base64Picture){
            //console.log(base64);//处理成功打印在控制台
            FBInstant.shareAsync({
                intent: data.intent || "SHARE",
                image: base64Picture,
                text: title,
                data: data,
            }).then(function(res) {
                if (callback != null) callback()

                AppKit.LogEventWrap.logEvent("ShareDetail", {source:source, result:1})
            }).catch(function() {
                AppKit.LogEventWrap.logEvent("ShareDetail", {source:source, result:0})
                if (failcallback != null) failcallback()
            });
        }).catch(function(err){
            Logs.Warning("getBase64 error", err);//打印异常信息
            if (failcallback != null) failcallback()
        });  
    } else if (AppKit.SdkManager.IsNative()) {
        let obj = {}
        obj.title = title
        if (data.url) obj.url = data.url
        if (imageurl) obj.imagePath = "res/raw-assets/" + imageurl
        AppKit.NativeWrap.call("ShareClass", "ShareObject", obj, function(info) {
            if (info.success) {
                if (callback != null) callback()
            } else {
                if (failcallback != null) failcallback()
            }
        })
    } else {
        Logs.Info("share", title, imageurl, data)
        if (callback != null) callback()
    }
    AppKit.LogEventWrap.logEvent("game_share", {source:source})
    //AppKit.LogEventWrap.logAppAnalytic("share")
}
//rect:{x:center_x, y:center_y, width:width, height:height}
ShareWrap.shareScreen = function(title, rect, data, callback, source, withUserAvatar = false, failcallback = null) {
    data = data || {}
    data.inviteId = Game.SUser.UserId()
    if (wxTools.usewx) {
        let ra = cc.game.canvas.width / cc.winSize.width
        wxTools.ShareCommon({
            title: title,
            imageUrl: cc.game.canvas.toTempFilePathSync({
                x: cc.game.canvas.width / 2 + (rect.x - rect.width/2) * ra,
                y: cc.game.canvas.height / 2 - (rect.y + rect.height/2) * ra,
                width: rect.width * ra,
                height: rect.height * ra,
                destWidth: 500,
                destHeight: 400,
            }),
            query: wxTools.QueryObjectToString(data),
        })
        if (callback != null) callback()
    } else if (fbInTools.usefbIn) {
        FBInstant.shareAsync({
            intent: data.intent || "SHARE",
            image: ShareWrap.getScreen(rect),
            text: title,
            data: data,
        }).then(function() {
            if (callback != null) callback()

            AppKit.LogEventWrap.logEvent("ShareDetail", {source:source, result:1})
        }).catch(function() {
            AppKit.LogEventWrap.logEvent("ShareDetail", {source:source, result:0})
            if (failcallback != null) failcallback()
        });
    } else if (AppKit.SdkManager.IsNative()) {
        if (Game.SUser.IsFacebook()) {
            let obj = {}
            obj.message = title
            obj.title = GameKit.i18n.t("ShareDialogTitle")
            obj.imagePath = ShareWrap.getScreen(rect)
            obj.data = JSON.stringify({inviteId: Game.SUser.UserId()})
            if (data.url) obj.url = data.url
            AppKit.NativeWrap.call("FBSdk", "shareImage", obj, function(info) {
                if (info.success) {
                    if (callback != null) callback()
                } else {
                    if (failcallback != null) failcallback()
                }
            })
        } else {
            let obj = {}
            obj.title = title
            if (data.url) obj.url = data.url
            obj.imagePath = ShareWrap.getScreen(rect)
            AppKit.NativeWrap.call("ShareClass", "ShareObject", obj, function(info) {
                if (info.success) {
                    if (callback != null) callback()
                } else {
                    if (failcallback != null) failcallback()
                }
            })
        }
    } else {
        console.log(ShareWrap.getScreen(rect))
        Logs.Info("share", title, rect, data)
        if (callback != null) callback()
    }
    AppKit.LogEventWrap.logEvent("game_share", {source:source})
    //AppKit.LogEventWrap.logAppAnalytic("share")
}

ShareWrap.inviteNew = function(title, imageurl, data, callback, source, withUserAvatar = false, failcallback = null) {
    data = data || {}
    data.inviteId = Game.SUser.UserId()
    
    if (wxTools.usewx) {
        ShareWrap.share(title, imageurl, data, callback, source, withUserAvatar, failcallback)
    } else if (fbInTools.usefbIn) {
        var _inviteNew = function() {
            Logs.Log("after context", FBInstant.context.getID());
            AppKit.ShareWrap.getBase64(fbInTools.PathToFBInPath(imageurl), withUserAvatar)
            .then(function(base64Picture){
                //console.log(base64Picture);//处理成功打印在控制台
                FBInstant.updateAsync({
                    action: 'CUSTOM',
                    template: source || "play_turn",
                    image: base64Picture,
                    text: title,
                    data: data,
                    //strategy: 'IMMEDIATE',
                    notification: 'PUSH',
                }).then(function() {
                    Logs.Info("Invite Over")
                })
                .catch(function(e) {
                    Logs.Warning("ShareWrap.inviteNew3", e)
                });
                if (callback != null) callback()
            })
            .catch(function(e) {
                Logs.Warning("ShareWrap.inviteNew2", e)
                if (failcallback != null) failcallback()
            })

            AppKit.LogEventWrap.logEvent("ChooseDetail", {source:source, result:1})
        }
        FBInstant.context.chooseAsync({ filters:['NEW_PLAYERS_ONLY'] })
        .then(function() {
            _inviteNew()
        })
        .catch(function(e) {
            if (e.code === "SAME_CONTEXT") {
                _inviteNew()
            } else if(e.code === "USER_INPUT") {
                AppKit.LogEventWrap.logEvent("ChooseDetail", {source:source, result:0})
                if (failcallback != null) failcallback()
            } else {
                Logs.Warning("ShareWrap.inviteNew1", e)
                AppKit.LogEventWrap.logEvent("ChooseDetail", {source:source, result:0})
                if (failcallback != null) failcallback()
            }
        });
    } else if (AppKit.SdkManager.IsNative()) {
        if (Game.SUser.IsFacebook() && false) {
            let obj = {}
            obj.message = title
            obj.title = GameKit.i18n.t("ShareInviteDialogTitle")
            obj.data = JSON.stringify({inviteId: Game.SUser.UserId()})
            AppKit.NativeWrap.call("FBSdk", "shareInvite", obj, function(info) {
                if (info.success) {
                    if (callback != null) callback()
                } else {
                    if (failcallback != null) failcallback()
                }
            })
        } else {
            ShareWrap.share(title, imageurl, data, callback, source, withUserAvatar, failcallback)
        }
    } else {
        if (callback != null) callback()
    }
}

ShareWrap.chooseOne = function(id, title, imageurl, data, callback, source, withUserAvatar = false, failcallback = null) {
    data = data || {}
    data.inviteId = Game.SUser.UserId()
    
    if (wxTools.usewx) {
        //ShareWrap.share(null, title, imageurl, data, callback, source)
        if (callback != null) callback()
    } else if (fbInTools.usefbIn) {
        LoadingWindow.Show()
        var __chooseOne = function(cName, cPhoto) {
            AppKit.ShareWrap.getBase64(fbInTools.PathToFBInPath(imageurl), withUserAvatar)
            .then(function(base64Picture){
                FBInstant.updateAsync({
                    action: 'CUSTOM',
                    template: source || "play_turn",
                    image: base64Picture,
                    text: title,
                    data: data,
                    //strategy: 'IMMEDIATE',
                    notification: 'PUSH',
                }).then(function() {
                    Logs.Info("Choose Over")
                })
                .catch(function(e) {
                    Logs.Warning("ShareWrap.chooseOne3", e)
                });
                if (callback != null) callback()
            })
            .catch(function(e) {
                Logs.Warning("ShareWrap.chooseOne2", e)
                LoadingWindow.Hide()
                if (failcallback != null) failcallback()
            })
        }
        var _chooseOne = function() {
            Logs.Log("after context", FBInstant.context.getID());
            FBInstant.context.getPlayersAsync()
            .then(function(players) {
                let findOne = false
                for (let i = 0; i < players.length; i++) {
                    if (players[i].getID() == id) {
                        let cName = players[i].getName()
                        let cPhoto = players[i].getPhoto()
                        __chooseOne(cName, cPhoto)
                        findOne = true
                        break
                    }
                }
                if (!findOne) {
                    __chooseOne(null, null)
                }
            })
            .catch(e => {
                LoadingWindow.Hide()
                if (failcallback != null) failcallback()
            })
            AppKit.LogEventWrap.logEvent("CreateDetail", {source:source, result:1})
        }
        FBInstant.context.createAsync(id)
        .then(function() {
            _chooseOne()
        })
        .catch(function(e) {
            if (e.code === "SAME_CONTEXT") {
                _chooseOne()
            } else if(e.code === "USER_INPUT") {
                AppKit.LogEventWrap.logEvent("CreateDetail", {source:source, result:0})
                LoadingWindow.Hide()
                if (failcallback != null) failcallback()
            } else {
                Logs.Warning("ShareWrap.chooseOne1", e)
                AppKit.LogEventWrap.logEvent("CreateDetail", {source:source, result:0})
                LoadingWindow.Hide()
                if (failcallback != null) failcallback()
            }
        });
    } else if (AppKit.SdkManager.IsNative()) {
        if (Game.SUser.IsFacebook() && false) {
            let obj = {}
            obj.message = title
            obj.title = GameKit.i18n.t("ShareChooseDialogTitle")
            obj.data = JSON.stringify({inviteId: Game.SUser.UserId()})
            if (typeof id == "string") id = [id]
            obj.ids = id
            AppKit.NativeWrap.call("FBSdk", "sharePlayers", obj, function(info) {
                if (info.success) {
                    if (callback != null) callback()
                } else {
                    if (failcallback != null) failcallback()
                }
            })
        } else {
            if (callback != null) callback()
        }
    } else {
        if (callback != null) callback()
    }
}

ShareWrap.shareFbUrl = function(url, source, callback, failcallback) {
    AppKit.NativeWrap.call("FBSdk", "share", {url: url}, function(info) {
        if (info.success) {
            if (callback != null) callback()
        } else {
            if (failcallback != null) failcallback()
        }
    })
    AppKit.LogEventWrap.logEvent("game_share", {source:source})
    //AppKit.LogEventWrap.logAppAnalytic("share")
}

export default ShareWrap