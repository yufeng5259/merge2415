/**
 * IToast 实现：show(message, duration?) / show({ message, duration }) / close()
 * 继承 IToast 基类；不继承 UIWindow；由 UIRoot.ShowToast 加载预制体并挂到根节点。
 */
cc.Class({
    extends: require("IToast"),

    statics: {
        prefabResPath: "toast/ToastWindow",
    },

    properties: {
        /** 可选；未绑定时使用节点 bg/msg 上的 Label */
        msgLabel: cc.Label,
        additionAnim: cc.Animation,
    },

    /**
     * @param {string|{message:string,duration?:number}} messageOrOptions
     * @param {number} [duration] 秒
     */
    show(message,params) {
        this.msgLabel.string = message;
        this.additionAnim.node.once(cc.Node.EventType.COMPLETED, () => {
            this.close();
        });
        this.additionAnim.play();
    },

    /** 立即关闭并销毁节点 */
    close() {
        if (this.node && cc.isValid(this.node)) {
            this.node.stopAllActions();
            this.node.removeFromParent();
            this.node.destroy();
        }
    },
});
