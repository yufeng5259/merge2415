/**
 * 地图路径系统使用示例
 * 演示如何使用移动元素系统
 * @author Auto
 */

cc.Class({
    extends: cc.Component,

    properties: {
        /** 地图路径管理器节点 */
        mapPathManagerNode: {
            type: cc.Node,
            default: null,
            tooltip: "地图路径管理器节点"
        },

        /** 汽车节点 */
        carNode: {
            type: cc.Node,
            default: null,
            tooltip: "汽车节点"
        },

        /** 人物节点 */
        personNode: {
            type: cc.Node,
            default: null,
            tooltip: "人物节点"
        }
    },

    onLoad() {
        // 获取地图路径管理器
        this.mapPathManager = null;
        if (this.mapPathManagerNode) {
            this.mapPathManager = this.mapPathManagerNode.getComponent("MapPathManager");
        } else {
            // 尝试自动查找
            const mapNode = cc.find("Canvas/MapNode") || cc.find("MapNode");
            if (mapNode) {
                this.mapPathManager = mapNode.getComponent("MapPathManager");
            }
        }
    },

    start() {
        // 示例1: 让汽车移动到指定位置
        this.example1_CarMoveToTarget();

        // 示例2: 让人物沿着路径点移动
        // this.example2_PersonMoveAlongWaypoints();

        // 示例3: 动态添加障碍物
        // this.example3_DynamicObstacle();
    },

    /**
     * 示例1: 让汽车移动到指定位置（自动寻路）
     */
    example1_CarMoveToTarget() {
        if (!this.carNode) {
            console.warn("MapPathExample: 汽车节点未设置");
            return;
        }

        const movableElement = this.carNode.getComponent("MovableElement");
        if (!movableElement) {
            console.warn("MapPathExample: 汽车节点缺少MovableElement组件");
            return;
        }

        // 移动到目标位置（会自动使用A*寻路）
        const targetPos = cc.v2(500, 600);
        movableElement.moveTo(targetPos, (success) => {
            if (success) {
                console.log("汽车到达目标位置");
            } else {
                console.warn("汽车无法到达目标位置");
            }
        });
    },

    /**
     * 示例2: 让人物沿着路径点移动
     */
    example2_PersonMoveAlongWaypoints() {
        if (!this.personNode) {
            console.warn("MapPathExample: 人物节点未设置");
            return;
        }

        const movableElement = this.personNode.getComponent("MovableElement");
        if (!movableElement) {
            console.warn("MapPathExample: 人物节点缺少MovableElement组件");
            return;
        }

        // 设置多个路径点
        const waypoints = [
            cc.v2(100, 100),
            cc.v2(200, 200),
            cc.v2(300, 300),
            cc.v2(400, 400)
        ];

        movableElement.moveToWaypoints(waypoints);
    },

    /**
     * 示例3: 动态添加障碍物
     */
    example3_DynamicObstacle() {
        if (!this.mapPathManager) {
            console.warn("MapPathExample: 地图路径管理器未找到");
            return;
        }

        // 添加障碍物
        const obstaclePos = cc.v2(300, 400);
        this.mapPathManager.setObstacle(obstaclePos, true);
        this.mapPathManager.refresh();

        console.log("已添加障碍物在位置:", obstaclePos);

        // 3秒后移除障碍物
        this.scheduleOnce(() => {
            this.mapPathManager.setObstacle(obstaclePos, false);
            this.mapPathManager.refresh();
            console.log("已移除障碍物");
        }, 3);
    },

    /**
     * 示例4: 使用地图路径管理器查找路径
     */
    example4_FindPath() {
        if (!this.mapPathManager) {
            console.warn("MapPathExample: 地图路径管理器未找到");
            return;
        }

        const start = cc.v2(0, 0);
        const end = cc.v2(500, 600);
        
        const path = this.mapPathManager.findPath(start, end, {
            allowDiagonal: true,
            heuristic: 'manhattan'
        });

        if (path.length > 0) {
            console.log("找到路径，共", path.length, "个点");
            // 可以使用这个路径让元素移动
        } else {
            console.warn("无法找到路径");
        }
    },

    /**
     * 示例5: 控制移动元素的暂停和继续
     */
    example5_ControlMovement() {
        if (!this.carNode) {
            return;
        }

        const movableElement = this.carNode.getComponent("MovableElement");
        if (!movableElement) {
            return;
        }

        // 暂停移动
        movableElement.pause();

        // 2秒后继续移动
        this.scheduleOnce(() => {
            movableElement.resume();
        }, 2);
    }
});




