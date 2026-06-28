
cc.Class({
    extends: cc.Component,

    properties: {
        content1: require("ContentModel"),
        content2: require("ContentModel"),

    },

    Show (centerWindow, activityMeta) {
        this.activityId = activityMeta.Id()
        
        let restr = Meta.ActivityParamsMeta.GetValue(Meta.ActivityParamsMeta.Types.BuildMaster, Game.SUserVillage.MapId() + 1)
        let rewards = Game.Content.FromStrings(restr)
        this.content1.show(rewards[0])
        this.content2.show(rewards[1])
    },

});
