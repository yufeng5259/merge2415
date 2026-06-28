var CCTools = {}

const LongScreenFit = require("LongScreenFit")
const ThirdMenuFit = require("ThirdMenuFit")

//立即更新widget适配
CCTools.WidgetUpdateAlignment = function(target) {
    if (CC_EDITOR) return false

    let changed = false

    // LongScreenFit
    let lsf = target.getComponent(LongScreenFit)
    if (lsf != null && lsf.enabled) {
        lsf.onLoad()
        lsf.enabled = false

        changed = true
    }

    // cc.Widget
    let widget = target.getComponent(cc.Widget)
    if (widget != null && widget.enabled) {
        widget.updateAlignment()
        if (widget.alignMode == cc.Widget.AlignMode.ONCE || widget.alignMode == cc.Widget.AlignMode.ON_WINDOW_RESIZE) {
            widget.enabled = false
        }

        changed = true
    }

    // ThirdMenuFit
    let tmf = target.getComponent(ThirdMenuFit)
    if (tmf != null && tmf.enabled) {
        tmf.onLoad()
        tmf.enabled = false
        changed = true
    }

    return changed
}
//更新所有子节点widget
CCTools.WidgetsUpdateAlignment = function(target) {
    target.getComponentsInChildren(cc.Widget).forEach((x) => {
        CCTools.WidgetUpdateAlignment(x)
    })
}

//重置图片到初始尺寸
CCTools.ResizeSprite = function(sprite) {
    if (!sprite || !sprite.node) return
    sprite = sprite.getComponent(cc.Sprite)
    if (!sprite) return
    if (!sprite.spriteFrame) return
    var rect = sprite.spriteFrame.getRect();
    sprite.node.setContentSize(rect.width, rect.height);
}

// 从参数设置node
CCTools.SetNodeByParam = function(node, param) {
    if (!node || !param) return
    node = node.node
    if (!node) return

    if (param.active != null) node.active = param.active
    if (param.x != null) node.x = param.x
    if (param.y != null) node.y = param.y
    if (param.rotation != null) node.rotation = param.rotation
    if (param.anchorX != null) node.anchorX = param.anchorX
    if (param.anchorY != null) node.anchorY = param.anchorY
    if (param.skewX != null) node.skewX = param.skewX
    if (param.skewY != null) node.skewY = param.skewY
    if (param.scaleX != null) node.scaleX = param.scaleX
    if (param.scaleY != null) node.scaleY = param.scaleY
    if (param.scale != null) {node.scaleX = param.scale;node.scaleY = param.scale}
    if (param.width != null) node.width = param.width
    if (param.height != null) node.height = param.height
    if (param.color != null) node.color = cc.color(param.color[0], param.color[1], param.color[2])
    if (param.opacity != null) node.opacity = param.opacity

    if (param.label != null) {
        let label = node.getComponent(cc.Label) || node.getComponent(cc.RichText)
        if (label == null) {
            if (param.label.string && GameKit.i18n.sel(param.label.string).contains("</")) label = node.addComponent(cc.RichText)
            else label = node.addComponent(cc.Label)
        }
        if (param.label.string != null) label.string = GameKit.i18n.sel(param.label.string)
        if (param.label.fontSize != null) label.fontSize = param.label.fontSize
        if (param.label.lineHeight != null) label.lineHeight = param.label.lineHeight
        if (param.label.maxWidth != null) label.maxWidth = param.label.maxWidth
        if (param.label.maxLines != null) label.maxLines = param.label.maxLines
    }

    if (param.outline != null) {
        let labelOutline = node.getComponent(cc.LabelOutline)
        if (!labelOutline) {
            labelOutline = node.addComponent(cc.LabelOutline)
            let label = node.getComponent(cc.Label)
            if (label) label.cacheMode = cc.Label.CacheMode.None
        }
        if (labelOutline) {
            if (param.outline.color != null) labelOutline.color = cc.color(param.outline.color[0], param.outline.color[1], param.outline.color[2])
            if (param.outline.width != null) labelOutline.width = param.outline.width
        }
    }
    if (param.shadow != null) {
        let labelShadow = node.getComponent("LabelShadow")
        if (!labelShadow) {
            labelShadow = node.addComponent("LabelShadow")
            let label = node.getComponent(cc.Label)
            if (label) label.cacheMode = cc.Label.CacheMode.None
        }
        if (labelShadow) {
            if (param.shadow.color != null) labelShadow.color = cc.color(param.shadow.color[0], param.shadow.color[1], param.shadow.color[2])
            if (param.shadow.opacity != null) labelShadow.opacity = param.shadow.opacity
            if (param.shadow.dx != null) labelShadow.dx = param.shadow.dx
            if (param.shadow.dy != null) labelShadow.dy = param.shadow.dy
        }
    }

    if (param.sprite != null) {
        let sprite = node.getComponent(cc.Sprite)
        if (sprite == null) sprite = node.addComponent(cc.Sprite)
        let img = param.sprite.image
        if (img && !CC_EDITOR) {
            if (img.startsWith("http")) {
                cce.loaderLoad({url: img, type: "png"}, function (err, v) {
                    if (err != null) { Logs.Warning(err); return }
                    if (!sprite || !node) return
                    sprite.spriteFrame = new cc.SpriteFrame(v)
                }.bind(this))
            } else {
                let resName = 'res/Activity/images/' + img
                cce.loadRes(resName, cc.SpriteFrame, function (err, v) {
                    if (err != null) { Logs.Warning(err); return }
                    if (!sprite || !node) return
                    sprite.spriteFrame = v
                }.bind(this))
            }
        }
    }
    if (param.blinkAnim != null) {
        let blinkAnim = node.getComponent("BlinkAnim")
        if (blinkAnim == null) blinkAnim = node.addComponent("BlinkAnim")
        if (param.blinkAnim.minAlpha != null) blinkAnim.minAlpha = param.blinkAnim.minAlpha
        if (param.blinkAnim.maxAlpha != null) blinkAnim.maxAlpha = param.blinkAnim.maxAlpha
        if (param.blinkAnim.duration != null) blinkAnim.duration = param.blinkAnim.duration
        if (param.blinkAnim.delay != null) blinkAnim.delay = param.blinkAnim.delay
    }
    if (param.moveAnim != null) {
        let moveAnim = node.getComponent("MoveAnim")
        if (moveAnim == null) moveAnim = node.addComponent("MoveAnim")
        if (param.moveAnim.dis != null) moveAnim.dis = param.moveAnim.dis
        if (param.moveAnim.disx != null) moveAnim.disx = param.moveAnim.disx
        if (param.moveAnim.time != null) moveAnim.time = param.moveAnim.time
        if (param.moveAnim.delay != null) moveAnim.delay = param.moveAnim.delay
    }
    if (param.loopMoveAnim != null) {
        let loopMoveAnim = node.getComponent("LoopMoveAnim")
        if (loopMoveAnim == null) loopMoveAnim = node.addComponent("LoopMoveAnim")
        if (param.loopMoveAnim.disy != null) loopMoveAnim.disy = param.loopMoveAnim.disy
        if (param.loopMoveAnim.disx != null) loopMoveAnim.disx = param.loopMoveAnim.disx
        if (param.loopMoveAnim.time != null) loopMoveAnim.time = param.loopMoveAnim.time
        if (param.loopMoveAnim.delay != null) loopMoveAnim.delay = param.loopMoveAnim.delay
    }
    if (param.rotateAnim != null) {
        let rotateAnim = node.getComponent("RotateAnim")
        if (rotateAnim == null) rotateAnim = node.addComponent("RotateAnim")
        if (param.rotateAnim.clockwise != null) rotateAnim.clockwise = param.rotateAnim.clockwise
        if (param.rotateAnim.outDegree != null) rotateAnim.outDegree = param.rotateAnim.outDegree
        if (param.rotateAnim.step != null) rotateAnim.step = param.rotateAnim.step
        if (param.rotateAnim.time != null) rotateAnim.time = param.rotateAnim.time
        if (param.rotateAnim.delay != null) rotateAnim.delay = param.rotateAnim.delay
    }
    if (param.scaleAnim != null) {
        let scaleAnim = node.getComponent("ScaleAnim")
        if (scaleAnim == null) scaleAnim = node.addComponent("ScaleAnim")
        if (param.scaleAnim.minX != null) scaleAnim.minX = param.scaleAnim.minX
        if (param.scaleAnim.maxX != null) scaleAnim.maxX = param.scaleAnim.maxX
        if (param.scaleAnim.minY != null) scaleAnim.minY = param.scaleAnim.minY
        if (param.scaleAnim.maxY != null) scaleAnim.maxY = param.scaleAnim.maxY
        if (param.scaleAnim.time != null) scaleAnim.time = param.scaleAnim.time
        if (param.scaleAnim.delay != null) scaleAnim.delay = param.scaleAnim.delay
    }
    if (param.skewAnim != null) {
        let skewAnim = node.getComponent("SkewAnim")
        if (skewAnim == null) skewAnim = node.addComponent("SkewAnim")
        if (param.skewAnim.minX != null) skewAnim.minX = param.skewAnim.minX
        if (param.skewAnim.maxX != null) skewAnim.maxX = param.skewAnim.maxX
        if (param.skewAnim.minY != null) skewAnim.minY = param.skewAnim.minY
        if (param.skewAnim.maxY != null) skewAnim.maxY = param.skewAnim.maxY
        if (param.skewAnim.time != null) skewAnim.time = param.skewAnim.time
        if (param.skewAnim.delay != null) skewAnim.delay = param.skewAnim.delay
    }
    if (param.shakeAnim != null) {
        let shakeAnim = node.getComponent("ShakeAnim")
        if (shakeAnim == null) shakeAnim = node.addComponent("ShakeAnim")
        if (param.shakeAnim.wait != null) shakeAnim.wait = param.shakeAnim.wait
        if (param.shakeAnim.degree != null) shakeAnim.degree = param.shakeAnim.degree
        if (param.shakeAnim.time != null) shakeAnim.time = param.shakeAnim.time
        if (param.shakeAnim.delay != null) shakeAnim.delay = param.shakeAnim.delay
    }
}

CCTools.getComponentInParent = function(root, comp) {
    let node = root
    let c = null
    while (node&&node != UIRoot.instance&&!(node instanceof cc.Scene)) {
        c = node.getComponent(comp)
        if (c != null) break
        node = node.parent
    }
    return c
}

global.CCTools = CCTools