
cce.Window({

    statics: {
        windowPath: "Other/LuckyDrawWindow",
    },

    properties: {
        items: [cc.Node],
    },

    onShow (showParams) {
        this.rewards = Game.Content.FromStrings("2=0=15;11=37=0.2;11=37=0.4;11=37=0.1;2=0=2;3=0=1;2=0=3;11=37=0.8;6=2=100;2=0=10;6=3=1;2=0=1")
        this.selects = []
        let i = 0;
        this.items.forEach(item => {
            let icon = GameKit.ControllerTable.GetComponent(item, "icon", cc.Sprite)
            let label = GameKit.ControllerTable.GetComponent(item, "label", cc.Label)
            let spSelect = GameKit.ControllerTable.GetNode(item, "spSelect")
            this.selects.push(spSelect)
            this.rewards[i].Icon(icon)
            label.string = this.rewards[i].Contents()[0].FormatCount().toString()
            i++
        });
        this.lastSelectId = -1
    },

    onClose() {
        
    },
    

    callClose() {
        this.closeAnim()
    },

    callPlay() {
        if (this.loopIndex != null) return
        AppKit.ADWrap.ShowVideo(() => {
            this.oldCoin = Game.SUser.Coin()
            let req = SR.SRUserData.finishVideoLuckyDraw()
            req.SetSilence(true)
            req.SetCallBack((res) => {
                this.stopIndex = res.drawIndex
                if (GameMainWindow.instance) GameMainWindow.instance.userinfo.changeCoin(this.oldCoin, this.oldCoin, 0)
            })
            req.Send()
            this.startLoop()
        }, "LuckyDraw")
    },

    startLoop() {
        this.loopIndex = -1
        this.loopCount = 0
        this.loopNext()
        this.node.runAction(cc.sequence(
            cc.delayTime(0.6),
            cc.callFunc(this.loopNext, this),
            cc.delayTime(0.4),
            cc.callFunc(this.loopNext, this),
            cc.delayTime(0.3),
            cc.callFunc(this.loopNext, this),
            cc.delayTime(0.1),
            cc.callFunc(this._loop, this),
        ))
    },
    _loop() {
        let seqs = []
        for (let i = 0; i < 12; i++) {
            seqs.push(cc.delayTime(0.1))
            seqs.push(cc.callFunc(this.loopNext, this))
        }
        seqs.push(cc.callFunc(() => {
            this.loopCount++
            if (this.loopCount < 3 || this.stopIndex == null) {
                this._loop()
            } else {
                this.endLoop()
            }
        }, this))
        this.node.runAction(cc.sequence(seqs))
    },
    endLoop() {
        let seqs = []
        let seqsCount = this.stopIndex - 4 - this.loopIndex
        if (seqsCount < 0) seqsCount += 12
        for (let i = 0; i < seqsCount; i++) {
            seqs.push(cc.delayTime(0.1 + i*0.2/seqsCount))
            seqs.push(cc.callFunc(this.loopNext, this))
        }
        seqs.push(cc.delayTime(0.3))
        seqs.push(cc.callFunc(this.loopNext, this))
        seqs.push(cc.delayTime(0.4))
        seqs.push(cc.callFunc(this.loopNext, this))
        seqs.push(cc.delayTime(0.5))
        seqs.push(cc.callFunc(this.loopNext, this))
        seqs.push(cc.delayTime(0.6))
        seqs.push(cc.callFunc(this.loopNext, this))
        seqs.push(cc.delayTime(0.8))
        seqs.push(cc.callFunc(this.drawEnd, this))
        
        this.node.runAction(cc.sequence(seqs))
    },
    loopNext() {
        this.loopIndex++
        if (this.loopIndex >= 12) this.loopIndex -= 12
        this.showSelect(this.loopIndex)
    },

    drawEnd() {
        let rewards = []
        rewards.push(this.rewards[this.stopIndex])
        UIRoot.instance.openChildWindow("GetRewardWindow", {contents:rewards, oldCoin:this.oldCoin})
        if (GameMainWindow.instance) GameMainWindow.instance.updateLuckyDraw(true)
        this.closeAnim()
    },

    showSelect(index) {
        if (this.lastSelectId > -1) this.selects[this.lastSelectId].active = false
        this.selects[index].active = true
        this.lastSelectId = index
        GameKit.SoundManager.playSound("luckydraw_step")
    },
});
