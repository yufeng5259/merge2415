/**
 * A*路径查找算法
 * 用于在地图上查找从起点到终点的最优路径
 * @author Auto
 */

var AStarPathfinder = cc.Class({
    extends: cc.Component,

    statics: {
        /**
         * A*路径查找
         * @param {Object} grid - 网格数据 {width, height, isWalkable(x, y)}
         * @param {cc.Vec2} start - 起点坐标
         * @param {cc.Vec2} end - 终点坐标
         * @param {Object} options - 选项 {allowDiagonal: true, heuristic: 'manhattan'}
         * @returns {Array<cc.Vec2>} 路径点数组，如果找不到路径返回空数组
         */
        findPath: function(grid, start, end, options = {}) {
            const allowDiagonal = options.allowDiagonal !== false; // 默认允许对角线移动
            const heuristic = options.heuristic || 'manhattan'; // 启发式函数类型

            // 将世界坐标转换为网格坐标
            const startNode = this.worldToGrid(start, grid);
            const endNode = this.worldToGrid(end, grid);

            if (!startNode || !endNode) {
                return [];
            }

            // 如果起点和终点相同
            if (startNode.x === endNode.x && startNode.y === endNode.y) {
                return [start];
            }

            // 如果终点不可行走
            if (!grid.isWalkable(endNode.x, endNode.y)) {
                return [];
            }

            // 开放列表和关闭列表
            const openList = [];
            const closedList = new Set();
            
            // 节点数据存储
            const nodeData = new Map();

            // 初始化起点
            const startKey = this.getNodeKey(startNode);
            nodeData.set(startKey, {
                x: startNode.x,
                y: startNode.y,
                g: 0,
                h: this.calculateHeuristic(startNode, endNode, heuristic),
                f: 0,
                parent: null
            });

            openList.push(startKey);

            // A*主循环
            while (openList.length > 0) {
                // 找到F值最小的节点
                let currentKey = openList[0];
                let currentIndex = 0;
                for (let i = 1; i < openList.length; i++) {
                    const key = openList[i];
                    const data = nodeData.get(key);
                    const currentData = nodeData.get(currentKey);
                    if (data.f < currentData.f || (data.f === currentData.f && data.h < currentData.h)) {
                        currentKey = key;
                        currentIndex = i;
                    }
                }

                // 从开放列表移除，加入关闭列表
                openList.splice(currentIndex, 1);
                closedList.add(currentKey);

                const current = nodeData.get(currentKey);

                // 检查是否到达终点
                if (current.x === endNode.x && current.y === endNode.y) {
                    // 重构路径
                    const path = [];
                    let node = current;
                    while (node) {
                        path.unshift(this.gridToWorld({x: node.x, y: node.y}, grid));
                        node = node.parent;
                    }
                    return path;
                }

                // 获取邻居节点
                const neighbors = this.getNeighbors(current, grid, allowDiagonal);
                
                for (let neighbor of neighbors) {
                    const neighborKey = this.getNodeKey(neighbor);
                    
                    // 如果已经在关闭列表中，跳过
                    if (closedList.has(neighborKey)) {
                        continue;
                    }

                    // 计算G值（从起点到当前邻居的距离）
                    const moveCost = (neighbor.x !== current.x && neighbor.y !== current.y) ? 1.414 : 1; // 对角线移动成本更高
                    const g = current.g + moveCost;

                    // 检查是否在开放列表中
                    let neighborData = nodeData.get(neighborKey);
                    if (!neighborData) {
                        // 新节点，加入开放列表
                        neighborData = {
                            x: neighbor.x,
                            y: neighbor.y,
                            g: g,
                            h: this.calculateHeuristic(neighbor, endNode, heuristic),
                            f: 0,
                            parent: current
                        };
                        neighborData.f = neighborData.g + neighborData.h;
                        nodeData.set(neighborKey, neighborData);
                        openList.push(neighborKey);
                    } else if (g < neighborData.g) {
                        // 找到更好的路径，更新节点
                        neighborData.g = g;
                        neighborData.f = neighborData.g + neighborData.h;
                        neighborData.parent = current;
                    }
                }
            }

            // 找不到路径
            return [];
        },

        /**
         * 获取邻居节点
         */
        getNeighbors: function(node, grid, allowDiagonal) {
            const neighbors = [];
            const directions = [
                {x: 0, y: 1},   // 上
                {x: 1, y: 0},   // 右
                {x: 0, y: -1},  // 下
                {x: -1, y: 0}   // 左
            ];

            if (allowDiagonal) {
                directions.push(
                    {x: 1, y: 1},    // 右上
                    {x: 1, y: -1},   // 右下
                    {x: -1, y: -1},  // 左下
                    {x: -1, y: 1}    // 左上
                );
            }

            for (let dir of directions) {
                const x = node.x + dir.x;
                const y = node.y + dir.y;

                // 检查边界
                if (x < 0 || x >= grid.width || y < 0 || y >= grid.height) {
                    continue;
                }

                // 检查是否可行走
                if (grid.isWalkable(x, y)) {
                    // 如果是对角线移动，检查两个相邻的格子是否可行走
                    if (dir.x !== 0 && dir.y !== 0) {
                        if (!grid.isWalkable(node.x + dir.x, node.y) || 
                            !grid.isWalkable(node.x, node.y + dir.y)) {
                            continue;
                        }
                    }
                    neighbors.push({x: x, y: y});
                }
            }

            return neighbors;
        },

        /**
         * 计算启发式值
         */
        calculateHeuristic: function(node, end, type) {
            const dx = Math.abs(node.x - end.x);
            const dy = Math.abs(node.y - end.y);

            switch (type) {
                case 'manhattan':
                    return dx + dy;
                case 'euclidean':
                    return Math.sqrt(dx * dx + dy * dy);
                case 'diagonal':
                    return Math.max(dx, dy);
                default:
                    return dx + dy;
            }
        },

        /**
         * 世界坐标转网格坐标
         */
        worldToGrid: function(worldPos, grid) {
            if (!grid.worldToGrid) {
                // 如果没有提供转换函数，使用默认转换
                // 假设每个格子大小为grid.cellSize（默认100）
                const cellSize = grid.cellSize || 100;
                const x = Math.floor((worldPos.x + grid.width * cellSize / 2) / cellSize);
                const y = Math.floor((worldPos.y + grid.height * cellSize / 2) / cellSize);
                return {x: x, y: y};
            }
            return grid.worldToGrid(worldPos);
        },

        /**
         * 网格坐标转世界坐标
         */
        gridToWorld: function(gridPos, grid) {
            if (!grid.gridToWorld) {
                // 如果没有提供转换函数，使用默认转换
                const cellSize = grid.cellSize || 100;
                const x = (gridPos.x + 0.5) * cellSize - grid.width * cellSize / 2;
                const y = (gridPos.y + 0.5) * cellSize - grid.height * cellSize / 2;
                return cc.v2(x, y);
            }
            return grid.gridToWorld(gridPos);
        },

        /**
         * 获取节点唯一键
         */
        getNodeKey: function(node) {
            return `${node.x}_${node.y}`;
        },

        /**
         * 简化路径 - 移除不必要的中间点（直线路径优化）
         */
        simplifyPath: function(path) {
            if (path.length <= 2) {
                return path;
            }

            const simplified = [path[0]];
            let lastDir = null;

            for (let i = 1; i < path.length - 1; i++) {
                const dir = path[i].sub(path[i - 1]).normalize();
                const nextDir = path[i + 1].sub(path[i]).normalize();

                // 如果方向改变，保留这个点
                if (!lastDir || !dir.equals(nextDir, 0.01)) {
                    simplified.push(path[i]);
                    lastDir = dir;
                }
            }

            simplified.push(path[path.length - 1]);
            return simplified;
        }
    }
});

export default AStarPathfinder;

