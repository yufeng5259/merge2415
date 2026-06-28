

export default class DownloadRequest {
    constructor (server) {
        this.callbacks = []
        this.errorCallbacks = []

        this.url = server
        this.useEncrypt = false
    }

    SetCallBack(func) {
        this.callbacks.push(func)
    }

    SetErrorCallBack(func) {
        this.errorCallbacks.push(func)
    }

    SetEncrypt(n) {
        this.useEncrypt = n
    }

    Send() {
        Logs.Debug("DownloadRequest req:", this)

        this.req = new XMLHttpRequest();
        this.req.open('GET', this.url, true)
        this.req.onload = function(e) { 
            e = e || {msg:"unknown"}
            if (this.req.readyState == 4 && (this.req.status >= 200 && this.req.status < 400)) {
                this.okCallback(this.useEncrypt ? encryptCode.simplecode(Base64.decode(this.req.response)) : this.req.response)
            } else {
                this.errorCallbacks.forEach(function(x) {
                    if (x!=null)x(e)
                })
                AppKit.LogEventWrap.logEvent("http_net_fail", {url:this.url, body:JSON.stringify(this.data), header: this.req.getAllResponseHeaders(), readyState:this.req.readyState, code:this.req.status})
            }
        }.bind(this)
        this.req.ontimeout = function(e) {
            this.errorCallbacks.forEach(function(x) {
                if (x!=null)x(e)
            })
            AppKit.LogEventWrap.logEvent("http_net_fail", {url:this.url, body:JSON.stringify(this.data), code:0, msg:"ontimeout"})
        }.bind(this)
        this.req.onerror = function(e) {
            e = e || {code:-1, msg:"unknown"}
            this.errorCallbacks.forEach(function(x) {
                if (x!=null)x(e)
            })
            AppKit.LogEventWrap.logEvent("http_net_fail", {url:this.url, body:JSON.stringify(this.data), header: this.req.getAllResponseHeaders(), code:e.code||-1, msg:"onerror" + e.toString()})
        }.bind(this)
        this.req.send()
    }

    okCallback(res) {
        this.callbacks.forEach(function(x) {
            if (x!=null)x(res)
        })
        return true
    }
}