
cc.Class({
    extends: cc.Component,

    properties: {
        loading: cc.Node,
    },

    update (dt) {
        this.loadingTime += dt
        if (this.loadingTime >= 1 && !this.loading.active) {
            if (UIRoot.instance.currentWindowName != "LoginWindow" && !this.noloading) this.loading.active = true
        }
    },

    onEnable() {
        this.loadingTime = 0
        this.loading.active = false
    },

    onDisable() {
        if (!this.node.active) this.noloading = false
    },

    show(noloading) {
        this.cantClickCount = this.cantClickCount || 0
        this.cantClickCount++
        if (noloading !== null && noloading !== undefined) this.noloading = noloading
        this.node.active = this.cantClickCount > 0
    },

    close() {
        this.cantClickCount = this.cantClickCount || 0
        this.cantClickCount--
        this.node.active = this.cantClickCount > 0
    },
});
