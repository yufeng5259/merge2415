/**
 * 地图路径管理器
 * 管理地图上的所有移动元素和路径系统
 * @author Auto
 */

cc.Class({
    extends: cc.Component,

    properties: {
        /** 地图宽度（格子数） */
        mapWidth: {
            default: 50,
            tooltip: "地图宽度（格子数）"
        },

        /** 地图高度（格子数） */
        mapHeight: {
            default: 50,
            tooltip: "地图高度（格子数）"
        },

        /** 每个格子的大小（像素） */
        cellSize: {
            default: 100,
            tooltip: "每个格子的大小（像素）"
        },

        /** 障碍物节点数组（用于自动检测障碍物） */
        obstacleNodes: {
            default: [],
            type: [cc.Node],
            tooltip: "障碍物节点数组"
        },

        /** 路径节点（用于定义可通行路径） */
        pathNodes: {
            default: [],
            type: [cc.Node],
            tooltip: "路径节点（用于定义可通行路径）"
        },

        /** 是否显示调试网格 */
        showDebugGrid: {
            default: false,
            tooltip: "是否显示调试网格"
        },

        /** 调试网格颜色 */
        debugGridColor: {
            default: cc.Color.WHITE,
            tooltip: "调试网格颜色"
        }
    },

    onLoad() {
        this.gridData = null;
        this.movableElements = [];
        this.obstacleMap = new Map(); // 存储障碍物位置
        this.pathMap = new Map(); // 存储路径位置

        // 初始化网格数据
        this.initGridData();
        
        // 更新障碍物和路径信息
        this.updateObstacles();
        this.updatePaths();
    },

    start() {
        // 查找所有可移动元素
        this.findMovableElements();

        // 如果启用调试，绘制网格
        if (this.showDebugGrid) {
            this.drawDebugGrid();
        }
    },

    /**
     * 初始化网格数据
     */
    initGridData() {
        const self = this;
        
        this.gridData = {
            width: this.mapWidth,
            height: this.mapHeight,
            cellSize: this.cellSize,
            
            /**
             * 检查指定位置是否可行走
             */
            isWalkable: function(x, y) {
                // 检查边界
                if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
                    return false;
                }

                const key = `${x}_${y}`;
                
                // 检查是否有障碍物
                if (self.obstacleMap.has(key)) {
                    return false;
                }

                // 如果有定义路径，只允许在路径上行走
                if (self.pathMap.size > 0) {
                    return self.pathMap.has(key);
                }

                // 默认所有位置都可行走
                return true;
            },

            /**
             * 世界坐标转网格坐标
             */
            worldToGrid: function(worldPos) {
                const x = Math.floor((worldPos.x + self.mapWidth * self.cellSize / 2) / self.cellSize);
                const y = Math.floor((worldPos.y + self.mapHeight * self.cellSize / 2) / self.cellSize);
                return {x: x, y: y};
            },

            /**
             * 网格坐标转世界坐标
             */
            gridToWorld: function(gridPos) {
                const x = (gridPos.x + 0.5) * self.cellSize - self.mapWidth * self.cellSize / 2;
                const y = (gridPos.y + 0.5) * self.cellSize - self.mapHeight * self.cellSize / 2;
                return cc.v2(x, y);
            }
        };
    },

    /**
     * 更新障碍物信息
     */
    updateObstacles() {
        this.obstacleMap.clear();

        for (let obstacleNode of this.obstacleNodes) {
            if (!obstacleNode || !obstacleNode.isValid) {
                continue;
            }

            const worldPos = obstacleNode.position;
            const gridPos = this.gridData.worldToGrid(worldPos);
            const key = `${gridPos.x}_${gridPos.y}`;
            
            // 根据节点大小，标记多个格子为障碍物
            const nodeSize = obstacleNode.getContentSize();
            const gridWidth = Math.ceil(nodeSize.width / this.cellSize);
            const gridHeight = Math.ceil(nodeSize.height / this.cellSize);
            
            for (let dx = 0; dx < gridWidth; dx++) {
                for (let dy = 0; dy < gridHeight; dy++) {
                    const x = gridPos.x + dx - Math.floor(gridWidth / 2);
                    const y = gridPos.y + dy - Math.floor(gridHeight / 2);
                    const cellKey = `${x}_${y}`;
                    this.obstacleMap.set(cellKey, true);
                }
            }
        }
    },

    /**
     * 更新路径信息
     */
    updatePaths() {
        this.pathMap.clear();

        for (let pathNode of this.pathNodes) {
            if (!pathNode || !pathNode.isValid) {
                continue;
            }

            const worldPos = pathNode.position;
            const gridPos = this.gridData.worldToGrid(worldPos);
            const key = `${gridPos.x}_${gridPos.y}`;
            this.pathMap.set(key, true);
        }
    },

    /**
     * 查找所有可移动元素
     */
    findMovableElements() {
        this.movableElements = [];
        const MovableElement = require("./MovableElement");
        
        // 在当前节点及其子节点中查找
        const elements = this.node.getComponentsInChildren(MovableElement);
        this.movableElements.push(...elements);
    },

    /**
     * 添加可移动元素
     */
    addMovableElement(element) {
        if (this.movableElements.indexOf(element) === -1) {
            this.movableElements.push(element);
        }
    },

    /**
     * 移除可移动元素
     */
    removeMovableElement(element) {
        const index = this.movableElements.indexOf(element);
        if (index !== -1) {
            this.movableElements.splice(index, 1);
        }
    },

    /**
     * 获取网格数据
     */
    getGridData() {
        return this.gridData;
    },

    /**
     * 设置位置为障碍物
     */
    setObstacle(worldPos, isObstacle = true) {
        const gridPos = this.gridData.worldToGrid(worldPos);
        const key = `${gridPos.x}_${gridPos.y}`;
        
        if (isObstacle) {
            this.obstacleMap.set(key, true);
        } else {
            this.obstacleMap.delete(key);
        }
    },

    /**
     * 设置位置为路径
     */
    setPath(worldPos, isPath = true) {
        const gridPos = this.gridData.worldToGrid(worldPos);
        const key = `${gridPos.x}_${gridPos.y}`;
        
        if (isPath) {
            this.pathMap.set(key, true);
        } else {
            this.pathMap.delete(key);
        }
    },

    /**
     * 查找路径
     */
    findPath(start, end, options = {}) {
        const AStarPathfinder = require("./AStarPathfinder").default;
        return AStarPathfinder.findPath(this.gridData, start, end, options);
    },

    /**
     * 绘制调试网格
     */
    drawDebugGrid() {
        // 创建调试节点
        const debugNode = new cc.Node("DebugGrid");
        debugNode.parent = this.node;
        debugNode.zIndex = 1000;

        const graphics = debugNode.addComponent(cc.Graphics);
        graphics.strokeColor = this.debugGridColor;
        graphics.lineWidth = 1;

        // 绘制网格线
        for (let x = 0; x <= this.mapWidth; x++) {
            const worldX = (x * this.cellSize) - (this.mapWidth * this.cellSize / 2);
            graphics.moveTo(worldX, -this.mapHeight * this.cellSize / 2);
            graphics.lineTo(worldX, this.mapHeight * this.cellSize / 2);
        }

        for (let y = 0; y <= this.mapHeight; y++) {
            const worldY = (y * this.cellSize) - (this.mapHeight * this.cellSize / 2);
            graphics.moveTo(-this.mapWidth * this.cellSize / 2, worldY);
            graphics.lineTo(this.mapWidth * this.cellSize / 2, worldY);
        }

        graphics.stroke();
    },

    /**
     * 刷新障碍物和路径（在编辑器或运行时调用）
     */
    refresh() {
        this.updateObstacles();
        this.updatePaths();
        this.findMovableElements();
    }
});


