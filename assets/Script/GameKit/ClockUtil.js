

var ClockUtil = {
    _data:{}
}

ClockUtil.Clear = function() {
    this._data = {}
    if (this.intervalID) {
        clearInterval(this.intervalID)
        this.intervalID = null
    }
}

ClockUtil.init = function() {
    var TimeUtil = GameKit.TimeUtil
    var callb = function() {
        let ctime = TimeUtil.FormatTime()
        let hour = ctime.hour
        let minute = ctime.minute
        for (let key in this._data) {
            let d = this._data[key]
            if (d.hour == hour && d.minute == minute) {
                if (d.callback) d.callback()
            }
        }
    }.bind(this)
    setTimeout(() => {
        this.intervalID = setInterval(function() {
            callb()
        }.bind(this), TimeUtil.MinuteInSecond * 1000)
        callb()
    }, (TimeUtil.MinuteInSecond - TimeUtil.FormatTime().second) * 1000 + 300);
}

ClockUtil.RegisterClock = function(key, hour, minute, callback) {
    this._data[key] = ({key:key, hour:hour, minute:minute, callback:callback})
}

ClockUtil.UnRegister = function(key) {
    this._data[key] = null
    delete this._data[key]
}

export default ClockUtil