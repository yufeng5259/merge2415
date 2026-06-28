/**
 * 可移动元素组件
 * 支持汽车、人物等移动元素的基类
 * @author Auto
 */

cc.Class({
    extends: cc.Component,

    properties: {
        /** 元素类型：car(汽车), person(人物), animal(动物)等 */
        elementType: {
            default: "car",
            tooltip: "元素类型"
        },

        /** 移动速度（像素/秒） */
        moveSpeed: {
            default: 200,
            tooltip: "移动速度（像素/秒）"
        },

        /** 是否自动寻路 */
        autoPathfinding: {
            default: true,
            tooltip: "是否自动寻路"
        },

        /** 是否循环移动 */
        loopMovement: {
            default: false,
            tooltip: "是否循环移动"
        },

        /** 路径点数组（编辑器中使用） */
        waypoints: {
            default: [],
            type: [cc.Vec2],
            tooltip: "路径点数组"
        },

        /** 移动完成回调 */
        onMoveComplete: {
            default: null,
            visible: false
        }
    },

    onLoad() {
        // 获取或添加PathFollower组件
        this.pathFollower = this.getComponent("PathFollower");
        if (!this.pathFollower) {
            // 动态添加组件
            const PathFollower = require("./PathFollower");
            this.pathFollower = this.addComponent(PathFollower);
        }
        this.pathFollower.speed = this.moveSpeed;
        this.pathFollower.loop = this.loopMovement;

        // 网格数据（需要从MapPathManager获取）
        this.gridData = null;
        this.mapPathManager = null;
    },

    start() {
        // 查找MapPathManager
        this.findMapPathManager();

        // 如果有预设路径点，使用它们
        if (this.waypoints.length > 0) {
            this.moveToWaypoints(this.waypoints);
        }
    },

    /**
     * 查找MapPathManager
     */
    findMapPathManager() {
        // 向上查找父节点
        let parent = this.node.parent;
        while (parent) {
            this.mapPathManager = parent.getComponent("MapPathManager");
            if (this.mapPathManager) {
                this.gridData = this.mapPathManager.getGridData();
                break;
            }
            parent = parent.parent;
        }

        // 如果还没找到，尝试全局查找
        if (!this.mapPathManager) {
            const mapNode = cc.find("Canvas/MapNode") || cc.find("MapNode");
            if (mapNode) {
                this.mapPathManager = mapNode.getComponent("MapPathManager");
                if (this.mapPathManager) {
                    this.gridData = this.mapPathManager.getGridData();
                }
            }
        }
    },

    /**
     * 移动到指定位置（使用A*寻路）
     * @param {cc.Vec2} targetPos - 目标位置
     * @param {Function} onComplete - 完成回调
     */
    moveTo(targetPos, onComplete = null) {
        if (!this.autoPathfinding || !this.gridData) {
            // 不使用寻路，直接移动
            this.moveDirectly(targetPos, onComplete);
            return;
        }

        const startPos = this.node.position;
        const AStarPathfinder = require("./AStarPathfinder").default;
        const path = AStarPathfinder.findPath(this.gridData, startPos, targetPos, {
            allowDiagonal: true,
            heuristic: 'manhattan'
        });

        if (path.length === 0) {
            console.warn(`MovableElement: 无法找到从 ${startPos} 到 ${targetPos} 的路径`);
            if (onComplete) {
                onComplete(false);
            }
            return;
        }

        // 简化路径
        const simplifiedPath = AStarPathfinder.simplifyPath(path);
        this.pathFollower.setPath(simplifiedPath, () => {
            if (onComplete) {
                onComplete(true);
            }
            if (this.onMoveComplete) {
                this.onMoveComplete();
            }
        });
    },

    /**
     * 直接移动到目标位置（不使用寻路）
     */
    moveDirectly(targetPos, onComplete = null) {
        const path = [this.node.position, targetPos];
        this.pathFollower.setPath(path, () => {
            if (onComplete) {
                onComplete(true);
            }
            if (this.onMoveComplete) {
                this.onMoveComplete();
            }
        });
    },

    /**
     * 移动到多个路径点
     * @param {Array<cc.Vec2>} waypoints - 路径点数组
     */
    moveToWaypoints(waypoints) {
        if (!waypoints || waypoints.length === 0) {
            return;
        }

        // 构建完整路径
        const fullPath = [this.node.position];
        for (let waypoint of waypoints) {
            if (this.autoPathfinding && this.gridData && fullPath.length > 0) {
                // 使用A*寻路连接路径点
                const start = fullPath[fullPath.length - 1];
                const AStarPathfinder = require("./AStarPathfinder").default;
                const path = AStarPathfinder.findPath(this.gridData, start, waypoint, {
                    allowDiagonal: true,
                    heuristic: 'manhattan'
                });
                if (path.length > 0) {
                    // 移除第一个点（与上一个路径的终点重复）
                    fullPath.push(...path.slice(1));
                }
            } else {
                fullPath.push(waypoint);
            }
        }

        if (fullPath.length > 1) {
            this.pathFollower.setPath(fullPath, () => {
                if (this.onMoveComplete) {
                    this.onMoveComplete();
                }
            });
        }
    },

    /**
     * 停止移动
     */
    stop() {
        this.pathFollower.stop();
    },

    /**
     * 暂停移动
     */
    pause() {
        this.pathFollower.pause();
    },

    /**
     * 继续移动
     */
    resume() {
        this.pathFollower.resume();
    },

    /**
     * 设置移动速度
     */
    setSpeed(speed) {
        this.moveSpeed = speed;
        this.pathFollower.setSpeed(speed);
    },

    /**
     * 获取元素类型
     */
    getElementType() {
        return this.elementType;
    }
});


