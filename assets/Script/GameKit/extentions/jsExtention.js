/* 
 * String
 */
//在字符串的第sn个字后面插入字符串
String.prototype.insert = function(sn, flg){
    var start = this.substr(0, sn);
    var end = this.substr(sn, this.length);
    var newstr = start + flg + end;
    return newstr;
}

//用 {0}参数 格式化字符串
String.prototype.format = function(args) {
    var result = this;
    if (arguments.length > 0) {
        if (arguments.length == 1 && typeof (args) == "object") {
            for (var key in args) {
                if (args[key] != undefined) {
                    var reg = new RegExp("({" + key + "})", "g");
                    result = result.replace(reg, args[key]);
                }
            }
        }
        else {
            for (var i = 0; i < arguments.length; i++) {
                if (arguments[i] != undefined) {
                    //var reg = new RegExp("({[" + i + "]})", "g");//这个在索引大于9时会有问题，谢谢何以笙箫的指出
                    var reg = new RegExp("({)" + i + "(})", "g");
                    result = result.replace(reg, arguments[i]);
                }
            }
        }
    }
    return result;
}
String.format = function () {
    if (arguments.length == 0)
        return null;

    var str = arguments[0];
    for (var i = 1; i < arguments.length; i++) {
        var re = new RegExp('\\{' + (i - 1) + '\\}', 'gm');
        str = str.replace(re, arguments[i]);
    }
    return str;
}

//字符串首尾判断
if (typeof String.prototype.startsWith != 'function') {
    String.prototype.startsWith = function (prefix){
        return this.slice(0, prefix.length) === prefix;
    };
}
if (typeof String.prototype.endsWith != 'function') {
    String.prototype.endsWith = function(suffix) {
        return this.indexOf(suffix, this.length - suffix.length) !== -1;
    };
}

//字符串包含
if (typeof String.prototype.contains != 'function') {
    String.prototype.contains = function(item) {
        let pos = this.indexOf(item)
        return pos > -1
    };
}

/* 
 * Math
 */
//限制n在范围内
Math.clamp = function(n, min, max) {
    return Math.max(min, Math.min(max, n));
}

//取区间内 某个位置的值
Math.lerp = function(m, n, t) {
    t = Math.clamp(t, 0, 1)
    return m + (n - m) * t
}

/* 
 * Array
 */
//array包含
if (typeof Array.prototype.includes != 'function') {
    Array.prototype.includes = function(item) {
        let pos = this.indexOf(item)
        return pos > -1
    };
}
if (typeof Array.prototype.contains != 'function') {
    Array.prototype.contains = Array.prototype.includes;
}

//array移除某项
if (typeof Array.prototype.removeAt != 'function') {
    Array.prototype.removeAt = function(pos) {
        if (pos > -1) this.splice(pos, 1)
        return this
    };
}
if (typeof Array.prototype.remove != 'function') {
    Array.prototype.remove = function(item) {
        let pos = this.indexOf(item)
        if (pos > -1) this.removeAt(pos)
        return this
    };
}

//array插入
if (typeof Array.prototype.insert != 'function') {
    Array.prototype.insert = function(pos, item) {
        this.splice(pos, 0, item)
        return this
    };
}

//array打乱顺序
if (!Array.prototype.derangedArray) {
    Array.prototype.derangedArray = function() {
        for(var j, x, i = this.length; i; j = Math.floor(Math.random() * i), x = this[--i], this[i] = this[j], this[j] = x);
        return this;
    };
}

//array查找所有索引
if (!Array.prototype.indexesOf) {
    Array.prototype.indexesOf = function(n) {
        let r = []
        for(var i = 0; i < this.length; i++) { if (this[i] == n) r.push(i)};
        return r;
    };
}

/* 
 * Node
 */
// 为 Node 添加 node 属性，指向自身（方便统一接口）
if (typeof cc.Node !== 'undefined') {
    // 在 Node 的原型上添加 getter
    Object.defineProperty(cc.Node.prototype, 'node', {
        get: function() {
            return this;
        },
        enumerable: false,
        configurable: true
    });
    // 兼容 getWorldPosition 方法：2.4.x 版本需要 out 参数
    var originalGetWorldPosition = cc.Node.prototype.getWorldPosition;
    if (originalGetWorldPosition) {
        cc.Node.prototype.getWorldPosition = function(out) {
            // 如果没有传入 out 参数，自动创建一个并返回
            if (!out) {
                out = cc.v2();
            }
            // 调用原始方法
            return originalGetWorldPosition.call(this, out);
        };
    }
    Object.defineProperty(cc.Node.prototype, 'rotation', {
        get: function() {
            return -this.angle;
        },
        set: function(value) {
            this.angle = -value;
        },
        enumerable: true,
        configurable: true
    });
}

/* 
 * Sprite
 */
// 兼容 _onTextureLoaded 方法：2.4.x 版本已移除此方法
if (typeof cc.Sprite !== 'undefined') {
    // 为 Sprite 添加 _onTextureLoaded 兼容方法
    if (!cc.Sprite.prototype._onTextureLoaded) {
        cc.Sprite.prototype._onTextureLoaded = function() {
            // 在 2.4.x 中，通过重新设置 spriteFrame 来触发更新
            if (this.spriteFrame) {
                var spf = this.spriteFrame;
                // 临时设置为 null 再设置回来，触发内部更新
                this.spriteFrame = null;
                this.spriteFrame = spf;
            }
        };
    }
}

/* 
 * Function
 */
global.nullFunction = function(){}
global.addFunction = function(func, func2) {
    return function() {
        if (func && typeof func == "function") func()
        if (func2 && typeof func2 == "function") func2()
    }
}

/* 
 * Interval
 */
window.timeouts = {}
window.intervals = {}
window.osetTimeout = window.setTimeout
window.osetInterval = window.setInterval
window.oclearTimeout = window.clearTimeout
window.oclearInterval = window.clearInterval
var _parseArgs =function (type, args) {
    var ns = typeof args[0] === "function" ? "no_ns" : args[0];
    if (ns !== "no_ns")[].splice.call(args, 0, 1);
    if (!window[type][ns]) window[type][ns] = [];
    return {
        ns: ns,
        args: args
    };
}
var _removeTimer = function (type, args) {
    var fnToCall = type === "timeouts" ? "oclearTimeout" : "oclearInterval",
        timerId = args[0];
    window[fnToCall].apply(this, args);
    for (var k in window[type]) {
        for (var i = 0, z = window[type][k].length; i < z; i++) {
            if (window[type][k][i] === timerId) {
                window[type][k].splice(i, 1);
                if (!window[type][k].length) delete window[type][k];
                return;                        
            }
        }
    }
}
var _clearAllTimer = function (type, ns) {
    var timersToClear = ns ? window[type][ns] : (function () {
        var timers = [];
        for (var k in window[type]) {
            timers = timers.concat(window[type][k]);
        }
        return timers;
    }());
    for (var i = 0, z = timersToClear.length; i < z; i++) {
        _removeTimer(type, [timersToClear[i]]);
    }
}
window.setTimeout = function () {
    var args = _parseArgs('timeouts', arguments),
        timeout = window.osetTimeout.apply(this, args.args);
    window.timeouts[args.ns].push(timeout);
    return timeout;
},
window.setInterval = function () {
    var args = _parseArgs('intervals', arguments),
        interval = window.osetInterval.apply(this, args.args);
    window.intervals[args.ns].push(interval);
    return interval;
},
window.clearTimeout = function () {
    _removeTimer('timeouts', arguments);
},
window.clearInterval = function () {
    _removeTimer('intervals', arguments);
},
window.clearAllTimeout = function () {
    _clearAllTimer('timeouts', arguments[0]);
},
window.clearAllInterval = function () {
    _clearAllTimer('intervals', arguments[0]);
};