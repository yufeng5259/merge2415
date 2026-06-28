
const SE_gold_in = "db_wheel_golden_x10"
const SE_spin_start = "db_wheel_spin_start"
const SE_spin_loop = "db_wheel_spin_loop"
const SE_spin_end = "db_wheel_spin_end"

cc.Class({
    extends: cc.Component,

    ctor() {
        this.running = false
        this.maxSpeed = 800
        this.acce = 0
        this.speed = 0
        this.isAtten = false
        this.leftDegree = 0
        this.moveAction = null
        this.oldY = 85
        this.completeCallback = null
    },

    properties: {
        rotationRoot: cc.Node,
        isGold: false,
        pendant: cc.Node,
        goldenWingLeft: cc.Node,
        goldenWingRight: cc.Node,

        nums: [cc.Label]
    },


    onLoad() {
    },

    start() {
        let mapId = Game.SUserVillage.MapId()
        let rewardMeta = Meta.MetaManager.GetMeta(Meta.MetaType.DailyBonusReward, mapId)
        for (let i = 0; i < this.nums.length; i++) {
            let nums = this.isGold ? rewardMeta.GetGold(i) : rewardMeta.GetNormal(i)
            this.nums[i].string = BigNumber.format(nums)
        }
    },

    Clear() {
        this.running = false
        this.speed = 0
        this.rotationRoot.rotation = 3/this.nums.length * 360
    },

    update(dt) {
        if (this.running) {
            this.run(dt)
        }
    },

    startRun: function (cb) {
        if (this.running == false) {
            this.running = true
            this.completeCallback = cb
            // 停止上下浮动
            //this.stopMove()
            // 移动回起始位置
            //this.resetPos()
            this.speed = 1
            this.acce = 0
            this.readyStop = false
            this.isAtten = false
            Logs.Info("bonus start")
            var self = this
            //self.scheduleOnce(self.stopRandom, 3)
            GameKit.SoundManager.playSound(SE_spin_start)
            this.scheduleOnce(() => {
                GameKit.SoundManager.playSound(SE_spin_loop, true)
            }, 1)
        }
    },

    stopRandom: function () {
        var index = Math.floor(Math.random() * this.nums.length)
        this.stopAt(index)
    },

    stopAt: function (index) {
        var self = this
        this.leftDegree = index * 45+ 360 * G.getRandomInt(8, 12)// + (Math.random() - 0.5) * 2 * 15 + 360 * G.getRandomInt(8, 12)

        let mapId = Game.SUserVillage.MapId()
        let rewardMeta = Meta.MetaManager.GetMeta(Meta.MetaType.DailyBonusReward, mapId)

        this.resultCoinNum = (self.isGold == true ? rewardMeta.GetGold(index) : rewardMeta.GetNormal(index))

        this.readyStop = true
    },

    run: function (dt) {

        if (this.isAtten == false) {
            if (this.speed < this.maxSpeed) {
                this.speed += this.acce * dt * 2
                this.acce += 180 * dt
                if (this.speed >= this.maxSpeed) {
                    this.speed = this.maxSpeed
                }
            } else if (this.readyStop && this.speed >= this.maxSpeed) {
                let rot = this.rotationRoot.rotation
                this.leftDegree -= GameKit.FuncTools.GetNormalAngles(rot)

                this.isAtten = true
        
                this.scheduleOnce(() => {
                    GameKit.SoundManager.stopSound(SE_spin_loop)
                    GameKit.SoundManager.playSound(SE_spin_end)
                }, 2.5)
                return
            }
        } else {
            this.speed -= this.speed * dt * 2
            if (this.speed < 1 * this.leftDegree + 1) {
                this.speed = 1 * this.leftDegree + 1
            }
        }


        let rotateDelta = this.speed * dt
        if (this.isAtten) {
            if (this.leftDegree < rotateDelta) {
                rotateDelta = this.leftDegree
                this.running = false
                if (this.completeCallback != null) {
                    this.completeCallback(this.resultCoinNum)
                }
            } else {
                this.leftDegree -= rotateDelta
            }
        }

        this.rotationRoot.rotation = GameKit.FuncTools.GetNormalAngles(this.rotationRoot.rotation + rotateDelta)
    },

    showWheel: function () {
        this.node.active = true
        this.node.y = this.oldY
        this.rotationRoot.rotation = 3/this.nums.length * 360
        var self = this
        // if(self.pendant != null){
        //     self.pendant.active = false
        // }
        this.getComponent("EnterCloseAnim").enterAnim(function(){
            self.showPendant()
            self.startMove()
        })

        //if (this.isGold) {GameKit.SoundManager.playSound(SE_gold_in)}
    },

    showPendant: function(){
        var self = this
        // if(self.pendant != null){
        //     self.pendant.active = true
        //     self.pendant.getComponent("EnterCloseAnim").enterAnim()
        // }

        if(self.goldenWingLeft != null){
            self.goldenWingLeft.stopAllActions()
            self.goldenWingLeft.rotation = 45
            self.goldenWingLeft.runAction(cc.sequence(cc.delayTime(0.3), cc.rotateBy(0.3, -45).easing(cc.easeBackOut(3.0))))
        }

        if(self.goldenWingRight != null){
            self.goldenWingRight.stopAllActions()
            self.goldenWingRight.rotation = -45
            self.goldenWingRight.runAction(cc.sequence(cc.delayTime(0.3), cc.rotateBy(0.3, 45).easing(cc.easeBackOut(3.0))))
        }
    },

    hideWheel: function (callback) {
        this.stopMove()
        var self = this
        this.getComponent("EnterCloseAnim").closeAnim(function(){
            self.node.active = false
            if(callback){
                callback()
            }
        })
    },

    startMove: function () {
        /*if(this.running) return
        if (this.moveAction != null) {
            this.node.stopAction(this.moveAction)
        }
        this.moveAction = this.node.runAction(cc.sequence(
            cc.moveBy(2.5, 0, 8).easing(cce.CCEaseTypes.GetEasing(cce.CCEaseTypes.Types.easeInOut)),
            cc.moveBy(2.5, 0, -8).easing(cce.CCEaseTypes.GetEasing(cce.CCEaseTypes.Types.easeInOut)),
        ).repeatForever())*/
    },

    stopMove: function () {
        this.node.stopAllActions()
        if (this.moveAction != null) {
            this.node.stopAction(this.moveAction)
            this.moveAction = null
        }
    },

    resetPos: function () {
        this.node.runAction(cc.moveTo(Math.abs(this.node.y - this.oldY) / 15, this.node.x, this.oldY))
    },

    isRunning: function () {
        return this.running
    }
});
