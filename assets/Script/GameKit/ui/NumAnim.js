//数字变动动画
cc.Class({
    extends: cc.Component,

    ctor(){
        this.playing = false
        this.fromValue = 0
        this.toValue = 0
        this.playTime = 0
        this.currentValue = 0
        this.duration = 0
    },

    properties: {
        targetLabel: cc.Label,
    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    update (dt) {
        if (this.playing == true) {
            this.playTime += dt
            this.currentValue = Math.lerp(this.fromValue, this.toValue, this.playTime / this.duration)
            this.currentValue = Math.floor(this.currentValue)
            if(this.playTime >= this.duration){
                this.playTime = this.duration
                this.playing = false
                this.currentValue = this.toValue
            }
            this.setValue(this.currentValue)
        }        
    },

    playAnim: function(from, to, duration){
        if (duration <= 0) {
            this.setCurrentValue(to)
            return
        }
        if (from == null) from = this.currentValue
        this.playing = true
        this.fromValue = from
        this.toValue = to
        this.playTime = 0
        this.duration = duration
        this.setValue(from)
    },

    setValue:function(value){
        this.targetLabel.string = GameKit.StringUtil.formatNumber(value)
    },

    getCurrentValue: function(){
        return this.currentValue
    },
    setCurrentValue: function(v){
        this.currentValue = v
        this.setValue(this.currentValue)
    },

});
