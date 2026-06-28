/**
 * @author fengyong
 * @version 2018-8-23
 */

const { ccclass, property, executeInEditMode } = cc._decorator

const C = {
    TYPE: cc.Enum({
        /** 间隔时间模式 */
        INTERVAL_TIME: 0,
        /** 总时间模式 */
        ALL_TIME: 1,
    }),
    TOOLTIP: {
        PREVIEW: "点击后预览1次，预览完毕后设置为false；（executeInEditMode模式下不支持schedule，无法实现预览功能，因此只写入6个子节点）",
        NODE_ARRAY: "节点数组（请按照显示顺序摆放）；如果为空，则按照所有子节点的默认顺序",
        TYPE: "模式；分为时间间隔模式和总时间模式",
        TIME: "时间；时间间隔模式下为间隔时间，总时间模式下为总时间",
    },
}

/**
 * 逐一显示node_array
 * - 外部接口play_anim()，播放动画
 * - play_anim()返回一个promise
 */
@ccclass
@executeInEditMode
class ShowNodeArrayAnim extends cc.Component {

    /** 预览 */
    @property({ tooltip: C.TOOLTIP.PREVIEW })
    preview = false

    /** @type {[cc.Node]} 逐一显示的节点数组（显示顺序为数组顺序） */
    @property({ tooltip: C.TOOLTIP.NODE_ARRAY, type: cc.Node })
    node_array = []

    /** 显示模式 */
    @property({ tooltip: C.TOOLTIP.TYPE, type: C.TYPE })
    type = C.TYPE.ALL_TIME

    /** 时间 */
    @property({ tooltip: C.TOOLTIP.TIME })
    time = 2

    update(dt) {
        if (this.preview) {
            this.preview = false
            // this.play_anim() // executeInEditMode模式下不支持schedule，无法实现预览功能，因此只写入6个子节点
            if (this.node_array.length === 0) {
                this.node_array = Array.from(this.node.children)
            }
        }
    }

    /**
     * 播放动画
     * @returns {Promise}
     */
    play_anim() {
        return new Promise((resolve, reject) => {
            // 当node_array中没有节点时，采取默认情况，写入所有子节点
            if (this.node_array.length === 0) {
                this.node_array = Array.from(this.node.children)
            }
            // 容错
            if (this.node_array.length === 0) { resolve() }
            // 容错2：反向数组（应该去优化路径建立过程，不应该这样写）
            if (this.node_array[0].position.y > this.node_array[this.node_array.length - 1].position.y) {
                this.node_array.reverse()
            }
            // 隐藏所有节点
            for (let node of this.node_array) {
                node.active = false
            }
            // 逐一显示
            let interval;
            if (this.type === C.TYPE.INTERVAL_TIME) {
                interval = this.time
            } else {
                interval = this.time / this.node_array.length
            }
            this.schedule(() => {
                let node = this.node_array.shift()
                node.active = true
                if (this.node_array.length === 0) {
                    this.unscheduleAllCallbacks()
                    resolve()
                }
            }, interval)
            /*this.node_array.forEach(x => {x.getComponent(cc.Sprite).fillRange = 0, x.runAction(cce.fillIn(0.6))})
            
            this.scheduleOnce(() => {
                resolve()
            }, 0.6)*/
        })
        

    }
    
    hide() {
        this.node_array.forEach(x => {x.getComponent(cc.Sprite).fillRange = 0})
    }
}