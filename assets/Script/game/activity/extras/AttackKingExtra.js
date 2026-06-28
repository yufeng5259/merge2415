
cc.Class({
    extends: cc.Component,

    properties: {
        labelProgress: cc.Label,
        spProgress: cc.ProgressBar,
        reward: require("ContentModel"),

    },

    Show (centerWindow, activityMeta) {
        this.activityId = activityMeta.Id()
        this.userdata = Game.SUserActivity.GetActivityData(this.activityId)

        let currentCount = this.userdata.currentCount || 0
        let currentId = this.userdata.currentId || 1
        let currentNeed = Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.AttackMaster, currentId)
        let currentGet = Game.Content.FromString(Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.AttackMasterReward, currentId))

        this.labelProgress.string = currentCount.toString() + " / " + currentNeed
        this.spProgress.progress = currentCount/currentNeed
        this.reward.show(currentGet)
    },

});
