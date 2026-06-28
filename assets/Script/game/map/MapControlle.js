cc.Class({
    extends: cc.Component,

    properties: {
        fingerIncreaseRate:1,
        mapPieceNode:cc.Node,
        descLabel:cc.Label,
        increaseRate:10000,
        defaultScale:0.5,
        minZoomRatio:0.4,
        maxZoomRatio:0.4,
        clickEffectMoveThreshold: 8,
        lookBuildDuration: 1,  // 添加这个属性
        

    },
    onLoad() {
        
        this.begin = cc.v3(0, 0, 0);
        this.isMoving =false;
        this.isSingleTouchMoving = false;
        this.isPinching = false;
        this.inertiaVelocity = cc.v3(0, 0, 0);
        this.dragVelocity = cc.v3(0, 0, 0);
        this.lastTouchDelta = cc.v3(0, 0, 0);
        this.lastTouchTime = 0;
        this.lastTouchDeltaTime = 0;
        this.inertiaDamping = 0.94;
        this.inertiaMinSpeed = 10;
        this.inertiaMaxSpeed = 3000;
        this.inertiaVelocityScale = 1;
        this.inertiaVelocitySmooth = 0.35;
        this.inertiaMaxReleaseDelay = 0.12;
        this.clickEffectPool = new cc.NodePool();
        this.activeClickEffects = [];
        this.clickEffectStartLocation = null;
        this.clickEffectMoved = false;
        this.clickEffectMultiTouch = false;
        cc.macro.ENABLE_TILEDMAP_CULLING = true;
        this.camera = cc.find("Canvas/VillageCamera").getComponent(cc.Camera)
        if (!this.camera) {
            console.log("MapControlle: 摄像机不存在")
            return cc.v2(0, 0)
        }
        this.node.width=this.mapPieceNode.width;
        this.node.height=this.mapPieceNode.height;
        
        this.camera.zoomRatio = this.defaultScale;
        this.camera.node.position = cc.v3(0, 0, 0);
        // 开始触摸
        this.node.on(cc.Node.EventType.TOUCH_START, this.onStartTouch, this);
        this.node.on(cc.Node.EventType.TOUCH_END, this.onMapClickEffectTouchEnd, this, true);

        // 触摸结束
        this.node.on(cc.Node.EventType.TOUCH_END, this.releaseTouchesEnd, this);
        this.node.on(cc.Node.EventType.TOUCH_CANCEL, this.releaseTouchesEnd, this);
        // 触摸中
        this.node.on(cc.Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        //pc中
        this.node.on(cc.Node.EventType.MOUSE_WHEEL, this.onStartWheel,this);
        this.initClickEffectPool();

    },
    onStartWheel(event){
       //滑轮缩放大小
       let scale = this.camera.zoomRatio - event.getScrollY() / this.increaseRate * -1;
       let screenPos= event.getLocation();
       // 转化
       let realPos = this.getScreenToWorldPoint(screenPos);
       let targetPos = this.camera.node.parent.convertToNodeSpaceAR(cc.v3(realPos.x, realPos.y, 0));
       //console.log("smile----realPos:" + JSON.stringify(realPos));
       //console.log("smile----targetPos:" + JSON.stringify(targetPos));
       this.smoothOperate(this.camera, targetPos, scale);
       event.stopPropagation();
    },
    onDestroy() {
        this.node.off(cc.Node.EventType.TOUCH_START, this.onStartTouch, this);
        this.node.off(cc.Node.EventType.TOUCH_END, this.onMapClickEffectTouchEnd, this, true);
        this.node.off(cc.Node.EventType.TOUCH_END, this.releaseTouchesEnd, this);
        this.node.off(cc.Node.EventType.TOUCH_CANCEL, this.releaseTouchesEnd, this);
        this.node.off(cc.Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.off(cc.Node.EventType.MOUSE_WHEEL, this.onStartWheel, this);
        this.clearClickEffectPool();
    },
    onStartTouch(event){
        this.recordClickEffectTouchStart(event);
        if (this.cameraMoveTween) {
            cc.Tween.stopAllByTarget(this.camera.node);
            this.cameraMoveTween = null;
        }
        this.stopInertia();
        this.begin = this.camera.node.position.clone();
        this.isSingleTouchMoving = false;
        this.isPinching = false;
    },
    releaseTouchesEnd(event) {
        let touches = event.getTouches();
        if (touches.length <= 1) {
            if (this.isMoving && this.isSingleTouchMoving && !this.isPinching) {
                this.startInertia();
            } else {
                this.stopInertia();
            }
            this.isMoving = false;
            this.isSingleTouchMoving = false;
            this.isPinching = false;
        }
        event.stopPropagation();
    },

    onTouchMove(event) {
        this.recordClickEffectTouchMove(event);
        let touches = event.getTouches();
        if (touches.length === 1) {
            const touch = touches[0];
            if (this.isMoving || touch.getDelta().mag() > 1) {
                this.isMoving = true;
                this.isSingleTouchMoving = true;
                this.isPinching = false;
                let cameraDelta = cc.v3(-event.getDeltaX(), -event.getDeltaY(), 0);
                this.recordTouchDelta(cameraDelta);
                this.begin = this.begin.add(cameraDelta);//.divide(this.camera.zoomRatio));
                // console.log("smile----this.begin:" + JSON.stringify(this.begin));
                this.applyCameraPosition(this.begin);
            } else {
                console.log("距离小，不能移动");
            }

        } else if (touches.length === 2) {
            // multi touch
            this.isMoving = true;
            this.isSingleTouchMoving = false;
            this.isPinching = true;
            this.stopInertia();
            let touch1 = touches[0];
            let touch2 = touches[1];
            let delta1 = cc.v2(touch1.getDelta());
            let delta2 = cc.v2(touch2.getDelta());
            let touchPoint1 = this.camera.node.convertToNodeSpaceAR(cc.v3(touch1.getLocation().x, touch1.getLocation().y));
            let touchPoint2 = this.camera.node.convertToNodeSpaceAR(cc.v3(touch2.getLocation().x, touch2.getLocation().y));
            let distance = touchPoint1.clone().sub(touchPoint2.clone());
            let delta = this.multiplyScalar(delta1.sub(delta2),this.fingerIncreaseRate);//.divide(this.camera.zoomRatio);
            let targetScale;
            if (Math.abs(distance.x) > Math.abs(distance.y)) {
                targetScale = (distance.x + delta.x) / distance.x * this.camera.zoomRatio;
            } else {
                targetScale = (distance.y + delta.y) / distance.y * this.camera.zoomRatio;
            }
            // 转化
            let centerX = (touch1.getLocation().x + touch2.getLocation().x) / 2;
            let centerY = (touch1.getLocation().y + touch2.getLocation().y) / 2;
            let screenPos = cc.v3(centerX, centerY, 0);
            let realPos = this.getScreenToWorldPoint(screenPos);
            let targetPos = this.camera.node.parent.convertToNodeSpaceAR(cc.v3(realPos.x, realPos.y, 0));
            this.smoothOperate(this.camera, targetPos, targetScale);
        }
        event.stopPropagation();
    },

    initClickEffectPool() {
        this.clickEffectTemplate = this.node.getChildByName("DianJiTx");
        if (!this.clickEffectTemplate) {
            return;
        }

        this.clickEffectParent = this.clickEffectTemplate.parent || this.node;
        this.clickEffectTemplate.active = false;
    },
    clearClickEffectPool() {
        if (this.activeClickEffects) {
            for (let i = 0; i < this.activeClickEffects.length; i++) {
                let effectNode = this.activeClickEffects[i];
                if (!cc.isValid(effectNode)) {
                    continue;
                }
                let skeleton = effectNode.getComponent(sp.Skeleton);
                if (skeleton && skeleton.setCompleteListener) {
                    skeleton.setCompleteListener(null);
                }
                effectNode.stopAllActions();
                effectNode.destroy();
            }
            this.activeClickEffects.length = 0;
        }

        if (this.clickEffectPool) {
            this.clickEffectPool.clear();
        }
    },
    recordClickEffectTouchStart(event) {
        this.clickEffectStartLocation = event && event.getLocation ? event.getLocation().clone() : null;
        this.clickEffectMoved = false;
        this.clickEffectMultiTouch = false;

        if (event && event.getTouches && event.getTouches().length > 1) {
            this.clickEffectMultiTouch = true;
        }
    },
    recordClickEffectTouchMove(event) {
        if (!event || !event.getTouches) {
            return;
        }

        let touches = event.getTouches();
        if (touches.length > 1) {
            this.clickEffectMultiTouch = true;
            this.clickEffectMoved = true;
            return;
        }

        if (!this.clickEffectStartLocation || !event.getLocation) {
            return;
        }

        let moveDistance = event.getLocation().sub(this.clickEffectStartLocation).mag();
        if (moveDistance > this.clickEffectMoveThreshold) {
            this.clickEffectMoved = true;
        }
    },
    onMapClickEffectTouchEnd(event) {
        if (!event || !event.getLocation) {
            return;
        }

        if (this.clickEffectMultiTouch || this.clickEffectMoved || this.isPinching) {
            return;
        }

        if (this.clickEffectStartLocation) {
            let moveDistance = event.getLocation().sub(this.clickEffectStartLocation).mag();
            if (moveDistance > this.clickEffectMoveThreshold) {
                return;
            }
        }

        this.playClickEffectAtScreenPos(event.getLocation());
    },
    playClickEffectAtScreenPos(screenPos) {
        if (!this.clickEffectTemplate) {
            this.initClickEffectPool();
        }

        if (!this.clickEffectTemplate || !this.clickEffectParent || !this.camera) {
            return;
        }

        let worldPos = this.getScreenToWorldPoint(cc.v3(screenPos.x, screenPos.y, 0));
        let localPos = this.clickEffectParent.convertToNodeSpaceAR(cc.v2(worldPos.x, worldPos.y));
        let effectNode = this.getClickEffectNode();
        if (!effectNode) {
            return;
        }

        effectNode.setPosition(localPos);
        effectNode.active = true;
        this.playClickEffectAnimation(effectNode);
    },
    getClickEffectNode() {
        if (!this.clickEffectTemplate) {
            return null;
        }

        let effectNode = this.clickEffectPool && this.clickEffectPool.size() > 0 ? this.clickEffectPool.get() : null;
        if (!effectNode) {
            effectNode = cc.instantiate(this.clickEffectTemplate);
        }

        effectNode.parent = this.clickEffectParent;
        effectNode.scale = this.clickEffectTemplate.scale;
        effectNode.rotation = this.clickEffectTemplate.rotation;
        effectNode.opacity = this.clickEffectTemplate.opacity;
        effectNode.color = this.clickEffectTemplate.color;
        effectNode.setSiblingIndex(this.clickEffectTemplate.getSiblingIndex());
        this.activeClickEffects.push(effectNode);
        return effectNode;
    },
    playClickEffectAnimation(effectNode) {
        let skeleton = effectNode && effectNode.getComponent(sp.Skeleton);
        if (!skeleton) {
            this.recycleClickEffectNode(effectNode);
            return;
        }

        let animName = "DianJi_dh";
        let finish = () => {
            this.recycleClickEffectNode(effectNode);
        };

        if (skeleton.setCompleteListener) {
            skeleton.setCompleteListener(null);
        }
        if (skeleton.clearTracks) {
            skeleton.clearTracks();
        }
        if (skeleton.setToSetupPose) {
            skeleton.setToSetupPose();
        }

        let trackEntry = skeleton.setAnimation(0, animName, false);
        if (skeleton.setTrackCompleteListener && trackEntry) {
            skeleton.setTrackCompleteListener(trackEntry, finish);
            return;
        }

        if (skeleton.setCompleteListener) {
            skeleton.setCompleteListener(finish);
            return;
        }

        effectNode.stopAllActions();
        effectNode.runAction(cc.sequence(
            cc.delayTime(this.getSpineAnimationDuration(skeleton, animName, 0.5)),
            cc.callFunc(finish)
        ));
    },
    recycleClickEffectNode(effectNode) {
        if (!cc.isValid(effectNode)) {
            return;
        }

        let skeleton = effectNode.getComponent(sp.Skeleton);
        if (skeleton && skeleton.setCompleteListener) {
            skeleton.setCompleteListener(null);
        }
        effectNode.stopAllActions();
        effectNode.active = false;

        let index = this.activeClickEffects ? this.activeClickEffects.indexOf(effectNode) : -1;
        if (index >= 0) {
            this.activeClickEffects.splice(index, 1);
        }

        if (this.clickEffectPool) {
            this.clickEffectPool.put(effectNode);
        } else {
            effectNode.destroy();
        }
    },
    getSpineAnimationDuration(skeleton, animName, defaultDuration) {
        if (!skeleton || !skeleton.skeletonData || !skeleton.skeletonData.getRuntimeData) {
            return defaultDuration;
        }

        let runtimeData = skeleton.skeletonData.getRuntimeData();
        let animations = runtimeData && runtimeData.animations;
        if (!animations) {
            return defaultDuration;
        }

        for (let i = 0; i < animations.length; i++) {
            if (animations[i] && animations[i].name === animName) {
                return animations[i].duration || defaultDuration;
            }
        }

        return defaultDuration;
    },

    getScreenToWorldPoint(screenPos) {
        let realPos = cc.v3(0, 0, 0);
        if (!this.camera) return realPos;
        if (this.camera.getScreenToWorldPoint) {
            let result = this.camera.getScreenToWorldPoint(screenPos, realPos);
            return result || realPos;
        }
        this.camera.getCameraToWorldPoint(screenPos, realPos);
        return realPos;
    },

    smoothOperate(camera, targetPos, targetScale) {
        if (targetScale > this.maxZoomRatio || targetScale < this.minZoomRatio) {
            return;
        }
        targetScale = cc.misc.clampf(targetScale, this.minZoomRatio, this.maxZoomRatio);
        let uiTouchPos = this.multiplyScalar(targetPos.clone().sub(camera.node.position.clone()),camera.zoomRatio);
        let mapPos = targetPos.clone().sub(this.divide(uiTouchPos,targetScale));
        mapPos = this.dealScalePos(mapPos, targetScale);
        camera.zoomRatio = targetScale;
        camera.node.position = mapPos;
        this.begin = mapPos.clone();
        // render ui
        if (cc.isValid(this.descLabel))
            this.descLabel.string = `${Math.floor(targetScale * 100)}%`;
    },
    //向量标量乘法
    recordTouchDelta(delta) {
        let now = Date.now() / 1000;
        this.lastTouchDeltaTime = this.lastTouchTime > 0 ? Math.max(now - this.lastTouchTime, 1 / 120) : 1 / 60;
        this.lastTouchTime = now;
        this.lastTouchDelta = delta.clone();

        let instantVelocity = cc.v3(delta.x / this.lastTouchDeltaTime, delta.y / this.lastTouchDeltaTime, 0);
        let smooth = this.inertiaVelocitySmooth;
        if (this.dragVelocity.x === 0 && this.dragVelocity.y === 0) {
            this.dragVelocity = instantVelocity;
        } else {
            this.dragVelocity.x = this.dragVelocity.x * (1 - smooth) + instantVelocity.x * smooth;
            this.dragVelocity.y = this.dragVelocity.y * (1 - smooth) + instantVelocity.y * smooth;
        }
    },
    applyCameraPosition(pos) {
        let targetPos = pos.clone ? pos.clone() : cc.v3(pos.x, pos.y, pos.z || 0);
        targetPos = this.dealScalePos(targetPos, this.camera.zoomRatio);
        this.camera.node.setPosition(targetPos);
        this.begin = targetPos.clone();
        return targetPos;
    },
    stopInertia() {
        this.inertiaVelocity = cc.v3(0, 0, 0);
        this.dragVelocity = cc.v3(0, 0, 0);
        this.lastTouchDelta = cc.v3(0, 0, 0);
        this.lastTouchTime = 0;
        this.lastTouchDeltaTime = 0;
    },
    startInertia() {
        let now = Date.now() / 1000;
        if (!this.dragVelocity || this.lastTouchDeltaTime <= 0 || now - this.lastTouchTime > this.inertiaMaxReleaseDelay) {
            this.stopInertia();
            return;
        }

        let velocity = cc.v3(this.dragVelocity.x * this.inertiaVelocityScale, this.dragVelocity.y * this.inertiaVelocityScale, 0);
        let speed = Math.sqrt(velocity.x * velocity.x + velocity.y * velocity.y);
        if (speed < this.inertiaMinSpeed) {
            this.stopInertia();
            return;
        }
        if (speed > this.inertiaMaxSpeed) {
            let ratio = this.inertiaMaxSpeed / speed;
            velocity.x *= ratio;
            velocity.y *= ratio;
        }
        this.inertiaVelocity = velocity;
    },
    update(dt) {
        if (this.isMoving || !this.camera || !this.inertiaVelocity) {
            return;
        }

        let velocity = this.inertiaVelocity;
        let speed = Math.sqrt(velocity.x * velocity.x + velocity.y * velocity.y);
        if (speed < this.inertiaMinSpeed) {
            this.stopInertia();
            return;
        }

        dt = Math.min(dt, 1 / 30);
        let currentPos = this.camera.node.position;
        let targetX = currentPos.x + velocity.x * dt;
        let targetY = currentPos.y + velocity.y * dt;
        let targetPos = this.applyCameraPosition(cc.v3(targetX, targetY, currentPos.z));
        if (Math.abs(targetPos.x - targetX) > 0.01) {
            velocity.x = 0;
        }
        if (Math.abs(targetPos.y - targetY) > 0.01) {
            velocity.y = 0;
        }

        let damping = Math.pow(this.inertiaDamping, dt * 60);
        velocity.x *= damping;
        velocity.y *= damping;
        if (Math.sqrt(velocity.x * velocity.x + velocity.y * velocity.y) < this.inertiaMinSpeed) {
            this.stopInertia();
        }
    },
    multiplyScalar(p,ratio){
        p.x = p.x*ratio;
        p.y = p.y*ratio;
        p.z = p.z*ratio;
        return p
    },
    divide(a,b){
        a.x = a.x / b;
        a.y = a.y / b;
        a.z = a.z / b;
        return a
    },
    dealScalePos(targetPos, zoomRatio) {
        let tileMapNode = null;
        const winSize = cc.winSize;
        let maxX;
        let maxY;
        // 摄像机边界 约束
        tileMapNode = this.mapPieceNode.node;
        maxX = ((this.mapPieceNode.width * tileMapNode.scaleX - winSize.width / zoomRatio) / 2);
        maxY = ((this.mapPieceNode.height * tileMapNode.scaleY - winSize.height / zoomRatio) / 2);
  
        targetPos.x = cc.misc.clampf(targetPos.x, -maxX, maxX);
        targetPos.y = cc.misc.clampf(targetPos.y, -maxY, maxY);
        return targetPos;
    },
    //指定摄像机查看的建筑物
    lookBuild(p){
        this.stopInertia();
        this.isMoving = false;
        let targetPos = p.clone ? p.clone() : cc.v3(p.x, p.y, p.z || 0);
        targetPos = this.dealScalePos(targetPos, this.camera.zoomRatio);
        
        if (this.cameraMoveTween) {
            cc.Tween.stopAllByTarget(this.camera.node);
        }
        
        this.cameraMoveTween = cc.tween(this.camera.node)
            .to(this.lookBuildDuration, { position: targetPos }, { easing: 'sineOut' })
            .call(() => {
                this.cameraMoveTween = null;
            })
            .start();
    }
})
