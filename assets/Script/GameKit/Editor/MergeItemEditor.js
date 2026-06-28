// Learn cc.Class:
//  - [Chinese] https://docs.cocos.com/creator/manual/zh/scripting/class.html
//  - [English] http://docs.cocos2d-x.org/creator/manual/en/scripting/class.html
// Learn Attribute:
//  - [Chinese] https://docs.cocos.com/creator/manual/zh/scripting/reference/attributes.html
//  - [English] http://docs.cocos2d-x.org/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - [Chinese] https://docs.cocos.com/creator/manual/zh/scripting/life-cycle-callbacks.html
//  - [English] https://www.cocos2d-x.org/docs/creator/manual/en/scripting/life-cycle-callbacks.html

// 确保该类只在编辑器模式下运行，发布后不被打包
// if (CC_EDITOR) {
// 动态枚举用于展示图集内的所有图片名称（至少保留一个占位项避免 Type Error）
var FrameEnum = cc.Enum({ 'None': 0 });
cc.Class({
    extends: cc.Component,
    editor: {
        executeInEditMode: true,
        menu: "Editor-Tools/MergeItemEditor",
    },
    properties: {
        iconId: {
            default: 0,
            tooltip: '图标id',
        },
        doIdChange: {
            get() {
                return false;
            },
            set(v) {
                if (CC_EDITOR) {
                    //根据iconId更改iconAtlas的选项并更改iconSprite图片
                    var self = this;
                    setTimeout(function () {
                        self._applyIconFromId();
                    }, 50);
                }
            }
        },
        iconSprite: {
            type: cc.Sprite,
            default: null,
            tooltip: '图标',
        },

        // 选择一个图集
        iconAtlas: {
            default: null,
            type: cc.SpriteAtlas,
            notify() {
                if (CC_EDITOR) {
                    if (this._suppressMergeItemSync) return;
                    this._rebuildFrameEnumForAtlas('iconAtlas', 'iconFrames');
                    // 根据 iconId 自动应用对应的图片
                    var self = this;
                    setTimeout(function () {
                        self._applyIconFromId();
                    }, 200);
                }
            }
        },
        // 下拉列表：由图集内容动态生成
        iconFrames: {
            default: 0,
            type: FrameEnum,
            animatable: false,
            displayName: "iconFrames",
            tooltip: CC_DEV && '选择图集中的图片',
            visible() {
                return !!this.iconAtlas;
            },
            notify() {
                if (CC_EDITOR) {
                    if (this._suppressMergeItemSync) return;
                    this._applySelectedFrameForAtlas('iconAtlas', 'iconFrames', 'iconSprite');
                    // 更新 iconId
                    this._updateIdFromSelectedFrame('iconAtlas', 'iconFrames', 'iconId');
                }
            }
        },
        showEnv: {
            default: false,
            tooltip: '显示环境图标',
            notify() {
                if (CC_EDITOR) {
                    if (this._suppressMergeItemSync) return;
                    if (this.envIconSprite && this.envIconSprite.node) {
                        this.envIconSprite.node.active = this.showEnv;
                    }
                    // 当 showEnv 为 false 时，强制 showAddition 为 false
                    if (!this.showEnv && this.showAddition) {
                        this.showAddition = false;
                    }
                    // 当 showEnv 为 false 时，将 additionId 设置为 -1
                    if (!this.showEnv) {
                        this.additionId = -1;
                        // 同步更新 MergeItem
                        this._syncMergeItemComponent('additionId', -1);
                    }
                    // 当 showEnv 为 false 时，将 envStatus 设置为 -1
                    if (!this.showEnv) {
                        this.envStatus = -1;
                        // 同步更新 MergeItem
                        this._syncMergeItemComponent('envStatus', -1);
                    } else {
                        // 当 showEnv 为 true 时，让 envStatus 跟随 envIconFrames 的值
                        this._updateEnvStatusFromSelectedFrame('envIconAtlas', 'envIconFrames', 'envStatus');
                    }
                }
            },
        },
        envStatus: {
            tooltip: '环境状态,-1表示没有环境,0表示蜘蛛网,1表示沙子',
            type: cc.Integer,
            default: -1,
            visible() {
                return this.showEnv;
            },
            notify() {
                if (CC_EDITOR) {
                    if (this._suppressMergeItemSync) return;
                    // 当 envStatus 被修改时，同步更新 MergeItem 组件
                    this._syncMergeItemComponent('envStatus', this.envStatus);
                }
            }
        },

        envIconSprite: {
            type: cc.Sprite,
            default: null,
            tooltip: '环境图标',
            visible() {
                return this.showEnv;
            },
        },

        envIconAtlas: {
            default: null,
            type: cc.SpriteAtlas,
            visible() {
                return this.showEnv;
            },
            notify() {
                if (CC_EDITOR) {
                    if (this._suppressMergeItemSync) return;
                    this._rebuildFrameEnumForAtlas('envIconAtlas', 'envIconFrames');
                }
            }
        },
        envIconFrames: {
            default: 0,
            type: FrameEnum,
            animatable: false,
            displayName: "envIconFrames",
            tooltip: CC_DEV && '选择图集中的图片',
            visible() {
                return this.showEnv && !!this.envIconAtlas;
            },
            notify() {
                if (CC_EDITOR) {
                    if (this._suppressMergeItemSync) return;
                    this._applySelectedFrameForAtlas('envIconAtlas', 'envIconFrames', 'envIconSprite');
                    // 更新 envStatus
                    this._updateEnvStatusFromSelectedFrame('envIconAtlas', 'envIconFrames', 'envStatus');
                }
            }
        },
        showAddition: {
            default: false,
            tooltip: '显示附加奖励图标',
            visible() {
                return this.showEnv;
            },
            notify() {
                if (CC_EDITOR) {
                    if (this._suppressMergeItemSync) return;
                    if (this.additionIconSprite && this.additionIconSprite.node) {
                        this.additionIconSprite.node.active = this.showEnv && this.showAddition;
                    }
                    // 当 showAddition 为 false 时，将 additionId 设置为 -1
                    if (!this.showAddition) {
                        this.additionId = -1;
                        // 同步更新 MergeItem
                        this._syncMergeItemComponent('additionId', -1);
                    } else {
                        // 当 showAddition 为 true 时，更新 additionId
                        this._updateIdFromSelectedFrame('additionIconAtlas', 'additionIconFrames', 'additionId');
                    }
                }
            },
        },
        additionId: {
            default: 0,
            tooltip: '附加奖励id',
            visible() {
                return this.showEnv && this.showAddition;
            },
        },
        doAdditionIdChange: {
            visible() {
                return this.showEnv && this.showAddition;
            },
            get() {
                return false;
            },
            set(v) {
                if (CC_EDITOR) {
                    // 根据 additionId 更改 additionIconAtlas 的选项并更改 additionIconSprite 图片
                    var self = this;
                    setTimeout(function () {
                        self._applyAdditionIconFromId();
                    }, 50);
                }
            }
        },

        additionIconSprite: {
            type: cc.Sprite,
            default: null,
            tooltip: '附加奖励图标',
            visible() {
                return this.showEnv && this.showAddition;
            },
        },

        additionIconAtlas: {
            default: null,
            type: cc.SpriteAtlas,
            visible() {
                return this.showEnv && this.showAddition;
            },
            notify() {
                if (CC_EDITOR) {
                    if (this._suppressMergeItemSync) return;
                    this._rebuildFrameEnumForAtlas('additionIconAtlas', 'additionIconFrames');
                    // additionIconFrames 有 None，默认值为 0（None），不需要自动应用
                }
            }
        },
        additionIconFrames: {
            default: 0,
            type: FrameEnum,
            animatable: false,
            displayName: "additionIconFrames",
            tooltip: CC_DEV && '选择图集中的图片',
            visible() {
                return this.showEnv && this.showAddition && !!this.additionIconAtlas;
            },
            notify() {
                if (CC_EDITOR) {
                    if (this._suppressMergeItemSync) return;
                    this._applySelectedFrameForAtlas('additionIconAtlas', 'additionIconFrames', 'additionIconSprite');
                    // 只有当 showAddition 为 true 时才更新 additionId
                    if (this.showAddition) {
                        this._updateIdFromSelectedFrame('additionIconAtlas', 'additionIconFrames', 'additionId');
                    }
                }
            }
        },

        // 下拉列表：由图集内容动态生成（在自定义 inspector 中显示，这里完全移除，改用内部变量）
        // frame 属性已移除，改用 _frameIndex 内部变量存储

        // foo: {
        //     // ATTRIBUTES:
        //     default: null,        // The default value will be used only when the component attaching
        //                           // to a node for the first time
        //     type: cc.SpriteFrame, // optional, default is typeof default
        //     serializable: true,   // optional, default is true
        // },
        // bar: {
        //     get () {
        //         return this._bar;
        //     },
        //     set (value) {
        //         this._bar = value;
        //     }
        // },
    },

    start() {
        if (CC_EDITOR) {
            var self = this;
            setTimeout(function () {
                if (self._skipInitialEditorRefresh) return;
                if (self._suppressMergeItemSync) return;
                // 初始化所有三个 atlas
                if (self.iconAtlas) {
                    self._rebuildFrameEnumForAtlas('iconAtlas', 'iconFrames');
                    // iconFrames 有 None，默认值为 0（None），根据当前值应用
                    self._applySelectedFrameForAtlas('iconAtlas', 'iconFrames', 'iconSprite');
                }
                if (self.envIconAtlas) {
                    self._rebuildFrameEnumForAtlas('envIconAtlas', 'envIconFrames');
                    // 应用默认帧到 envIconSprite
                    if (self.showEnv) {
                        self._applySelectedFrameForAtlas('envIconAtlas', 'envIconFrames', 'envIconSprite');
                    }
                }
                if (self.additionIconAtlas) {
                    self._rebuildFrameEnumForAtlas('additionIconAtlas', 'additionIconFrames');
                    // additionIconFrames 有 None，默认值为 0（None），根据当前值应用
                    if (self.showEnv && self.showAddition) {
                        self._applySelectedFrameForAtlas('additionIconAtlas', 'additionIconFrames', 'additionIconSprite');
                    }
                }
                // 初始化 envIconSprite 的 node active 状态
                if (self.envIconSprite && self.envIconSprite.node) {
                    self.envIconSprite.node.active = self.showEnv;
                }
                // 当 showEnv 为 false 时，强制 showAddition 为 false
                if (!self.showEnv && self.showAddition) {
                    self.showAddition = false;
                }
                // 当 showEnv 为 false 时，将 envStatus 设置为 -1，additionId 设置为 -1
                if (!self.showEnv) {
                    self.envStatus = -1;
                    // 同步更新 MergeItem
                    self._syncMergeItemComponent('envStatus', -1);
                    self.additionId = -1;
                    self._syncMergeItemComponent('additionId', -1);
                } else {
                    // 当 showEnv 为 true 时，让 envStatus 跟随 envIconFrames 的值
                    self._updateEnvStatusFromSelectedFrame('envIconAtlas', 'envIconFrames', 'envStatus');
                }
                // 初始化 additionIconSprite 的 node active 状态
                if (self.additionIconSprite && self.additionIconSprite.node) {
                    self.additionIconSprite.node.active = self.showEnv && self.showAddition;
                }
                // 当 showAddition 为 false 时，将 additionId 设置为 -1
                if (!self.showAddition) {
                    self.additionId = -1;
                    // 同步更新 MergeItem
                    self._syncMergeItemComponent('additionId', -1);
                } else {
                    // 当 showAddition 为 true 时，更新 additionId
                    self._updateIdFromSelectedFrame('additionIconAtlas', 'additionIconFrames', 'additionId');
                }
            }, 150);
        }
    },

    // update (dt) {},

    // 通用的：根据 atlas 重建帧列表和枚举
    // atlasPropName: atlas 属性名，如 'iconAtlas'
    // framesPropName: frames 属性名，如 'iconFrames'
    _rebuildFrameEnumForAtlas(atlasPropName, framesPropName) {
        if (!CC_EDITOR) return;

        var atlas = this[atlasPropName];
        if (!atlas) return;

        // 从图集读取真实数据
        var spriteFrames = atlas.getSpriteFrames() || [];
        var names = [];
        for (var i = 0; i < spriteFrames.length; i++) {
            var sf = spriteFrames[i];
            var name = sf && (sf.name || sf._name);
            if (name) {
                names.push(name);
            }
        }
        // 排序以便易于查找
        names.sort();

        // 存储帧名称列表（为每个 atlas 单独存储）
        var frameNamesKey = '_frameNames_' + atlasPropName;
        this[frameNamesKey] = names;

        // 构建枚举映射（key 必须是合法标识符）
        var enumMap = {};
        // 判断是否为需要移除 None 的 frames（只有 envIconFrames）
        var framesWithoutNone = ['envIconFrames'];
        var hasNone = framesWithoutNone.indexOf(framesPropName) === -1;

        if (hasNone) {
            // 添加 None 选项（只有不在列表中的 frames 才添加）
            enumMap['None'] = 0;
        }

        for (var j = 0; j < names.length; j++) {
            // 将帧名转换为合法的枚举 key（移除所有特殊字符）
            var rawName = String(names[j] || '');
            var key = '';
            // 逐个字符处理，只保留字母、数字和下划线
            for (var k = 0; k < rawName.length; k++) {
                var char = rawName.charAt(k);
                if ((char >= 'a' && char <= 'z') ||
                    (char >= 'A' && char <= 'Z') ||
                    (char >= '0' && char <= '9') ||
                    char === '_') {
                    key += char;
                } else {
                    key += '_';
                }
            }
            // 确保以字母或下划线开头
            if (!key || key.length === 0 || (!(key.charAt(0) >= 'a' && key.charAt(0) <= 'z') &&
                !(key.charAt(0) >= 'A' && key.charAt(0) <= 'Z') &&
                key.charAt(0) !== '_')) {
                key = 'Frame_' + key;
            }
            // 如果 key 仍然为空，使用索引
            if (!key || key.length === 0) {
                key = 'Frame_' + j;
            }
            // 避免重名
            var originalKey = key;
            var counter = 0;
            while (enumMap.hasOwnProperty(key)) {
                counter++;
                key = originalKey + '_' + counter;
            }
            // 使用转换后的 key
            // 如果是不需要 None 的 frames，值从 0 开始；否则从 1 开始（0 保留给 None）
            enumMap[key] = hasNone ? j + 1 : j;
        }

        // 保存当前值，避免更新枚举时丢失
        var currentValue = this[framesPropName];
        var frameNamesKey = '_frameNames_' + atlasPropName;
        var hadPreviousFrames = !!(this[frameNamesKey] && this[frameNamesKey].length > 0);

        // 检查值是否有效
        var isValueValid = false;
        if (currentValue !== undefined && currentValue !== null && !isNaN(currentValue)) {
            var maxValue = hasNone ? names.length : (names.length - 1);
            var minValue = 0;
            if (currentValue >= minValue && currentValue <= maxValue) {
                isValueValid = true;
            }
        }

        // 处理值的设置：
        if (!hasNone) {
            // 不需要 None 的 frames（iconFrames, envIconFrames, additionIconFrames），值从 0 开始
            // 1. 如果值无效（未初始化或超出范围），且有帧可用，自动设置为第一个帧（0）
            // 2. 如果值无效且没有帧，设置为 0
            if (!isValueValid) {
                currentValue = 0; // 第一个帧的索引是 0
            }
        } else {
            // 其他 frames 有 None，值从 1 开始（0 是 None）
            // 1. 如果值无效（未初始化或超出范围），且有帧可用，自动设置为第一个帧
            // 2. 如果值无效且没有帧，设置为 0
            // 3. 如果值是有效的 0，且之前没有帧列表（首次初始化），且有帧可用，设置为第一个帧
            // 4. 如果值是有效的 0，且之前有帧列表（用户选择了 None），保留 0
            // 5. 如果值有效且不为 0，保持原值不变
            if (!isValueValid) {
                if (names.length > 0) {
                    currentValue = 1;
                } else {
                    currentValue = 0;
                }
            } else if (currentValue === 0 && !hadPreviousFrames && names.length > 0) {
                // 首次初始化时，如果值是 0（默认值）且有帧可用，设置为第一个帧
                currentValue = 1;
            }
        }
        // 其他情况保持原值不变

        // 动态更新枚举列表
        var self = this;
        var tryUpdateEnum = function () {
            try {
                // @ts-ignore
                if (cc.Class && cc.Class.Attr && cc.Class.Attr.setClassAttr && cc.Enum) {
                    // 先创建枚举对象，确保所有 key 都是合法的
                    var tempEnum = cc.Enum(enumMap);
                    if (!tempEnum) {
                        Editor.log('Failed to create enum from enumMap');
                        return false;
                    }

                    // 获取类构造函数（不是实例）
                    var ClassConstructor = self.constructor;
                    if (!ClassConstructor) {
                        Editor.log('Class constructor not found');
                        return false;
                    }

                    // @ts-ignore
                    if (cc.Enum.getList) {
                        // @ts-ignore
                        var enumList = cc.Enum.getList(tempEnum);
                        if (enumList && enumList.length > 0) {
                            // @ts-ignore
                            cc.Class.Attr.setClassAttr(ClassConstructor, framesPropName, 'enumList', enumList);
                        } else {
                            Editor.log('enumList is empty or invalid');
                            return false;
                        }
                    } else {
                        // 如果没有 getList 方法，直接使用枚举对象
                        // @ts-ignore
                        cc.Class.Attr.setClassAttr(ClassConstructor, framesPropName, 'type', tempEnum);
                    }
                    // 更新枚举后，重新设置 frames 的值
                    self[framesPropName] = currentValue;
                    return true;
                } else {
                    Editor.log('cc.Class.Attr.setClassAttr not available');
                    return false;
                }
            } catch (e) {
                Editor.log('Failed to update enum list:', e, e.message || e);
                return false;
            }
        };

        // 尝试更新，如果失败则延迟重试
        if (!tryUpdateEnum()) {
            // 延迟重试，给属性系统更多时间初始化
            setTimeout(function () {
                if (!tryUpdateEnum()) {
                    // 再次重试
                    setTimeout(function () {
                        tryUpdateEnum();
                    }, 200);
                }
            }, 100);
        }

        // 刷新 Inspector
        if (this.node && Editor && Editor.Utils && Editor.Utils.refreshSelectedInspector) {
            Editor.Utils.refreshSelectedInspector('node', this.node.uuid);
        }
    },

    // 通用的：将所选图片应用到 sprite
    // atlasPropName: atlas 属性名，如 'iconAtlas'
    // framesPropName: frames 属性名，如 'iconFrames'
    // spritePropName: sprite 属性名，如 'iconSprite'
    _applySelectedFrameForAtlas(atlasPropName, framesPropName, spritePropName) {
        if (!CC_EDITOR) return;

        var atlas = this[atlasPropName];
        var sprite = this[spritePropName];
        if (!atlas || !sprite) {
            sprite.spriteFrame = null;
            return;
        }

        // 获取对应的帧名称列表
        var frameNamesKey = '_frameNames_' + atlasPropName;
        var names = this[frameNamesKey];
        if (!names || !names.length) {
            sprite.spriteFrame = null;
            return;
        }

        // 判断是否为不需要 None 的 frames（只有 envIconFrames）
        var framesWithoutNone = ['envIconFrames'];
        var hasNone = framesWithoutNone.indexOf(framesPropName) === -1;

        // frames 的值处理：
        // 不需要 None 的 frames: 0+ 直接表示对应的帧索引
        // 其他 frames: 0 表示 None，1+ 表示对应的帧索引（需要减1）
        var enumValue = this[framesPropName] | 0;
        var idx;
        if (!hasNone) {
            // 不需要 None 的 frames，值直接是索引
            if (enumValue < 0 || enumValue >= names.length) {
                sprite.spriteFrame = null;
                return;
            }
            idx = enumValue;
        } else {
            // 其他 frames 有 None，0 表示 None
            if (enumValue <= 0) {
                sprite.spriteFrame = null;
                return; // None 或无效值
            }
            idx = enumValue - 1; // 转换为数组索引
            if (idx < 0 || idx >= names.length) {
                sprite.spriteFrame = null;
                return;
            }
        }

        var name = names[idx];

        // 应用选中的帧到 sprite
        var spriteFrame = atlas.getSpriteFrame(name);
        if (sprite) {
            sprite.spriteFrame = spriteFrame;
        }
    },

    _refreshInspectorSafely() {
        if (typeof Editor === 'undefined') return;
        // 刷新 Inspector 以显示新的枚举下拉选项
        if (Editor.Utils && Editor.Utils.refreshInspector) {
            Editor.Utils.refreshInspector();
        }
    },

    // 根据图片名字查找 mergeId（使用 LevelMergeItemEditor 的静态方法）
    _findMergeIdByIconName(iconName) {
        if (!CC_EDITOR || !iconName) {
            return 0;
        }

        try {
            var LevelMergeItemEditor = require('./LevelMergeItemEditor');
            return LevelMergeItemEditor.findIdByIconName(iconName);
        } catch (e) {
            Editor.warn('无法获取 LevelMergeItemEditor:', e.message);
            return 0;
        }
    },

    // 根据 id 查找对应的图片名称（反向查找，既可用于 iconId 也可用于 additionId）
    _findIconNameById(iconId) {
        if (!CC_EDITOR || !iconId || iconId <= 0) {
            return null;
        }

        try {
            var LevelMergeItemEditor = require('./LevelMergeItemEditor');
            var iconToIdMap = LevelMergeItemEditor.getIconToIdMap();
            if (!iconToIdMap) {
                return null;
            }

            // 遍历映射，找到 id 匹配的 icon 名称
            for (var iconName in iconToIdMap) {
                if (iconToIdMap[iconName] === iconId) {
                    return iconName;
                }
            }
            return null;
        } catch (e) {
            Editor.warn('无法获取 LevelMergeItemEditor:', e.message);
            return null;
        }
    },

    // 根据 iconId 应用对应的图片到 iconSprite
    _applyIconFromId() {
        if (!CC_EDITOR) return;

        // 如果 iconId 无效或 iconAtlas 未设置，直接返回
        if (!this.iconId || this.iconId <= 0 || !this.iconAtlas) {
            return;
        }

        // 如果数据未加载，尝试从 LevelMergeItemEditor 获取实例并加载
        try {
            var LevelMergeItemEditor = require('./LevelMergeItemEditor');
            if (!LevelMergeItemEditor.isDataLoaded()) {
                var loader = LevelMergeItemEditor.getInstance();
                if (loader && loader.jsonFilePath && loader.jsonFilePath !== '') {
                    loader.loadJsonFile();
                }
            }
        } catch (e) {
            // 忽略错误
        }

        // 根据 iconId 查找对应的图片名称
        var iconName = this._findIconNameById(this.iconId);
        if (!iconName) {
            // Editor.warn('未找到 iconId 对应的图片名称:', this.iconId);
            return;
        }

        // 获取帧名称列表
        var frameNamesKey = '_frameNames_iconAtlas';
        var names = this[frameNamesKey];
        if (!names || !names.length) {
            // 如果帧名称列表还未生成，先重建
            this._rebuildFrameEnumForAtlas('iconAtlas', 'iconFrames');
            // 延迟重试
            var self = this;
            setTimeout(function () {
                self._applyIconFromId();
            }, 100);
            return;
        }

        // 在帧名称列表中查找对应的索引
        var frameIndex = -1;
        for (var i = 0; i < names.length; i++) {
            if (names[i] === iconName) {
                frameIndex = i;
                break;
            }
        }

        if (frameIndex < 0) {
            // Editor.warn('在图集中未找到图片:', iconName);
            return;
        }

        // iconFrames 有 None，所以索引需要加1（0 是 None，1+ 是实际帧）
        var enumValue = frameIndex + 1;

        // 设置 iconFrames 的值（这会触发 notify，自动应用到 iconSprite）
        this.iconFrames = enumValue;
    },

    // 根据 additionId 应用对应的图片到 additionIconSprite
    _applyAdditionIconFromId() {
        if (!CC_EDITOR) return;

        // 如果 additionId 无效或 additionIconAtlas 未设置，直接返回
        if (!this.additionId || this.additionId <= 0 || !this.additionIconAtlas) {
            return;
        }

        // 如果数据未加载，尝试从 LevelMergeItemEditor 获取实例并加载
        try {
            var LevelMergeItemEditor = require('./LevelMergeItemEditor');
            if (!LevelMergeItemEditor.isDataLoaded()) {
                var loader = LevelMergeItemEditor.getInstance();
                if (loader && loader.jsonFilePath && loader.jsonFilePath !== '') {
                    loader.loadJsonFile();
                }
            }
        } catch (e) {
            // 忽略错误
        }

        // 根据 additionId 查找对应的图片名称
        var iconName = this._findIconNameById(this.additionId);
        if (!iconName) {
            return;
        }

        // 获取帧名称列表（使用 additionIconAtlas 对应的列表）
        var frameNamesKey = '_frameNames_additionIconAtlas';
        var names = this[frameNamesKey];
        if (!names || !names.length) {
            // 如果帧名称列表还未生成，先重建
            this._rebuildFrameEnumForAtlas('additionIconAtlas', 'additionIconFrames');
            // 延迟重试
            var self = this;
            setTimeout(function () {
                self._applyAdditionIconFromId();
            }, 100);
            return;
        }

        // 在帧名称列表中查找对应的索引
        var frameIndex = -1;
        for (var i = 0; i < names.length; i++) {
            if (names[i] === iconName) {
                frameIndex = i;
                break;
            }
        }

        if (frameIndex < 0) {
            return;
        }

        // additionIconFrames 有 None，所以索引需要加1（0 是 None，1+ 是实际帧）
        var enumValue = frameIndex + 1;

        // 设置 additionIconFrames 的值（这会触发 notify，自动应用到 additionIconSprite）
        this.additionIconFrames = enumValue;
    },

    // 根据选中的帧更新指定的 ID 属性（iconId 或 additionId）
    _updateIdFromSelectedFrame(atlasPropName, framesPropName, idPropName) {
        if (!CC_EDITOR) return;
        if (this._suppressMergeItemSync) return;

        var atlas = this[atlasPropName];
        if (!atlas) {
            this[idPropName] = -1;
            return;
        }

        // 获取对应的帧名称列表
        var frameNamesKey = '_frameNames_' + atlasPropName;
        var names = this[frameNamesKey];
        if (!names || !names.length) {
            this[idPropName] = -1;
            return;
        }

        // 获取当前选中的帧索引
        var enumValue = this[framesPropName] | 0;
        if (enumValue <= 0) {
            this[idPropName] = -1;
            return;
        }

        var idx = enumValue - 1;
        if (idx < 0 || idx >= names.length) {
            this[idPropName] = -1;
            return;
        }

        // 获取图片名字
        var iconName = names[idx];

        // 如果数据未加载，尝试从 LevelMergeItemEditor 获取实例并加载
        try {
            var LevelMergeItemEditor = require('./LevelMergeItemEditor');
            if (!LevelMergeItemEditor.isDataLoaded()) {
                var loader = LevelMergeItemEditor.getInstance();
                if (loader && loader.jsonFilePath && loader.jsonFilePath !== '') {
                    loader.loadJsonFile();
                }
            }
        } catch (e) {
            // 忽略错误
        }

        // 查找对应的 id
        var foundId = this._findMergeIdByIconName(iconName);
        if (foundId > 0) {
            this[idPropName] = foundId;
            // Editor.log('找到 ' + idPropName + ':', foundId, '对应图片:', iconName);
        } else {
            this[idPropName] = -1;
            // Editor.warn('未找到图片对应的 ' + idPropName + ':', iconName);
        }

        // 同步更新 node 下 MergeItem 组件的对应属性
        this._syncMergeItemComponent(idPropName, foundId > 0 ? foundId : -1);
    },

    // 同步更新 node 下 MergeItem 组件的属性
    _syncMergeItemComponent(idPropName, idValue) {
        if (!CC_EDITOR || !this.node) return;
        if (this._suppressMergeItemSync) return;

        // 获取 MergeItem 组件，尝试多种方式
        var MergeItemComponent = null;

        // 方式1: 通过组件名获取
        MergeItemComponent = this.node.getComponent('MergeItem');

        // 方式2: 如果方式1失败，尝试通过 require 获取组件类
        if (!MergeItemComponent) {
            try {
                var MergeItem = require('../../game/merge/MergeItem');
                MergeItemComponent = this.node.getComponent(MergeItem);
            } catch (e) {
                // 忽略错误，继续尝试其他方式
            }
        }

        // 方式3: 遍历所有组件查找
        if (!MergeItemComponent && this.node._components) {
            var components = this.node._components;
            for (var i = 0; i < components.length; i++) {
                var comp = components[i];
                if (comp && comp.constructor) {
                    var compName = comp.constructor.name || comp.constructor.__className__;
                    if (compName === 'MergeItem' || compName === 'de3097bZDlKNaynb3wASKFJ') {
                        MergeItemComponent = comp;
                        break;
                    }
                }
            }
        }

        if (MergeItemComponent) {
            // 根据 idPropName 更新对应的属性
            if (idPropName === 'iconId') {
                MergeItemComponent.mergeId = idValue;
            } else if (idPropName === 'additionId') {
                MergeItemComponent.addtionId = idValue; // 注意：MergeItem 中是 addtionId 不是 additionId
            } else if (idPropName === 'envStatus') {
                MergeItemComponent.envStatus = idValue;
            }
        }
    },

    // 根据选中的帧更新 envStatus
    _updateEnvStatusFromSelectedFrame(atlasPropName, framesPropName, statusPropName) {
        if (!CC_EDITOR) return;

        // 当 showEnv 为 false 时，envStatus 为 -1
        if (!this.showEnv) {
            this[statusPropName] = -1;
            this._syncMergeItemComponent(statusPropName, -1);
            return;
        }

        // 当 showEnv 为 true 时，envStatus = envIconFrames 的选择索引
        var atlas = this[atlasPropName];
        if (!atlas) {
            this[statusPropName] = -1;
            this._syncMergeItemComponent(statusPropName, -1);
            return;
        }

        // 获取对应的帧名称列表，用来做索引有效性检查
        var frameNamesKey = '_frameNames_' + atlasPropName;
        var names = this[frameNamesKey];
        if (!names || !names.length) {
            this[statusPropName] = -1;
            this._syncMergeItemComponent(statusPropName, -1);
            return;
        }

        // envIconFrames 不带 None，值本身就是索引
        var enumValue = this[framesPropName] | 0;
        if (enumValue < 0 || enumValue >= names.length) {
            this[statusPropName] = -1;
            this._syncMergeItemComponent(statusPropName, -1);
            return;
        }

        // envStatus 直接等于当前帧索引
        var envStatusValue = enumValue;
        this[statusPropName] = envStatusValue;
        // 同步更新 MergeItem
        this._syncMergeItemComponent(statusPropName, envStatusValue);
    },
});
// }
