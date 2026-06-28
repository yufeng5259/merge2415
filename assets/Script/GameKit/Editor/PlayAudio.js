var AudioType = cc.Enum({
    None: 0,
    OpenModal: 1,
    CloseModal: 2,
    TapButton: 3,
    LargeTransition: 4,
    SmallTransition: 5,
    Cancel: 6,
    Alert: 7,
    OK: 8,
    Slider: 9,
})
var Trigger = cc.Enum({
    OnClick: 0,
    OnPress: 1,
    OnDrag: 2,
})

//在节点上用来检测节点事件 触发音效
var PlayAudio = cc.Class({
    extends: cc.Component,

    properties: {
        trigger: {
            default: Trigger.OnClick,
            type: Trigger,
        },

        audioType: {
            default: AudioType.None,
            type: AudioType,
        },
    },

    editor: {
        executionOrder: -1,
    },


    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    onEnable () {
        if (this.trigger === Trigger.OnPress) {
            this.node.on(cc.Node.EventType.TOUCH_START, function() {
                if (this.node.getComponent(cc.Button) && !this.node.getComponent(cc.Button).interactable) return
                this.PlaySound()
            }.bind(this), this)
        }

        else if (this.trigger === Trigger.OnClick) {
            this.node.on(cc.Node.EventType.TOUCH_END, function() {
                if (this.node.getComponent(cc.Button) && !this.node.getComponent(cc.Button).interactable) return
                this.PlaySound()
            }.bind(this), this)
        }

        else if (this.trigger === Trigger.OnDrag) {
            this.node.on(cc.Node.EventType.TOUCH_MOVE, function() {
                if (this.node.getComponent(cc.Button) && !this.node.getComponent(cc.Button).interactable) return
                this.PlaySound()
            }.bind(this), this)
        }
    },
    
    onDisable: function() {
        this.node.targetOff(this)
    },

    PlaySound() {
        let sn = this.GetSoundName(this.audioType)
        if (sn == null) return
        require("SoundManager").playSound(sn)
    },

    GetSoundName(type) {
        switch(type)
        {
            case AudioType.OpenModal:
                return "se_open";
            case AudioType.CloseModal:
                return "se_back";
            case AudioType.TapButton:
                return "se_tap";
            case AudioType.LargeTransition:
                return "se_confirm";
            case AudioType.SmallTransition:
                return "se_ok";
            case AudioType.Cancel:
                return "se_back";
            case AudioType.Alert:
                return "se_alert";
            case AudioType.OK:
                return "se_ok";
            case AudioType.Slider:
                return "se_slider";
        }
        return null;
    },

    // update (dt) {},
});

PlayAudio.playOpen = function() {
    GameKit.SoundManager.playSound("se_open")
}

PlayAudio.playClose = function() {
    GameKit.SoundManager.playSound("se_back")
}

PlayAudio.playOk = function() {
    GameKit.SoundManager.playSound("se_ok")
}