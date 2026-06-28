
var AnimType = cc.Enum({
    Disable : 0,                //没有动画
    Alpha : 1,                  //透明度动画，enter是从指定透明度淡入到当前透明度，close是从当前透明度淡出到指定透明度
    Scale : 2,                  //缩放动画，enter是从指定缩放值变化到当前缩放值，close是从当前缩放值变化到指定缩放值
    Pos : 3,                    //位移动画，enter是从指定相对自身坐标移动到当前位置，close是从当前位置移动到指定相对自身坐标
    Size : 4,                   //改变尺寸动画，enter是从指定尺寸变化到当前尺寸，close是从当前尺寸变化到指定尺寸
    Fill : 5,                   //sprite填充动画，enter是从空到满，close是从满到空
    Rotation : 6,               //旋转动画，enter是从指定相对自身角度旋转到当前角度，close是从当前角度旋转到指定相对自身角度
    ScaleAlpha : 21,            //以下为多个动画同时存在
    PosAlpha : 31,
    PosScale : 32,
    PosScaleAlpha : 321,
    SizeAlpha : 41,
    SizeScale : 42,
    SizePos : 43,
    RotationAlpha : 61,
    RotationScale : 62,
    RotationPos : 63,
    CenterDiffuce : 1001,       //位移动画，enter是从本地坐标0，0点移动到当前位置，close是从当前位置移动到本地坐标0，0点
})

var CCEaseTypes = cce.CCEaseTypes

var EnterCloseAnim = cc.Class({
    extends: cc.Component,

    editor: CC_EDITOR && {
        executionOrder: -1,
        inspector: 'packages://entercloseanim/inspector.js',
    } || {
        executionOrder: -1,
    },

    properties: {
        enterAnimType: {
            default: AnimType.Disable,
            type: AnimType,
            animatable: false,
            displayName: "Enter Anim Type",
            tooltip: CC_DEV && '动画类型',
        },
        e_playAwake: {
            default: false,
            displayName: "Play Awake",
            tooltip: CC_DEV && '是否自动播放进入动画',
        },
        e_AnimTime: {
            default: 0.3,
            type: cc.Float,
            displayName: "Anim Time",
            tooltip: CC_DEV && '动画播放时间',
        },
        e_DelayTime: {
            default: 0,
            type: cc.Float,
            displayName: "Delay Time",
            tooltip: CC_DEV && '动画延迟时间',
        },
        e_easeType: {
            default: CCEaseTypes.Types.linear,
            type: CCEaseTypes.Types,
            displayName: "Ease Type",
            animatable: false,
            tooltip: CC_DEV && '缓动类型',
        },
        e_easeRate: {
            default: 0,
            type: cc.Float,
            displayName: "Ease Rate",
            tooltip: CC_DEV && '部分ease类型需要参数 详细参考api文档',
        },
        e_easeBezierP0: {
            default: cc.v2(0, 0),
            displayName: "Bezier p0",
            tooltip: CC_DEV && '贝塞尔曲线缓动坐标p0',
        },
        e_easeBezierP1: {
            default: cc.v2(0, 0),
            displayName: "Bezier p1",
            tooltip: CC_DEV && '贝塞尔曲线缓动坐标p1',
        },
        e_easeBezierP2: {
            default: cc.v2(0, 0),
            displayName: "Bezier p2",
            tooltip: CC_DEV && '贝塞尔曲线缓动坐标p2',
        },
        e_easeBezierP3: {
            default: cc.v2(0, 0),
            displayName: "Bezier p3",
            tooltip: CC_DEV && '贝塞尔曲线缓动坐标p3',
        },
        e_alpha: {
            default: 0,
            type: cc.Integer,
            range: [0, 255, 1],
            slide: true,
            displayName: "Alpha From",
            tooltip: CC_DEV && '透明动画起始透明度（0-255）',
        },
        e_scale: {
            default: cc.v2(0, 0),
            displayName: "Scale From",
            tooltip: CC_DEV && '缩放动画起始缩放值',
        },
        e_dx: {
            default: 0,
            type: cc.Float,
            displayName: "DX",
            tooltip: CC_DEV && '位移动画起始相对坐标x',
        },
        e_dy: {
            default: 0,
            type: cc.Float,
            displayName: "DY",
            tooltip: CC_DEV && '位移动画起始相对坐标y',
        },
        e_width: {
            default: 0,
            type: cc.Float,
            displayName: "Width From",
            tooltip: CC_DEV && '尺寸动画起始宽度',
        },
        e_height: {
            default: 0,
            type: cc.Float,
            displayName: "Height From",
            tooltip: CC_DEV && '尺寸动画起始高度',
        },
        e_rotAngle: {
            default: 0,
            type: cc.Float,
            displayName: "Rotation From",
            tooltip: CC_DEV && '旋转动画起始相对角度',
        },

        ///////////////////////////////

        closeAnimType: {
            default: AnimType.Disable,
            type: AnimType,
            animatable: false,
            displayName: "Close Anim Type",
            tooltip: CC_DEV && '动画类型',
        },
        
        c_AnimTime: {
            default: 0.3,
            type: cc.Float,
            displayName: "Anim Time",
            tooltip: CC_DEV && '动画播放时间',
        },
        c_DelayTime: {
            default: 0,
            type: cc.Float,
            displayName: "Delay Time",
            tooltip: CC_DEV && '动画延迟时间',
        },
        c_easeType: {
            default: CCEaseTypes.Types.linear,
            type: CCEaseTypes.Types,
            displayName: "Ease Type",
            animatable: false,
            tooltip: CC_DEV && '缓动类型',
        },
        c_easeRate: {
            default: 0,
            type: cc.Float,
            displayName: "Ease Rate",
            tooltip: CC_DEV && '部分ease类型需要参数 详细参考api文档',
        },
        c_easeBezierP0: {
            default: cc.v2(0, 0),
            displayName: "Bezier p0",
            tooltip: CC_DEV && '贝塞尔曲线缓动坐标p0',
        },
        c_easeBezierP1: {
            default: cc.v2(0, 0),
            displayName: "Bezier p1",
            tooltip: CC_DEV && '贝塞尔曲线缓动坐标p1',
        },
        c_easeBezierP2: {
            default: cc.v2(0, 0),
            displayName: "Bezier p2",
            tooltip: CC_DEV && '贝塞尔曲线缓动坐标p2',
        },
        c_easeBezierP3: {
            default: cc.v2(0, 0),
            displayName: "Bezier p3",
            tooltip: CC_DEV && '贝塞尔曲线缓动坐标p3',
        },
        c_alpha: {
            default: 0,
            range: [0, 255, 1],
            slide: true,
            type: cc.Integer,
            displayName: "Alpha To",
            tooltip: CC_DEV && '透明动画目标透明度（0-255）',
        },
        c_scale: {
            default: cc.v2(0, 0),
            displayName: "Scale To",
            tooltip: CC_DEV && '缩放动画目标缩放值',
        },
        c_dx: {
            default: 0,
            type: cc.Float,
            displayName: "DX",
            tooltip: CC_DEV && '位移动画目标相对坐标x',
        },
        c_dy: {
            default: 0,
            type: cc.Float,
            displayName: "DY",
            tooltip: CC_DEV && '位移动画目标相对坐标y',
        },
        c_width: {
            default: 0,
            type: cc.Float,
            displayName: "Width To",
            tooltip: CC_DEV && '尺寸动画目标宽度',
        },
        c_height: {
            default: 0,
            type: cc.Float,
            displayName: "Height To",
            tooltip: CC_DEV && '尺寸动画目标高度',
        },
        c_rotAngle: {
            default: 0,
            type: cc.Float,
            displayName: "Rotation To",
            tooltip: CC_DEV && '旋转动画目标相对角度',
        },
    },

    onLoad() {
        if (!this.enabled) return
        this.init()
    },

    init() {
        if (this.inited) return
        CCTools.WidgetsUpdateAlignment(this)
        this.st_opacity = this.node.opacity
        this.st_scaleX = this.node.scaleX
        this.st_scaleY = this.node.scaleY
        this.st_x = this.node.x
        this.st_y = this.node.y
        this.st_width = this.node.width
        this.st_height = this.node.height
        this.st_rotation = this.node.angle
        
        if (this.e_playAwake) {
            this.enterAnim()
        }
        this.inited = true
    },

    start () {
    },

    enterAnim(callback) {
        this.node.stopAllActions()

        let action = this._enterAnim()
        if (action == null) {
            if (callback != null) callback()
            return
        }
        if (callback != null) action = cc.sequence(action, cc.callFunc(function(){callback()}, this))
        this.node.runAction(action)
    },
    _enterAnim() {
        let list = []
        let typeid = this.enterAnimType
        if (typeid < 1000) {
			do {
				let type1 = typeid % 10;
				switch (type1) {
                case AnimType.Alpha:
                    this.node.opacity = this.st_opacity
                    let st_opacity = this.node.opacity
                    this.node.opacity = this.e_alpha
                    list.push(this.getDelayAnim(this.e_DelayTime, cc.fadeTo(this.e_AnimTime, st_opacity).easing(this.getEnterEasing())))
					break;
				case AnimType.Scale:
                    this.node.scaleX = this.st_scaleX
                    this.node.scaleY = this.st_scaleY
                    let st_scaleX = this.node.scaleX
                    let st_scaleY = this.node.scaleY
                    this.node.scaleX = this.e_scale.x === 0 ? 0.001 : this.e_scale.x
                    this.node.scaleY = this.e_scale.y === 0 ? 0.001 : this.e_scale.y
                    list.push(this.getDelayAnim(this.e_DelayTime, cc.scaleTo(this.e_AnimTime, st_scaleX, st_scaleY).easing(this.getEnterEasing())))
					break;
				case AnimType.Pos:
                    this.node.x = this.st_x
                    this.node.y = this.st_y
                    let st_x = this.node.x
                    let st_y = this.node.y
                    this.node.x = st_x + this.e_dx
                    this.node.y = st_y + this.e_dy
                    list.push(this.getDelayAnim(this.e_DelayTime, cc.moveTo(this.e_AnimTime, st_x, st_y).easing(this.getEnterEasing())))
					break;
				case AnimType.Size:
                    this.node.width = this.st_width
                    this.node.height = this.st_height
                    let st_width = this.node.width
                    let st_height = this.node.height
                    this.node.width = this.e_width
                    this.node.height = this.e_height
                    list.push(this.getDelayAnim(this.e_DelayTime, cce.sizeTo(this.e_AnimTime, st_width, st_height).easing(this.getEnterEasing())))
					break;
				case AnimType.Fill:
                    let sprite = target.getComponent(cc.Sprite)
                    if (!!sprite) sprite.fillRange = 0
                    list.push(this.getDelayAnim(this.e_DelayTime, cce.fillIn(this.e_AnimTime).easing(this.getEnterEasing())))
					break;
				case AnimType.Rotation:
                    this.node.angle = this.st_rotation
                    let st_rotation = this.node.angle
                    this.node.rotation += this.c_rotAngle
                    list.push(this.getDelayAnim(this.e_DelayTime, cc.rotateBy(this.e_AnimTime, -this.c_rotAngle).easing(this.getEnterEasing())))
					break;
				}
				typeid = Math.floor(typeid / 10);
			} while (typeid > 0);
		} else {
			switch (this.enterAnimType) {
			case AnimType.CenterDiffuce:
                this.node.x = this.st_x
                this.node.y = this.st_y
                let st_x = this.node.x
                let st_y = this.node.y
                this.node.x = 0
                this.node.y = 0
                list.push(this.getDelayAnim(this.e_DelayTime, cc.moveTo(this.e_AnimTime, st_x, st_y).easing(this.getEnterEasing())))
                break;
            }
        }
        if (list.length < 2) return list[0]
        return cc.spawn(list)
    },

    closeAnim(callback) {
        this.node.stopAllActions()

        let action = this._closeAnim()
        if (action == null) {
            if (callback != null) callback()
            return
        }
        if (callback != null) action = cc.sequence(action, cc.callFunc(function(){callback()}, this))
        this.node.runAction(action)
    },
    _closeAnim() {
        let list = []
        let typeid = this.closeAnimType
        if (typeid < 1000) {
			do {
				let type1 = typeid % 10;
				switch (type1) {
                case AnimType.Alpha:
                    list.push(this.getDelayAnim(this.c_DelayTime, cc.fadeTo(this.c_AnimTime, this.c_alpha).easing(this.getCloseEasing())))
					break;
                case AnimType.Scale:
                    list.push(this.getDelayAnim(this.c_DelayTime, cc.scaleTo(this.c_AnimTime, this.c_scale.x === 0 ? 0.001 : this.c_scale.x, this.c_scale.y === 0 ? 0.001 : this.c_scale.y).easing(this.getCloseEasing())))
					break;
                case AnimType.Pos:
                    list.push(this.getDelayAnim(this.c_DelayTime, cc.moveBy(this.c_AnimTime, this.c_dx, this.c_dy).easing(this.getCloseEasing())))
					break;
				case AnimType.Size:
                    list.push(this.getDelayAnim(this.c_DelayTime, cce.sizeTo(this.c_AnimTime, this.c_width, this.c_height).easing(this.getCloseEasing())))
					break;
				case AnimType.Fill:
                    list.push(this.getDelayAnim(this.c_DelayTime, cce.fillOut(this.c_AnimTime).easing(this.getCloseEasing())))
					break;
                case AnimType.Rotation:
                    list.push(this.getDelayAnim(this.c_DelayTime, cc.rotateBy(this.c_AnimTime, this.c_rotAngle).easing(this.getCloseEasing())))
					break;
				}
				typeid = Math.floor(typeid / 10);
			} while (typeid > 0);
		} else {
			switch (this.closeAnimType) {
			case AnimType.CenterDiffuce:
                list.push(this.getDelayAnim(this.c_DelayTime, cc.moveTo(this.c_AnimTime, 0, 0).easing(this.getCloseEasing())))
                break;
            }
        }
        if (list.length < 2) return list[0]
        return cc.spawn(list)
    },

    getDelayAnim(DelayTime, action) {
        if (DelayTime === 0) return action
        return cc.sequence(cc.delayTime(DelayTime), action)
    },
    getEnterEasing() {
        return CCEaseTypes.GetEasing(this.e_easeType, this.e_easeRate, this.e_easeBezierP0, this.e_easeBezierP1, this.e_easeBezierP2, this.e_easeBezierP3)
    },
    getCloseEasing() {
        return CCEaseTypes.GetEasing(this.c_easeType, this.c_easeRate, this.c_easeBezierP0, this.c_easeBezierP1, this.c_easeBezierP2, this.c_easeBezierP3)
    },

});


//某个节点下的动画全部开始播放

EnterCloseAnim.playEnter = function(node, config) {
    if (!node) return
    node.getComponentsInChildren("EnterCloseAnim").forEach(x2 => {
        if (x2.enabled && x2.node.active) {
            // 如果传入了配置参数，临时修改参数
            if (config) {
                x2.init()
                let _easeType = x2.e_easeType
                let _animTime = x2.e_AnimTime
                let _easeRate = x2.e_easeRate
                
                // 临时设置参数
                if (config.easeType !== undefined) x2.e_easeType = config.easeType
                if (config.animTime !== undefined) x2.e_AnimTime = config.animTime
                if (config.easeRate !== undefined) x2.e_easeRate = config.easeRate
                
                // 播放动画
                x2.enterAnim()
                
                // 恢复原参数（动画已经开始，参数已使用）
                x2.e_easeType = _easeType
                x2.e_AnimTime = _animTime
                x2.e_easeRate = _easeRate
            } else {
                x2.enterAnim()
            }
        }
    });
}
EnterCloseAnim.playEnterImmediately = function(node) {
    if (!node) return
    CCTools.WidgetsUpdateAlignment(node)
    node.getComponentsInChildren("EnterCloseAnim").forEach(x2 => {
        if (x2.enabled && x2.node.active) {
            x2.init()
            let _t = x2.e_AnimTime
            let _d = x2.e_DelayTime
            x2.e_AnimTime = 0.001
            x2.e_DelayTime = 0
            //x2.enterAnim()
            let action = x2._enterAnim()
            x2.node.runAction(action)
            action.step(0.0009)
            x2.e_AnimTime = _t
            x2.e_DelayTime = _d
        }
    });
    //cc.director.getActionManager().update(0.001)
}

EnterCloseAnim.playClose = function(node) {
    if (!node) return
    node.getComponentsInChildren("EnterCloseAnim").forEach(x2 => {
        if (x2.enabled && x2.node.active) {
            x2.closeAnim()
        }
    });
}
EnterCloseAnim.playCloseImmediately = function(node) {
    if (!node) return
    CCTools.WidgetsUpdateAlignment(node)
    node.getComponentsInChildren("EnterCloseAnim").forEach(x2 => {
        if (x2.enabled && x2.node.active) {
            x2.init()
            let _t = x2.c_AnimTime
            let _d = x2.c_DelayTime
            x2.c_AnimTime = 0.001
            x2.c_DelayTime = 0
            //x2.closeAnim()
            let action = x2._closeAnim()
            x2.node.runAction(action)
            action.step(0.0009)
            x2.c_AnimTime = _t
            x2.c_DelayTime = _d
        }
    });
    //cc.director.getActionManager().update(0.0001)
}