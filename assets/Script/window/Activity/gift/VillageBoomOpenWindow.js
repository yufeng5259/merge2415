const ContentModel = require("ContentModel")
cce.Window({
    statics: {
        windowPath: "Activity/gift/VillageBoomOpenWindow",
    },

    properties: {
        reward_layout:cc.Node,
        item:cc.Node,
        goButton:cc.Button,
        timeLabel:cc.Label,
    },

    onShow (showParams) {
        this.meta=showParams.meta
        let contents=[]
        this.reward_layout.destroyAllChildren()
        contents=Game.Content.FromStrings(Meta.BuildingItemPackMeta.GetValueByLevel(Game.SUserVillage.MapId()).reward)
        for (let i = 0; i < contents.length; i++) {
            let content = Game.Content.FromContent(contents[i])
            let newItem = cc.instantiate(this.item)
            newItem.parent = this.reward_layout
            newItem.y=0
            // newItem.x = poses[count][i]
            newItem.active = true
            newItem.getComponent(ContentModel).show(content)
        }
        this.timeLabel.active=true
        this.goButton.interactable=true
        this.leftTime=0
    },
    update (dt) {
        if (this.leftTime != null) {

            let currentTime = GameKit.TimeUtil.getCurrentTime()
            this.leftTime = this.meta.EndTime() - currentTime
            this.timeLabel.string = GameKit.i18n.t("ActivityTimeleft") + " " + GameKit.TimeUtil.FormatRemainTimeSimple(this.leftTime, false)
            if (this.leftTime <= 0) {
                this.leftTime = null
            }
        }
    },
    onClose() {
        
    },

    //update (dt) {},

    callClose() {
        this.closeAnim()
    },

    callGo() {
        if (this.childWindowChain) {
            this.clearOnCloseFunc()
            this.childWindowChain.end()
        }
        // this.closeAnim(()=>{
        //     GamePlay.instance.switchScene(GamePlay.Scenes.Village)
        // })
        this.closeAnim(() => {GamePlay.instance.changeScene(GamePlay.Scenes.Village)})
    },
});