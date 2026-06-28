/**
 * 路径跟随组件
 * 让节点沿着指定路径移动
 * @author Auto
 */

cc.Class({
    extends: cc.Component,

    properties: {
        /** 移动速度（像素/秒） */
        speed: {
            default: 200,
            tooltip: "移动速度（像素/秒）"
        },

        /** 是否循环移动 */
        loop: {
            default: false,
            tooltip: "是否循环移动"
        },

        /** 到达目标点的距离阈值 */
        arrivalThreshold: {
            default: 5,
            tooltip: "到达目标点的距离阈值"
        },

        /** 是否自动开始移动 */
        autoStart: {
            default: false,
            tooltip: "是否自动开始移动"
        },

        /** 移动完成回调 */
        onPathComplete: {
            default: null,
            visible: false
        }
    },

    onLoad() {
        this.currentPath = [];
        this.currentTargetIndex = 0;
        this.isMoving = false;
        this.moveTween = null;
    },

    start() {
        if (this.autoStart && this.currentPath.length > 0) {
            this.startMove();
        }
    },

    /**
     * 设置路径并开始移动
     * @param {Array<cc.Vec2>} path - 路径点数组
     * @param {Function} onComplete - 完成回调
     */
    setPath(path, onComplete = null) {
        if (!path || path.length === 0) {
            console.warn("PathFollower: 路径为空");
            return;
        }

        this.currentPath = path;
        this.currentTargetIndex = 0;
        this.onPathComplete = onComplete;
        this.startMove();
    },

    /**
     * 开始移动
     */
    startMove() {
        if (this.currentPath.length === 0) {
            return;
        }

        this.isMoving = true;
        this.moveToNextPoint();
    },

    /**
     * 移动到下一个点
     */
    moveToNextPoint() {
        if (this.currentTargetIndex >= this.currentPath.length) {
            // 路径完成
            this.isMoving = false;
            
            if (this.loop) {
                // 循环模式，重新开始
                this.currentTargetIndex = 0;
                this.scheduleOnce(() => {
                    this.startMove();
                }, 0.1);
            } else {
                // 完成回调
                if (this.onPathComplete) {
                    this.onPathComplete();
                    this.onPathComplete = null;
                }
            }
            return;
        }

        const targetPos = this.currentPath[this.currentTargetIndex];
        const currentPos = this.node.position;
        const distance = currentPos.sub(targetPos).mag();

        // 如果已经到达目标点，直接跳到下一个点
        if (distance < this.arrivalThreshold) {
            this.currentTargetIndex++;
            this.moveToNextPoint();
            return;
        }

        // 计算移动时间
        const moveTime = distance / this.speed;

        // 计算旋转角度（朝向目标）
        const direction = targetPos.sub(currentPos);
        const angle = Math.atan2(direction.y, direction.x) * 180 / Math.PI;
        this.node.angle = angle;

        // 停止之前的移动
        if (this.moveTween) {
            cc.Tween.stopAllByTarget(this.node);
        }

        // 移动到目标点
        this.moveTween = cc.tween(this.node)
            .to(moveTime, { position: targetPos }, { easing: 'linear' })
            .call(() => {
                this.currentTargetIndex++;
                this.moveToNextPoint();
            })
            .start();
    },

    /**
     * 停止移动
     */
    stop() {
        this.isMoving = false;
        if (this.moveTween) {
            cc.Tween.stopAllByTarget(this.node);
            this.moveTween = null;
        }
    },

    /**
     * 暂停移动
     */
    pause() {
        if (this.moveTween) {
            cc.Tween.stopAllByTarget(this.node);
            this.moveTween = null;
        }
    },

    /**
     * 继续移动
     */
    resume() {
        if (this.isMoving && this.currentPath.length > 0) {
            this.moveToNextPoint();
        }
    },

    /**
     * 设置移动速度
     */
    setSpeed(speed) {
        this.speed = speed;
    },

    /**
     * 获取当前路径
     */
    getCurrentPath() {
        return this.currentPath;
    },

    /**
     * 是否正在移动
     */
    getIsMoving() {
        return this.isMoving;
    },

    onDestroy() {
        this.stop();
    }
});


