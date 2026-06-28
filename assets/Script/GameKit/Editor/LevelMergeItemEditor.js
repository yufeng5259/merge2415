// 确保该类在运行时也能被注册（prefab 不应出现 missing 该类），
// 但所有会访问 fs/Editor 的逻辑都只在编辑器模式下执行。
var __isEditor = (typeof CC_EDITOR !== 'undefined' && CC_EDITOR);

var fs = null;
var path = null;

// MergeItem 是运行时组件，直接引用
var MergeItem = require('../../game/merge/MergeItem');

// MergeItemEditor 仅用于编辑器交互
var MergeItemEditor = null;
if (__isEditor) {
    // 引入 Node.js 模块用于读取 JSON 文件
    fs = require('fs');
    path = require('path');
    MergeItemEditor = require('./MergeItemEditor');
}

// 只负责读取 JSON 并返回解析后的对象
function _loadMergeJsonData(jsonFilePath) {
    if (!__isEditor) {
        throw new Error('非编辑器环境无法读取 JSON 文件');
    }

    var inputPath = (jsonFilePath || '').trim();
    if (!inputPath) {
        throw new Error('请先设置 JSON 文件路径');
    }

    var candidatePaths = [];
    var projectPath = null;

    // 1. 绝对路径，直接使用
    if (path.isAbsolute(inputPath)) {
        candidatePaths.push(inputPath);
    } else {
        // 记录项目根目录（不同版本 Editor 的兼容处理）
        if (Editor) {
            if (Editor.remote && Editor.remote.projectPath) {
                projectPath = Editor.remote.projectPath;
            } else if (Editor.Project && Editor.Project.path) {
                projectPath = Editor.Project.path;
            } else if (Editor.projectPath) {
                projectPath = Editor.projectPath;
            }
        }

        // 统一：所有相对路径都视为“相对于项目根目录”的路径
        if (projectPath) {
            candidatePaths.push(path.resolve(projectPath, inputPath));
        } else {
            throw new Error('获取项目根目录失败，无法解析相对路径');
        }
    }

    // 依次尝试候选路径，找到第一个存在的文件
    var fullPath = null;
    for (var i = 0; i < candidatePaths.length; i++) {
        var p = candidatePaths[i];
        if (p && fs.existsSync(p)) {
            fullPath = p;
            break;
        }
    }

    if (!fullPath) {
        throw new Error('JSON 文件不存在，原始路径: ' + inputPath);
    }

    Editor.log('[LevelMergeItemEditor] 实际使用的 JSON 路径:', fullPath);
    var fileContent = fs.readFileSync(fullPath, 'utf8');
    return JSON.parse(fileContent);
}

cc.Class({
    extends: cc.Component,
    editor: {
        executeInEditMode: true,
    },
    statics: {
        // 静态变量：存储加载的数据映射
        _iconToIdMap: null,
        _instance: null,

        // 静态方法：根据图片名字查找 id
        findIdByIconName: function(iconName) {
            if (!this._iconToIdMap || !iconName) {
                return 0;
            }
            
            var mergeId = this._iconToIdMap[iconName];
            return mergeId !== undefined ? mergeId : 0;
        },

        // 获取数据映射（用于调试）
        getIconToIdMap: function() {
            return this._iconToIdMap;
        },

        // 检查数据是否已加载
        isDataLoaded: function() {
            return this._iconToIdMap !== null && this._iconToIdMap !== undefined;
        },

        // 获取实例（用于调用实例方法）
        getInstance: function() {
            return this._instance;
        },
    },
    properties: {
        doItemCheck: {
            tooltip:'检查地图是否有错误',
            get() {
                return false
            },
            set(v) {
                __isEditor && this.do_merge_check()
            }
        },
        iconAtlas: cc.SpriteAtlas,
        doChangeIconAtlas: {
            tooltip:'更换物品图集',
            get() {
                return false
            },
            set(v) {
                __isEditor && this.changeIconAtlas()
            }
        },
        envIconAtlas: cc.SpriteAtlas,
        doChangeEnvIconAtlas: {
            tooltip:'更换环境物品图集',
            get() {
                return false
            },
            set(v) {
                __isEditor && this.changeEnvIconAtlas()
            }
        },

        mergeItemTemple:cc.Prefab,
        doChangeMergeItem: {
            get() {
                return false
            },
            set(v) {
                __isEditor && this.changeMergeItem()
            }
        },
        
        mergeItemParent:{
            default:null,
            type:cc.Node,
            tooltip:'合并物品父节点'
        },

        addMergeRow:0,
        addMergeItemRow:{
            tooltip:'添加合并物品行',
            get(){
                return false
            },
            set(v){
                __isEditor && this.addRow()
            }
        },
        addMergeColumn:0,
        addMergeItemColumn:{
            tooltip:'添加合并物品列',
            get(){
                return false
            },
            set(v){
                __isEditor && this.addColumn()
            }
        },

        doClearMergeItems: {
            tooltip:'清除合并物品',
            get(){
                return false
            },
            set(v){
                __isEditor && this.clearMergeItem()
            }
        },

        // JSON 文件路径（支持绝对路径或相对路径）
        jsonFilePath: {
            // 建议使用相对于项目根目录或本脚本所在目录的相对路径，
            // 例如：'meta_dev/meta_client.json' 或 '../../../../meta_dev/meta_client.json'
            default: 'meta_dev/meta_client.json',
            tooltip: 'JSON 文件路径，支持绝对路径或相对路径（如：meta_dev/meta_client.json 或 ../../../../meta_dev/meta_client.json）',
        },
        
        // 加载 JSON 按钮
        loadJsonData: {
            get() {
                return false;
            },
            set(value) {
                if (__isEditor && value) {
                    this.loadJsonFile();
                }
            },
            tooltip: '点击加载 JSON 数据'
        },

    },
    changeIconAtlas(){
        if (!__isEditor) return;
        
        if (!this.iconAtlas) {
            Editor.warn('请先设置 iconAtlas');
            return;
        }
        
        // 获取 LevelMergeNode 组件
        var LevelMergeNodeComponent = this._getLevelMergeNodeComponent();
        if (!LevelMergeNodeComponent) {
            Editor.warn('未找到 LevelMergeNode 组件');
            return;
        }
        
        // 更换 LevelMergeNode 的 iconAtlas
        LevelMergeNodeComponent.iconAtlas = this.iconAtlas;
        Editor.log('成功更换 LevelMergeNode 的 iconAtlas');
        let comps=this.node.getComponentsInChildren(MergeItemEditor);
        for(let i=0;i<comps.length;i++){
            let comp=comps[i]
            comp.iconAtlas = this.iconAtlas;
            comp.additionIconAtlas = this.iconAtlas;
        }
        Editor.log('更换'+comps.length+'个MergeItemEditor的iconAtlas');
        
    },
    changeEnvIconAtlas(){
        if (!__isEditor) return;
        
        if (!this.envIconAtlas) {
            Editor.warn('请先设置 envIconAtlas');
            return;
        }
        
        // 获取 LevelMergeNode 组件
        var LevelMergeNodeComponent = this._getLevelMergeNodeComponent();
        if (!LevelMergeNodeComponent) {
            Editor.warn('未找到 LevelMergeNode 组件');
            return;
        }
        
        // 更换 LevelMergeNode 的 envIconAtlas
        LevelMergeNodeComponent.envIconAtlas = this.envIconAtlas;
        Editor.log('成功更换 LevelMergeNode 的 envIconAtlas');
        let comps=this.node.getComponentsInChildren(MergeItemEditor);
        for(let i=0;i<comps.length;i++){
            let comp=comps[i]
            comp.envIconAtlas = this.envIconAtlas;
        }
        Editor.log('更换'+comps.length+'个MergeItemEditor的envIconAtlas');
    },
    // 获取 LevelMergeNode 组件的辅助方法
    _getLevelMergeNodeComponent() {
        if (!__isEditor || !this.node) return null;
        
        var LevelMergeNodeComponent = null;
        
        // 方式1: 从当前节点获取
        LevelMergeNodeComponent = this.node.getComponent('LevelMergeNode');
        
        // 方式2: 如果方式1失败，尝试通过 require 获取组件类
        if (!LevelMergeNodeComponent) {
            try {
                var LevelMergeNode = require('../../game/merge/LevelMergeNode');
                LevelMergeNodeComponent = this.node.getComponent(LevelMergeNode);
            } catch (e) {
                // 忽略错误，继续尝试其他方式
            }
        }
        
        // 方式3: 从父节点获取
        if (!LevelMergeNodeComponent && this.node.parent) {
            LevelMergeNodeComponent = this.node.parent.getComponent('LevelMergeNode');
            if (!LevelMergeNodeComponent) {
                try {
                    var LevelMergeNode = require('../../game/merge/LevelMergeNode');
                    LevelMergeNodeComponent = this.node.parent.getComponent(LevelMergeNode);
                } catch (e) {
                    // 忽略错误
                }
            }
        }
        
        // 方式4: 遍历子节点查找
        if (!LevelMergeNodeComponent && this.node.children) {
            for (var i = 0; i < this.node.children.length; i++) {
                var child = this.node.children[i];
                LevelMergeNodeComponent = child.getComponent('LevelMergeNode');
                if (LevelMergeNodeComponent) break;
                
                if (!LevelMergeNodeComponent) {
                    try {
                        var LevelMergeNode = require('../../game/merge/LevelMergeNode');
                        LevelMergeNodeComponent = child.getComponent(LevelMergeNode);
                        if (LevelMergeNodeComponent) break;
                    } catch (e) {
                        // 忽略错误
                    }
                }
            }
        }
        
        // 方式5: 遍历所有组件查找（通过组件名）
        if (!LevelMergeNodeComponent && this.node._components) {
            var components = this.node._components;
            for (var i = 0; i < components.length; i++) {
                var comp = components[i];
                if (comp && comp.constructor) {
                    var compName = comp.constructor.name || comp.constructor.__className__;
                    if (compName === 'LevelMergeNode') {
                        LevelMergeNodeComponent = comp;
                        break;
                    }
                }
            }
        }
        
        return LevelMergeNodeComponent;
    },
    changeMergeItem(){
        let itemChilds=this.node.children.filter(child=>child.getComponent(MergeItem));
        let obj={}
        while(itemChilds.length>0){
            let child = itemChilds.shift()
            
            let item=child.getComponent(MergeItem)
            if(item){
                let key = child.name || (child.position.x + '_' + child.position.y);
                let editorItem=child.getComponent(MergeItemEditor)
                //将item里所有的属性,显示状态，坐标，图片等都存到obj中
                
                obj[key] = {
                    // 节点属性
                    position: cc.v2(child.position.x, child.position.y),
                    active: child.active,
                    name: child.name,
                    // MergeItem属性
                    mergeData: item.GetMergeData ? item.GetMergeData() : (item.mergeId + '_' + item.envStatus + '_' + item.addtionId),
                    mergeId: item.mergeId,
                    envStatus: item.envStatus,
                    addtionId: item.addtionId,
                    tx: item.tx,
                    ty: item.ty,
                    // 图片spriteFrame
                    iconSpriteFrame: item.icon ? item.icon.spriteFrame : null,
                    envIconSpriteFrame: item.envIcon ? item.envIcon.spriteFrame : null,
                    additionIconSpriteFrame: item.additionIcon ? item.additionIcon.spriteFrame : null,
                    okIconSpriteFrame: item.okIcon ? item.okIcon.spriteFrame : null,
                    energyiconSpriteFrame: item.energyicon ? item.energyicon.spriteFrame : null,
                    iconLockSpriteFrame: item.icon_lock ? item.icon_lock.spriteFrame : null,
                    // 节点显示状态
                    iconActive: item.icon ? item.icon.node.active : false,
                    envIconActive: item.envIcon ? item.envIcon.node.active : false,
                    additionNodeActive: item.additionNode ? item.additionNode.node.active : false,
                    additionIconActive: item.additionIcon ? item.additionIcon.node.active : false,
                    okIconActive: item.okIcon ? item.okIcon.node.active : false,
                    energyiconActive: item.energyicon ? item.energyicon.node.active : false,
                    iconLockActive: item.icon_lock ? item.icon_lock.node.active : false,
                    // 标签文本
                    additionLabelString: item.additionLabel ? item.additionLabel.string : '',
                    // MergeItemEditor属性
                    editorItem: editorItem ? {
                        iconId: editorItem.iconId,
                        iconAtlas: editorItem.iconAtlas,
                        iconFrames: editorItem.iconFrames,
                        showEnv: editorItem.showEnv,
                        envStatus: editorItem.envStatus,
                        envIconAtlas: editorItem.envIconAtlas,
                        envIconFrames: editorItem.envIconFrames,
                        showAddition: editorItem.showAddition,
                        additionId: editorItem.additionId,
                        additionIconAtlas: editorItem.additionIconAtlas,
                        additionIconFrames: editorItem.additionIconFrames,
                    } : null
                }
            }
            // 无论是否有MergeItem组件，都移除子节点
            child.removeFromParent()
        }
        


        setTimeout(()=>{
            for(let key in obj){
                //根据obj中的数据，重新创建一个mergeItemTemple
                let data = obj[key];
                let child = cc.instantiate(this.mergeItemTemple);
                let editorItem = child.getComponent(MergeItemEditor);
                if(editorItem){
                    editorItem._suppressMergeItemSync = true;
                    editorItem._skipInitialEditorRefresh = true;
                }
                child.active = data.active;
                child.position = data.position;
                child.name = data.name || key;
                
                let item = child.getComponent(MergeItem);
                if(item){
                    // 设置MergeItem属性
                    if(data.mergeData && item.SetMergeData){
                        item.SetMergeData(data.mergeData);
                    }else{
                        item.mergeId = data.mergeId;
                        item.envStatus = data.envStatus;
                        item.addtionId = data.addtionId;
                    }
                    item.tx = data.tx;
                    item.ty = data.ty;
                    
                    // 设置图片spriteFrame
                    if(item.icon && data.iconSpriteFrame){
                        item.icon.spriteFrame = data.iconSpriteFrame;
                    }
                    if(item.envIcon && data.envIconSpriteFrame){
                        item.envIcon.spriteFrame = data.envIconSpriteFrame;
                    }
                    if(item.additionIcon && data.additionIconSpriteFrame){
                        item.additionIcon.spriteFrame = data.additionIconSpriteFrame;
                    }
                    if(item.okIcon && data.okIconSpriteFrame){
                        item.okIcon.spriteFrame = data.okIconSpriteFrame;
                    }
                    if(item.energyicon && data.energyiconSpriteFrame){
                        item.energyicon.spriteFrame = data.energyiconSpriteFrame;
                    }
                    if(item.icon_lock && data.iconLockSpriteFrame){
                        item.icon_lock.spriteFrame = data.iconLockSpriteFrame;
                    }
                    
                    // 设置节点显示状态
                    if(item.icon){
                        item.icon.node.active = data.iconActive;
                    }
                    if(item.envIcon){
                        item.envIcon.node.active = data.envIconActive;
                    }
                    if(item.additionIcon){
                        item.additionIcon.node.active = data.additionIconActive;
                    }
                    if(item.additionNode){
                        item.additionNode.node.active = data.additionNodeActive;
                    }
                    if(item.okIcon){
                        item.okIcon.node.active = data.okIconActive;
                    }
                    if(item.energyicon){
                        item.energyicon.node.active = data.energyiconActive;
                    }
                    if(item.icon_lock){
                        item.icon_lock.node.active = data.iconLockActive;
                    }
                    
                    // 设置标签文本
                    if(item.additionLabel && data.additionLabelString){
                        item.additionLabel.string = data.additionLabelString;
                    }
                }
                
                // 还原MergeItemEditor属性
                if(data.editorItem){
                    if(editorItem){
                        editorItem.iconId = data.editorItem.iconId;
                        editorItem.iconAtlas = data.editorItem.iconAtlas;
                        editorItem.iconFrames = data.editorItem.iconFrames;
                        editorItem.showEnv = data.editorItem.showEnv;
                        editorItem.envStatus = data.editorItem.envStatus;
                        editorItem.envIconAtlas = data.editorItem.envIconAtlas;
                        editorItem.envIconFrames = data.editorItem.envIconFrames;
                        editorItem.showAddition = data.editorItem.showAddition;
                        editorItem.additionId = data.editorItem.additionId;
                        editorItem.additionIconAtlas = data.editorItem.additionIconAtlas;
                        editorItem.additionIconFrames = data.editorItem.additionIconFrames;
                    }
                }

                if(item){
                    if(data.mergeData && item.SetMergeData){
                        item.SetMergeData(data.mergeData);
                    }else{
                        item.mergeId = data.mergeId;
                        item.envStatus = data.envStatus;
                        item.addtionId = data.addtionId;
                    }
                }
                
                this.mergeItemParent.addChild(child);
                
                // 更新checkMap
                if(!this.checkMap){
                    this.checkMap = {};
                }
                this.checkMap[key] = child;
                if(editorItem){
                    editorItem._suppressMergeItemSync = false;
                }
            }
        });
    },
    clearMergeItem(){
        this.checkMap = {}
        this.mergeItemParent.removeAllChildren()
    },
    addRow(){
        let gridSize = GameKit.MergeUtil.DEFAULT_GRID_SIZE;
        let row=this.addMergeRow
        for(let x=0;x<gridSize.x;x++){
            let tp = x + '_' + row
            if(this.checkMap[tp]){
                // Editor.log(tp, '已经存在,跳过',x,row)
                continue
            }
            let child = cc.instantiate(this.mergeItemTemple)
            this.checkMap[tp] = child
            child.active = true
            child.position = GameKit.MergeUtil.tile2px(x, row, GameKit.MergeUtil.DEFAULT_BOARD_LAYOUT)
            child.name = x + '_' + row
            this.mergeItemParent.addChild(child)
        }
    },
    addColumn(){
        let gridSize = GameKit.MergeUtil.DEFAULT_GRID_SIZE;
        let column=this.addMergeColumn
        for(let y=0;y<gridSize.y;y++){
            let tp = column + '_' + y
            if(this.checkMap[tp]){
                // Editor.log(tp, '已经存在,跳过',column,y)
                continue
            }
            // Editor.log(tp, '不存在,添加',column,y)
           
            let child = cc.instantiate(this.mergeItemTemple)
            this.checkMap[tp] = child
            child.name = tp
            child.active = true
            child.position = GameKit.MergeUtil.tile2px(column, y, GameKit.MergeUtil.DEFAULT_BOARD_LAYOUT)
            this.mergeItemParent.addChild(child)
        }
    },

    do_merge_check() {
        this.checkMap = {}
        let itemChilds=this.node.children.filter(child=>child.getComponent(MergeItem));
        let mergeMap={}
        for (let i = 0; i < itemChilds.length; i++) {
            let child = itemChilds[i]
            let p = child.position
            let tp = GameKit.MergeUtil.px2tile(p.x, p.y, GameKit.MergeUtil.DEFAULT_BOARD_LAYOUT)
            if (this.checkMap[tp.x + '_' + tp.y]) {
                Editor.log(child.name, '已经存在', tp.x + '_' + tp.y)
                child.removeFromParent()
                continue
            }
            child.name = tp.x + '_' + tp.y
            this.checkMap[tp.x + '_' + tp.y] = child
            let p2 = GameKit.MergeUtil.tile2px(tp.x, tp.y, GameKit.MergeUtil.DEFAULT_BOARD_LAYOUT)
            child.position = p2
            mergeMap[tp.x + '_' + tp.y] = child.getComponent(MergeItem).GetMergeData()
            let itArr=mergeMap[tp.x + '_' + tp.y].split('_')
            let iconId=parseInt(itArr[0])
            let envStatus=parseInt(itArr[1])
            let additionId=parseInt(itArr[2])
            if(iconId==-1){
                Editor.log('icon不能为-1,请检查', tp.x + '_' + tp.y)
            }
            if(envStatus==-1&&child.getComponent(MergeItem).envIcon.node.active){
                Editor.log('envStatus不能为-1,请检查', tp.x + '_' + tp.y)
            }
            if(additionId==-1&&child.getComponent(MergeItem).additionIcon.node.active){
                Editor.log('additionId不能为-1,请检查', tp.x + '_' + tp.y)
            }
        }
        this.node.width = GameKit.MergeUtil.DEFAULT_BOARD_LAYOUT.nodeSize.x
        this.node.height = GameKit.MergeUtil.DEFAULT_BOARD_LAYOUT.nodeSize.y
        
        // 按 row（y 坐标）输出 log
        // let rows = {};
        // for (let key in mergeMap) {
        //     let parts = key.split('_');
        //     let x = parseInt(parts[0]);
        //     let y = parseInt(parts[1]);
        //     // if (!rows[y]) {
        //     //     rows[y] = [];
        //     // }
        //     // rows[y].push({x: x, key: key, data: mergeMap[key]});
        // }
        
        // // 按 y 坐标排序，然后按 x 坐标排序
        // let sortedRows = Object.keys(rows).sort((a, b) => parseInt(a) - parseInt(b));
        // for (let i = 0; i < sortedRows.length; i++) {
        //     let row = parseInt(sortedRows[i]);
        //     rows[row].sort((a, b) => a.x - b.x);
        //     let rowData = {};
        //     for (let j = 0; j < rows[row].length; j++) {
        //         rowData[rows[row][j].key] = rows[row][j].data;
        //     }
        //     Editor.log('Row ' + row + ':', JSON.stringify(rowData));
        // }
        
        // Editor.log(JSON.stringify(mergeMap))
        //按name排序
        let children = this.mergeItemParent.children
        children.sort((a,b)=>{
            return a.name.localeCompare(b.name)
        })
        for(let i=0;i<children.length;i++){
            let child = children[i]
            child.setSiblingIndex(i)

            
        }
    },
    // LIFE-CYCLE CALLBACKS:

    onLoad() {
        this.checkMap = {}
        // if(!CC_EDITOR){
        //     this.gridParent.removeAllChildren()
        // }
        // 设置单例
        if (__isEditor) {
            var LevelMergeItemEditor = this.constructor;
            LevelMergeItemEditor._instance = this;
        }
    },

    start() {
        if (__isEditor) {
            var self = this;
            setTimeout(function() {
                // 如果设置了 JSON 文件路径，自动加载
                if (self.jsonFilePath && self.jsonFilePath !== '') {
                    self.loadJsonFile();
                }
            }, 150);
        }
    },

    // 加载 JSON 文件并提取 mergeElements 表数据
    loadJsonFile() {
        if (!__isEditor) return;
        
        if (!this.jsonFilePath || this.jsonFilePath === '') {
            Editor.warn('请先设置 JSON 文件路径');
            return;
        }
        
        try {
            var jsonData = _loadMergeJsonData(this.jsonFilePath);
            
            // 获取类构造函数以访问静态变量
            var LevelMergeItemEditor = this.constructor;
            
            // 提取 mergeElements 表数据并建立 icon -> id 的映射
            LevelMergeItemEditor._iconToIdMap = {};
            
            if (jsonData.mergeElements) {
                var mergeElements = jsonData.mergeElements;
                
                // 如果是数组
                if (Array.isArray(mergeElements)) {
                    for (var i = 0; i < mergeElements.length; i++) {
                        var item = mergeElements[i];
                        // 如果 item 是对象，有 icon 和 id 属性
                        if (item && typeof item === 'object' && !Array.isArray(item)) {
                            if (item.icon && item.id !== undefined) {
                                LevelMergeItemEditor._iconToIdMap[item.icon] = item.id;
                            }
                        }
                        // 如果 item 是数组，格式为 [id, ?, icon, ...]
                        else if (Array.isArray(item) && item.length >= 3) {
                            var id = item[0];
                            var icon = item[2];
                            if (icon && id !== undefined) {
                                LevelMergeItemEditor._iconToIdMap[icon] = id;
                            }
                        }
                    }
                }
                // 如果是对象，key 是 id，value 是数组 [id, ?, icon, ...]
                else if (typeof mergeElements === 'object') {
                    for (var key in mergeElements) {
                        var item = mergeElements[key];
                        // 如果 item 是对象，有 icon 和 id 属性
                        if (item && typeof item === 'object' && !Array.isArray(item)) {
                            if (item.icon && item.id !== undefined) {
                                LevelMergeItemEditor._iconToIdMap[item.icon] = item.id;
                            }
                        }
                        // 如果 item 是数组，格式为 [id, ?, icon, ...]
                        else if (Array.isArray(item) && item.length >= 3) {
                            var id = parseInt(key) || item[0]; // 优先使用 key 作为 id，否则使用数组第一个元素
                            var icon = item[2];
                            if (icon && id !== undefined) {
                                LevelMergeItemEditor._iconToIdMap[icon] = id;
                            }
                        }
                    }
                }
            }
            
            Editor.log('成功加载 JSON 数据，找到 ' + Object.keys(LevelMergeItemEditor._iconToIdMap).length + ' 条 mergeElements 记录');
            
        } catch (error) {
            Editor.error('读取 JSON 文件失败:', error.message);
            var LevelMergeItemEditor = this.constructor;
            LevelMergeItemEditor._iconToIdMap = {};
        }
    },


    // update (dt) {},
    });


