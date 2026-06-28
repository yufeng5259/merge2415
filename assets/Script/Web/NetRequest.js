
import WebEvent from "./WebEvent";
var i18n = require("i18n")

let md5 = require("md5")

export default class NetRequest {
    constructor (server) {
        this.data = {}
        this.callbacks = []
        this.errorCallbacks = []

        this.url = server
        this.useEncrypt = true
    }

    SetRequestBody(key, body) {
        this.data[key] = body
    }

    SetCallBack(func) {
        this.callbacks.push(func)
    }

    ClearCallBack() {
        this.callbacks = []
    }

    SetErrorCallBack(func) {
        this.errorCallbacks.push(func)
    }

    SetSilence(func) {
        this.silence = func
    }

    SetEncrypt(n) {
        this.useEncrypt = n
    }

    Send() {
        Logs.Debug("NetRequest req:", this)
        if (!this.silence) LoadingWindow.Show()
        if (wxTools.usewx) {
            wx.request({
                url: this.url, 
                data: this.useEncrypt ? JSON.stringify({arr:encryptCode.stringToBytes(encryptCode.simplecode(pako.gzip(JSON.stringify(this.data), {to:"string"})))}) : this.data,
                header: {
                    ["Content-Type"]: this.useEncrypt ? "application/json" : "application/json",
                },
                method: "POST",
                dataType: "json",
                responseType: "arraybuffer",
                success: function(res) {
                    if (!this.silence) LoadingWindow.Hide()
                    this.okCallback(this.useEncrypt ? JSON.parse(pako.ungzip(encryptCode.simplecode(encryptCode.arrayBufferToString(res.data)), {to:"string"})) : res.data)
                }.bind(this),
                fail: function(res) {
                    if (!this.silence) LoadingWindow.Hide()
                    this.errorCallbacks.forEach(function(x) {
                        if (x!=null)x(res)
                    })
                }.bind(this),
            })
        } else {
            this.req = new XMLHttpRequest();
            this.req.responseType = this.useEncrypt ? "arraybuffer" : "json"
            this.req.open('POST', this.url, true)
            this.req.setRequestHeader("Content-Type", this.useEncrypt ? "application/json" : "application/json")

            this.req.onload = function(e) { 
                e = e || {msg:"unknown"}
                if (!this.silence) LoadingWindow.Hide()
                if (this.req.readyState == 4 && (this.req.status >= 200 && this.req.status < 400)) {
                    let res = this.useEncrypt ? JSON.parse(pako.ungzip(encryptCode.simplecode(encryptCode.arrayBufferToString(this.req.response)), {to:"string"})) : this.req.response
                    this.okCallback(res)
                } else {
                    this.errorCallbacks.forEach(function(x) {
                        if (x!=null)x(e)
                    })
                    AppKit.LogEventWrap.logEvent("http_net_fail", {url:this.url, body:JSON.stringify(this.data), header: this.req.getAllResponseHeaders(), readyState:this.req.readyState, code:this.req.status})
                }
            }.bind(this)
            this.req.ontimeout = function(e) {
                if (!this.silence) LoadingWindow.Hide()
                this.errorCallbacks.forEach(function(x) {
                    if (x!=null)x(e)
                })
                AppKit.LogEventWrap.logEvent("http_net_fail", {url:this.url, body:JSON.stringify(this.data), code:0, msg:"ontimeout"})
            }.bind(this)
            this.req.onerror = function(e) {
                e = e || {code:-1, msg:"unknown"}
                if (!this.silence) LoadingWindow.Hide()
                this.errorCallbacks.forEach(function(x) {
                    if (x!=null)x(e)
                })
                AppKit.LogEventWrap.logEvent("http_net_fail", {url:this.url, body:JSON.stringify(this.data), header: this.req.getAllResponseHeaders(), code:e.code||-1, msg:"onerror" + e.toString()})
            }.bind(this)

            this.req.send(this.useEncrypt ? JSON.stringify({arr:encryptCode.stringToBytes(encryptCode.simplecode(pako.gzip(JSON.stringify(this.data), {to:"string"})))}) : JSON.stringify(this.data))
        }
    }

    okCallback(res) {
        this.callbacks.forEach(function(x) {
            if (x!=null)x(res)
        })
        return true
    }
}