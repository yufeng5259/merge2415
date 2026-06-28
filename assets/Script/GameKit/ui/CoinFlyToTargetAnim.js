// Learn cc.Class:
//  - [Chinese] https://docs.cocos.com/creator/manual/zh/scripting/class.html
//  - [English] http://docs.cocos2d-x.org/creator/manual/en/scripting/class.html

cc.Class({
    extends: cc.Component,

    properties: {
        /** 编辑器里拖入的飞行节点（至少 1 个作克隆模板）；运行时会先入池再按需取出 */
        anims: [cc.Animation],
        /** 可选：与飞行节点结构一致的场景节点作克隆模板；只配此项时初始池为空，需要时 instantiate */
        flyerTemplate: cc.Node,
    },

    onLoad() {
        /** @type {cc.NodePool} */
        this._flyPool = new cc.NodePool()
        /** 无 flyerTemplate 时，用场景里第一个 anim 节点作 instantiate 模板（仍参与入池） */
        this._flyPrototypeNode = null

        if (this.anims && this.anims.length > 0) {
            this._flyPrototypeNode = this.anims[0].node
            for (let i = 0; i < this.anims.length; i++) {
                let n = this.anims[i].node
                n.active = false
                this._flyPool.put(n)
            }
        }
        if (!this.flyerTemplate && !this._flyPrototypeNode) {
            cc.warn('CoinFlyToTargetAnim: 请配置 anims（至少一个）或 flyerTemplate')
        }
    },

    _acquireFlyNode() {
        let n = this._flyPool.get()
        if (!n) {
            if (this.flyerTemplate && cc.isValid(this.flyerTemplate)) {
                n = cc.instantiate(this.flyerTemplate)
            } else if (this._flyPrototypeNode && cc.isValid(this._flyPrototypeNode)) {
                n = cc.instantiate(this._flyPrototypeNode)
            } else {
                cc.warn('CoinFlyToTargetAnim: 无法创建飞行节点')
                return null
            }
        }
        n.parent = this.node
        n.active = true
        return n
    },

    _releaseFlyNode(n) {
        if (!n || !cc.isValid(n)) return
        n.stopAllActions()
        n.setScale(1)
        n.opacity = 255
        n.rotation = 0
        if(n.getComponent(cc.Sprite)){
            n.getComponent(cc.Sprite).enabled=false;
        }
        n.active = false
        this._flyPool.put(n)
    },

    /** 仅作用于单个飞行节点子树；多路 PlayAnim 并发时请用 PlayAnim 的 textures 参数，勿用本方法 */
    _applyTexturesToFlyNode(flyNode, textures) {
        if (!textures || textures.length === 0 || !flyNode || !cc.isValid(flyNode)) return
        let comps = flyNode.getComponentsInChildren('FramesAnimation')
        comps.forEach((comp) => {
            comp.SetTextures(textures)
        })
    },

    /** 设置整棵节点树下所有 FramesAnimation（会波及并发中的其它播放，慎用） */
    SetAnimationTextures(textures) {
        let comps = this.node.getComponentsInChildren('FramesAnimation')
        comps.forEach((comp) => {
            comp.SetTextures(textures)
        })
    },

    _toWorldVec2(pos) {
        return pos instanceof cc.Vec2 ? pos : cc.v2(pos.x || 0, pos.y || 0)
    },

    _toLocalPos(worldPos) {
        return this.node.parent ? this.node.parent.convertToNodeSpaceAR(worldPos) : worldPos
    },

    _getResourceCollectProfile(contentType, level, fallbackCount) {
        let t = parseInt(contentType, 10)
        let lv = Math.max(1, parseInt(level || 1, 10))
        let table = null
        if (t === 7) {
            table = [
                { count: 3, spread: 44, popTime: 0.12, flyTime: 0.52, groups: 1, hitScale: 1.08, hitShake: 0 },
                { count: 5, spread: 44, popTime: 0.17, flyTime: 0.68, groups: 1, hitScale: 1.10, hitShake: 0 },
                { count: 7, spread: 64, popTime: 0.22, flyTime: 0.82, groups: 2, hitScale: 1.12, hitShake: 0 },
                { count: 9, spread: 82, popTime: 0.26, flyTime: 0.96, groups: 3, hitScale: 1.14, hitShake: 1 }
            ]
        } else {
            table = [
                { count: 3, spread: 32, popTime: 0.12, flyTime: 0.52, groups: 1, hitScale: 1.08, hitShake: 0 },
                { count: 5, spread: 48, popTime: 0.17, flyTime: 0.68, groups: 1, hitScale: 1.10, hitShake: 0 },
                { count: 8, spread: 70, popTime: 0.22, flyTime: 0.83, groups: 2, hitScale: 1.12, hitShake: 0 },
                { count: 12, spread: 90, popTime: 0.25, flyTime: 0.95, groups: 3, hitScale: 1.14, hitShake: 1 },
                { count: 14, spread: 110, popTime: 0.30, flyTime: 1.05, groups: 3, hitScale: 1.16, hitShake: 2 }
            ]
        }
        let profile = table[Math.min(lv, table.length) - 1]
        if (fallbackCount !== undefined && fallbackCount !== null && fallbackCount > 0 && !level) {
            profile = Object.assign({}, profile, { count: fallbackCount })
        }
        return profile
    },

    _prepareResourceFlyNode(flyNode, textures, spriteFrame) {
        let children = flyNode.children
        let useSprite = !!spriteFrame
        for (let c = 0; c < children.length; c++) children[c].active = !useSprite
        let sp = flyNode.getComponent(cc.Sprite)
        if (useSprite) {
            if (sp) {
                sp.enabled = true
            } else {
                sp = flyNode.addComponent(cc.Sprite)
            }
            sp.spriteFrame = spriteFrame
        } else if (sp) {
            sp.enabled = false
        }
        this._applyTexturesToFlyNode(flyNode, textures)
    },

    _playTargetFeedback(targetNode, profile) {
        if (!targetNode || !cc.isValid(targetNode)) return
        let originalScaleX = targetNode.scaleX
        let originalScaleY = targetNode.scaleY
        targetNode.stopAllActions()
        let actions = [
            cc.scaleTo(0.08, originalScaleX * profile.hitScale, originalScaleY * profile.hitScale),
            cc.scaleTo(0.16, originalScaleX, originalScaleY).easing(cc.easeBackOut())
        ]
        if (profile.hitShake > 0) {
            let ox = targetNode.x
            let oy = targetNode.y
            actions.push(cc.sequence(
                cc.moveBy(0.04, 4, 0),
                cc.moveBy(0.04, -8, 0),
                cc.moveTo(0.04, ox, oy)
            ).repeat(profile.hitShake))
        }
        targetNode.runAction(cc.sequence(actions))
    },

    PlayResourceCollectAnim(options) {
        options = options || {}
        let self = this
        let cb = options.cb
        let fromWorldPos = this._toWorldVec2(options.globalFromPos || options.fromWorldPos || cc.v2(0, 0))
        let toWorldPos = this._toWorldVec2(options.globalToPos || options.toWorldPos || cc.v2(0, 0))
        let fromLocalPos = this._toLocalPos(fromWorldPos)
        let toLocalPos = this._toLocalPos(toWorldPos)
        let profile = this._getResourceCollectProfile(options.contentType, options.level, options.animCount)
        let wantedCount = Math.max(1, profile.count)
        let flyNodes = []
        for (let i = 0; i < wantedCount; i++) {
            let flyNode = this._acquireFlyNode()
            if (!flyNode) break
            this._prepareResourceFlyNode(flyNode, options.textures, options.spriteFrame)
            flyNodes.push(flyNode)
        }
        let expected = flyNodes.length
        if (expected === 0) {
            if (cb) cb()
            return
        }

        if (typeof GameKit !== 'undefined' && GameKit.SoundManager) GameKit.SoundManager.playSound("HammersThrow-01")
        let completedCount = 0
        let groupSize = Math.max(1, Math.ceil(expected / profile.groups))
        for (let index = 0; index < expected; index++) {
            let flyNode = flyNodes[index]
            let angle = (Math.PI * 2 * index / expected) + (Math.random() - 0.5) * 0.7
            let radius = profile.spread * (0.28 + Math.random() * 0.5)
            let startOffset = cc.v2(Math.cos(angle) * radius * 0.35, Math.sin(angle) * radius * 0.25)
            let cloudOffset = cc.v2(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.65 + Math.min(profile.spread * 0.25, 24))
            let startPos = cc.v2(fromLocalPos.x + startOffset.x, fromLocalPos.y + startOffset.y)
            let cloudPos = cc.v2(fromLocalPos.x + cloudOffset.x, fromLocalPos.y + cloudOffset.y)
            let finalTargetPos = cc.v2(toLocalPos.x + (Math.random() - 0.5) * 24, toLocalPos.y + (Math.random() - 0.5) * 18)
            let midY = Math.max(cloudPos.y, finalTargetPos.y) + 70 + Math.random() * 80
            let control1 = cc.v2(cloudPos.x + (Math.random() - 0.5) * 100, midY)
            let control2 = cc.v2((cloudPos.x + finalTargetPos.x) * 0.5 + (Math.random() - 0.5) * 120, midY - 20)
            let groupIndex = Math.floor(index / groupSize)
            let delay = groupIndex * 0.16 + (index % groupSize) * 0.045
            let startScale = 0.75 + Math.random() * 0.25
            let peakScale = 1.08 + Math.random() * 0.1
            let endScale = 0.55 + Math.random() * 0.2
            let rotateDegree = (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 300)

            flyNode.stopAllActions()
            flyNode.setPosition(startPos)
            flyNode.setScale(startScale)
            flyNode.opacity = 255
            flyNode.rotation = Math.random() * 60 - 30

            this.scheduleOnce(() => {
                if (!cc.isValid(self) || !cc.isValid(flyNode)) return
                flyNode.runAction(cc.sequence(
                    cc.spawn(
                        cc.moveTo(profile.popTime, cloudPos).easing(cc.easeOut(2)),
                        cc.scaleTo(profile.popTime, peakScale).easing(cc.easeOut(2))
                    ),
                    cc.delayTime(profile.groups > 1 ? 0.04 * groupIndex : 0),
                    cc.spawn(
                        cc.bezierTo(profile.flyTime, [control1, control2, finalTargetPos]).easing(cc.easeInOut(2)),
                        cc.sequence(
                            cc.scaleTo(profile.flyTime * 0.55, peakScale),
                            cc.scaleTo(profile.flyTime * 0.45, endScale).easing(cc.easeIn(2))
                        ),
                        cc.rotateBy(profile.flyTime, rotateDegree),
                        cc.sequence(
                            cc.delayTime(profile.flyTime * 0.68),
                            cc.fadeTo(profile.flyTime * 0.32, 80)
                        )
                    ),
                    cc.callFunc(() => {
                        if (!cc.isValid(self)) return
                        if (options.arriveCb) options.arriveCb(toWorldPos, flyNode)
                        if (index === expected - 1) self._playTargetFeedback(options.targetNode, profile)
                        self._releaseFlyNode(flyNode)
                        completedCount++
                        if (completedCount >= expected && cb) cb()
                    })
                ))
            }, delay)
        }
    },

    /**
     * @param globalFromPos 起始世界坐标
     * @param globalToPos 目标世界坐标
     * @param time 总时长，默认 1.0
     * @param delay 起点延迟，默认 0.15
     * @param animCount 飞行个数；不传则与原先一致：有 anims 时用 anims.length，否则 8
     * @param textures 可选，本段播放专用帧图；只写入本次借出的飞行节点，互不影响其它并发播放
     * @param cb 全部结束回调
     */
    PlayAnim(globalFromPos, globalToPos, time, delay, animCount, textures, cb, arriveCb) {
        let self = this
        time = time !== undefined && time !== null ? time : 1.0
        delay = delay !== undefined && delay !== null ? delay : 0.15

        let fromWorldPos = globalFromPos instanceof cc.Vec2 ? globalFromPos : cc.v2(globalFromPos.x || 0, globalFromPos.y || 0)
        let toWorldPos = globalToPos instanceof cc.Vec2 ? globalToPos : cc.v2(globalToPos.x || 0, globalToPos.y || 0)

        let fromLocalPos = this.node.parent ? this.node.parent.convertToNodeSpaceAR(fromWorldPos) : fromWorldPos
        let toLocalPos = this.node.parent ? this.node.parent.convertToNodeSpaceAR(toWorldPos) : toWorldPos

        let reverseVec = cc.v2(fromLocalPos.x - toLocalPos.x, fromLocalPos.y - toLocalPos.y)
        let baseReverseDir = reverseVec.mag() > 1 ? reverseVec.normalize() : cc.v2(0, 1)

        let reverseMinDist = 50
        let reverseMaxDist = 150
        let randomOffsetRange = 20

        let editorCount = this.anims && this.anims.length > 0 ? this.anims.length : 0
        let defaultCount = editorCount > 0 ? editorCount : 8
        let wantCount =
            animCount !== undefined && animCount !== null ? Math.max(1, animCount) : defaultCount

        /** @type {cc.Node[]} */
        let flyNodes = []
        for (let i = 0; i < wantCount; i++) {
            let flyNode = this._acquireFlyNode()
            if (!flyNode) break
            let children = flyNode.children
                for (let c = 0; c < children.length; c++) children[c].active = true
            this._applyTexturesToFlyNode(flyNode, textures)
            
            flyNodes.push(flyNode)
        }

        let expected = flyNodes.length
        if (expected === 0) {
            if (cb) cb()
            return
        }

        let completedCount = 0

        for (let index = 0; index < expected; index++) {
            let flyNode = flyNodes[index]
            flyNode.setPosition(fromLocalPos.x, fromLocalPos.y)
            flyNode.setScale(1)

            let randomOffsetX = (Math.random() - 0.5) * randomOffsetRange
            let randomOffsetY = (Math.random() - 0.5) * randomOffsetRange
            let finalTargetPos = cc.v2(toLocalPos.x + randomOffsetX, toLocalPos.y + randomOffsetY)

            let reverseDist = reverseMinDist + Math.random() * (reverseMaxDist - reverseMinDist)
            let randomAngle = (Math.random() - 0.5) * Math.PI
            let cosAngle = Math.cos(randomAngle)
            let sinAngle = Math.sin(randomAngle)
            let reverseDir = cc.v2(
                baseReverseDir.x * cosAngle - baseReverseDir.y * sinAngle,
                baseReverseDir.x * sinAngle + baseReverseDir.y * cosAngle
            )

            let reversePos = cc.v2(
                fromLocalPos.x + reverseDir.x * reverseDist + (Math.random() - 0.5) * 60,
                fromLocalPos.y + reverseDir.y * reverseDist + (Math.random() - 0.5) * 60
            )

            flyNode.stopAllActions()

            this.scheduleOnce(() => {
                if (!cc.isValid(self) || !cc.isValid(flyNode)) return

                let reverseTime = time * 0.3
                let flyTime = time * 0.7

                let arriveLeadTime = Math.min(0.12, Math.max(0.03, flyTime * 0.25))
                let arriveWaitTime = Math.max(0, flyTime - arriveLeadTime)

                flyNode.runAction(
                    cc.sequence(
                        cc.moveTo(reverseTime, reversePos).easing(cc.easeOut(2)),
                        cc.spawn(
                            cc.moveTo(flyTime, finalTargetPos).easing(cc.easeInOut(2)),
                            cc.sequence(
                                cc.delayTime(arriveWaitTime),
                                cc.callFunc(() => {
                                    if (!cc.isValid(self) || !cc.isValid(flyNode)) return
                                    if (arriveCb) arriveCb(toWorldPos, flyNode)
                                })
                            )
                        ),
                        cc.callFunc(() => {
                            if (!cc.isValid(self)) return
                            self._releaseFlyNode(flyNode)
                            completedCount++
                            if (completedCount >= expected) {
                                if (cb) cb()
                            }
                        })
                    )
                )
            }, delay + index * 0.05)
        }
    },

    /**
     * 播放收集物飞向目标的抛物线动画（带旋转、缩小、渐隐效果）
     * @param {cc.SpriteFrame} spriteFrame 收集物图标
     * @param {cc.Vec2} globalFromPos 起始世界坐标
     * @param {cc.Vec2} globalToPos 目标世界坐标
     * @param {number} animCount 飞行数量
     * @param {Function} [cb] 全部飞完后的回调
     */
    PlayCollectAnim(spriteFrame, globalFromPos, globalToPos, animCount, cb) {
        let self = this
        if (!animCount || animCount <= 0) {
            if (cb) cb()
            return
        }

        let fromWorldPos = globalFromPos instanceof cc.Vec2 ? globalFromPos : cc.v2(globalFromPos.x || 0, globalFromPos.y || 0)
        let toWorldPos = globalToPos instanceof cc.Vec2 ? globalToPos : cc.v2(globalToPos.x || 0, globalToPos.y || 0)
        let fromLocalPos = this.node.parent ? this.node.parent.convertToNodeSpaceAR(fromWorldPos) : fromWorldPos
        let toLocalPos = this.node.parent ? this.node.parent.convertToNodeSpaceAR(toWorldPos) : toWorldPos

        let animStep = Math.ceil(animCount / 20)
        let animTimes = Math.ceil(animCount / animStep)
        let animDelay = Math.max(0.1, 0.3 - Math.max(0, animCount - 5) * 0.03)

        let completedCount = 0
        for (let i = 0; i < animTimes; i++) {
            this.scheduleOnce(() => {
                if (!cc.isValid(self)) return
                let flyNode = self._acquireFlyNode()
                if (!flyNode) return
                // 隐藏子节点避免模板自带的FramesAnimation子图与当前spriteFrame叠加显示
                let children = flyNode.children
                for (let c = 0; c < children.length; c++) children[c].active = false
                let sp = flyNode.getComponent(cc.Sprite)
                if(sp){
                    sp.enabled=true;
                }else{
                    sp = flyNode.addComponent(cc.Sprite)
                }
                // if (!sp) sp = flyNode.addComponent(cc.Sprite)
                sp.spriteFrame = spriteFrame
                flyNode.setPosition(fromLocalPos.x, fromLocalPos.y)
                flyNode.setScale(1)
                flyNode.opacity = 255
                flyNode.rotation = 0
                GameKit.SoundManager.playSound("HammersThrow-01")
                // 旋转、缩小、渐隐、抛物线跳跃飞向目标
                flyNode.runAction(cc.rotateBy(0.7, 360))
                flyNode.runAction(cc.scaleTo(0.7, 0.4))
                flyNode.runAction(cc.fadeTo(0.7, 100).easing(cc.easeIn(3)))
                flyNode.runAction(cc.sequence(
                    cc.jumpTo(0.7, toLocalPos.x, toLocalPos.y, 120, 1),
                    cc.callFunc(() => {
                        if (!cc.isValid(self)) return
                        self._releaseFlyNode(flyNode)
                        completedCount++
                        if (completedCount >= animTimes && cb) cb()
                    })
                ))
            }, i * animDelay)
        }
    },
})
