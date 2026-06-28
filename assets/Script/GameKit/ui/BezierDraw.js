import FuncTools from "../FuncTools";

const { ccclass, property, executeInEditMode } = cc._decorator

/** 根据4个点绘制贝塞尔曲线，并使用图片填充
 * - 4个控制点
 * - 填充图片
 * - 填充间隔
 */
@ccclass
@executeInEditMode
export default class BezierDraw extends cc.Component {
    /** 起点 */
    @property({ tooltip: "起点" })
    p_start = cc.Vec2.ZERO

    /** 终点 */
    @property({ tooltip: "终点" })
    p_end = cc.Vec2.RIGHT

    /** 靠近起点的控制点 */
    @property({ tooltip: "靠近起点的控制点" })
    p_start_control = cc.Vec2.UP

    /** 靠近终点的控制点 */
    @property({ tooltip: "靠近终点的控制点" })
    p_end_control = cc.Vec2.UP.add(cc.Vec2.RIGHT)

    /** 填充图片所在节点 */
    @property({ type: cc.Node, tooltip: "填充图片（使用节点封装，大小请在节点中改好）" })
    sf_node = null

    /** 填充个数 */
    @property({ tooltip: "填充个数" })
    fill_number = 8

    /** 更新flag */
    @property({ tooltip: "点击后刷新1次，刷新后自动为false" })
    UPDATE = false

    update(dt) {
        if (this.UPDATE) {
            this.UPDATE = false
            this.create_all_item()
            this.change_all_item_rotation()
        }
    }

    /** 创建曲线并填充图片 */
    create_all_item() {
        // 清理
        this.node.destroyAllChildren()
        /** @type {[cc.Node]} 所有piece的数组 */
        this.item_array = Array.of()
        // 创造
        for (let i = 0; i < this.fill_number; i++) {
            let node = cc.instantiate(this.sf_node)
            node.active = true
            node.parent = this.node
            node.position = this.B(i / (this.fill_number - 1), this.p_start, this.p_start_control, this.p_end_control, this.p_end)
            this.item_array.push(node)
        }
    }

    /** 更改所有item的角度
     * - 优先寻找下一个点，如果没有下一个点，则寻找前一个点
     * - 计算两个点直接连线的角度
     */
    change_all_item_rotation() {
        for (let i = 0; i < this.item_array.length; i++) {
            let p = this.item_array[i].position
            let pnext
            if (this.item_array[i - 1] === undefined) {
                pnext = this.item_array[i + 1].position
            } else {
                pnext = this.item_array[i - 1].position
            }
            let psub = p.sub(pnext)
            this.item_array[i].rotation = FuncTools.Vector2ToAngle(psub.x, psub.y) + 90 // 注意+90，API的返回值是针对于Y轴的角度
        }
    }

    /**
     * 贝塞尔曲线公式
     * @param {number} t [0,1]
     * @param {cc.Vec2} p0 起点
     * @param {cc.Vec2} p1 控制点1
     * @param {cc.Vec2} p2 控制点2
     * @param {cc.Vec2} p3 终点
     * @returns {cc.Vec2} 曲线上的点
     */
    B(t, p0, p1, p2, p3) {
        let px = p0.x * Math.pow(1 - t, 3)
            + 3 * p1.x * t * Math.pow(1 - t, 2)
            + 3 * p2.x * Math.pow(t, 2) * (1 - t)
            + p3.x * Math.pow(t, 3)
        let py = p0.y * Math.pow(1 - t, 3)
            + 3 * p1.y * t * Math.pow(1 - t, 2)
            + 3 * p2.y * Math.pow(t, 2) * (1 - t)
            + p3.y * Math.pow(t, 3)
        return cc.v2(px, py)
    }
}