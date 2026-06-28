var BackKeyManager = {}

BackKeyManager.init = function() {
    cc.systemEvent.on(cc.SystemEvent.EventType.KEY_UP, (e) => {
        if (e.keyCode == cc.macro.KEY.back || e.keyCode == cc.macro.KEY.escape) {
            BackKeyManager.callEvnet()
        }
    }); 
}
BackKeyManager.Clear = function() {
    BackKeyManager.callbacks = []
}

BackKeyManager.callbacks = [];

BackKeyManager.registerBackEvent = function(callback) {
    BackKeyManager.callbacks.push(callback);
}

BackKeyManager.unregisterBackEvent = function() {
    if (BackKeyManager.callbacks.length <= 0) return;
    BackKeyManager.callbacks.pop();
}

BackKeyManager.callEvnet = function() {
    if (BackKeyManager.callbacks.length <= 0) return;
    let call = BackKeyManager.callbacks[BackKeyManager.callbacks.length - 1]
    if (call) call();
}

export default BackKeyManager