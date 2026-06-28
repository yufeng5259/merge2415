
/*
 * <p>
 * sizes a Node object x,y pixels by modifying its position property.                                  <br/>
 * x and y are relative to the position of the object.                                                     <br/>
 * Several sizeBy actions can be concurrently called, and the resulting                                  <br/>
 * sizement will be the sum of individual sizements.
 * </p>
 * @class SizeBy
 * @extends ActionInterval
 * @param {Number} duration duration in seconds
 * @param {Vec2|Number} deltaPos
 * @param {Number} [deltaY]
 * @example
 * var actionTo = new SizeBy(2, cc.v2(windowSize.width - 40, windowSize.height - 40));
 */
var SizeBy = cc.Class({
    name: 'cce.SizeBy',
    extends: cc.ActionInterval,

    ctor:function () {

        this._positionDelta = cc.v2(0, 0);
        this._startPosition = cc.v2(0, 0);
        this._previousPosition = cc.v2(0, 0);

        let [duration, deltaPos, deltaY] = [arguments[0], arguments[1], arguments[2]]
		deltaPos !== undefined && SizeBy.prototype.initWithDuration.call(this, duration, deltaPos, deltaY);
    },

    /*
     * Initializes the action.
     * @param {Number} duration duration in seconds
     * @param {Vec2} position
     * @param {Number} [y]
     * @return {Boolean}
     */
    initWithDuration:function (duration, position, y) {
        if (cc.ActionInterval.prototype.initWithDuration.call(this, duration)) {
	        if(position.x !== undefined) {
		        y = position.y;
		        position = position.x;
	        }

            this._positionDelta.x = position;
            this._positionDelta.y = y;
            return true;
        }
        return false;
    },

    clone:function () {
        var action = new SizeBy();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration, this._positionDelta);
        return action;
    },

    startWithTarget:function (target) {
        cc.ActionInterval.prototype.startWithTarget.call(this, target);
        var locPosX = target.width;
        var locPosY = target.height;
        this._previousPosition.x = locPosX;
        this._previousPosition.y = locPosY;
        this._startPosition.x = locPosX;
        this._startPosition.y = locPosY;
    },

    update:function (dt) {
        dt = this._computeEaseTime(dt);
        if (this.target) {
            var x = this._positionDelta.x * dt;
            var y = this._positionDelta.y * dt;
            var locStartPosition = this._startPosition;
            if (cc.macro.ENABLE_STACKABLE_ACTIONS) {
                var targetX = this.target.width;
                var targetY = this.target.height;
                var locPreviousPosition = this._previousPosition;

                locStartPosition.x = locStartPosition.x + targetX - locPreviousPosition.x;
                locStartPosition.y = locStartPosition.y + targetY - locPreviousPosition.y;
                x = x + locStartPosition.x;
                y = y + locStartPosition.y;
	            locPreviousPosition.x = x;
	            locPreviousPosition.y = y;
                //this.target.setPosition(x, y);
                this.target.width = x
                this.target.height = y
            } else {
                //this.target.setPosition(locStartPosition.x + x, locStartPosition.y + y);
                this.target.width = locStartPosition.x + x
                this.target.height = locStartPosition.y + y
            }
        }
    },

    reverse:function () {
        var action = new SizeBy(this._duration, cc.v2(-this._positionDelta.x, -this._positionDelta.y));
        this._cloneDecoration(action);
        this._reverseEaseList(action);
        return action;
    }
});

/**
 * !#en
 * sizes a Node object x,y pixels by modifying its position property.                                  <br/>
 * x and y are relative to the position of the object.                                                     <br/>
 * Several sizeBy actions can be concurrently called, and the resulting                                  <br/>
 * sizement will be the sum of individual sizements.
 * !#zh 改变到指定的尺寸。
 * @method sizeBy
 * @param {Number} duration duration in seconds
 * @param {Vec2|Number} deltaSizeOrWidth
 * @param {Number} [deltaHeight]
 * @return {ActionInterval}
 * @example
 * // example
 * var actionTo = cce.sizeBy(2, cc.v2(windowSize.width - 40, windowSize.height - 40));
 */
cce.sizeBy = function (duration, deltaSizeOrWidth, deltaHeight) {
    return new SizeBy(duration, deltaSizeOrWidth, deltaHeight);
};


/*
 * sizes a Node object to the position x,y. x and y are absolute coordinates by modifying its position property. <br/>
 * Several SizeTo actions can be concurrently called, and the resulting                                            <br/>
 * sizement will be the sum of individual sizements.
 * @class SizeTo
 * @extends SizeBy
 * @param {Number} duration duration in seconds
 * @param {Vec2|Number} position
 * @param {Number} [y]
 * @example
 * var actionBy = new SizeTo(2, cc.v2(80, 80));
 */
var SizeTo = cc.Class({
    name: 'cce.SizeTo',
    extends: SizeBy,

    ctor:function () {
        this._endPosition = cc.v2(0, 0);

        let [duration, position, y] = [arguments[0], arguments[1], arguments[2]]
		position !== undefined && SizeTo.prototype.initWithDuration.call(this, duration, position, y);
    },

    /*
     * Initializes the action.
     * @param {Number} duration  duration in seconds
     * @param {Vec2} position
     * @param {Number} [y]
     * @return {Boolean}
     */
    initWithDuration:function (duration, position, y) {
        if (SizeBy.prototype.initWithDuration.call(this, duration, position, y)) {
	        if(position.x !== undefined) {
		        y = position.y;
		        position = position.x;
	        }

            this._endPosition.x = position;
            this._endPosition.y = y;
            return true;
        }
        return false;
    },

    clone:function () {
        var action = new SizeTo();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration, this._endPosition);
        return action;
    },

    startWithTarget:function (target) {
        SizeBy.prototype.startWithTarget.call(this, target);
        this._positionDelta.x = this._endPosition.x - target.width;
        this._positionDelta.y = this._endPosition.y - target.height;
    }
});

/**
 * !#en
 * sizes a Node object to the position x,y. x and y are absolute coordinates by modifying its position property. <br/>
 * Several sizeTo actions can be concurrently called, and the resulting                                            <br/>
 * sizement will be the sum of individual sizements.
 * !#zh 改变到指定的尺寸。
 * @method sizeTo
 * @param {Number} duration duration in seconds
 * @param {Vec2|Number} sizeOrWidth
 * @param {Number} [height]
 * @return {ActionInterval}
 * @example
 * // example
 * var actionBy = cce.SizeTo(2, cc.v2(80, 80));
 */
cce.sizeTo = function (duration, sizeOrWidth, height) {
    return new SizeTo(duration, sizeOrWidth, height);
};


/* Fills an object that implements the cc.RGBAProtocol protocol. It modifies the opacity from the current value to a custom one.
 * @warning This action doesn't support "reverse"
 * @class FillTo
 * @extends ActionInterval
 * @param {Number} duration
 * @param {Number} opacity 0-255, 0 is transparent
 * @example
 * var action = new cc.FillTo(1.0, 0);
 */
var FillTo = cc.Class({
    name: 'cce.FillTo',
    extends: cc.ActionInterval,

    ctor:function () {
        this._toOpacity = 0
        this._fromOpacity = 0

        let [duration, opacity] = [arguments[0], arguments[1]]
		opacity !== undefined && FillTo.prototype.initWithDuration.call(this, duration, opacity);
    },

    /*
     * Initializes the action.
     * @param {Number} duration  duration in seconds
     * @param {Number} opacity
     * @return {Boolean}
     */
    initWithDuration:function (duration, opacity) {
        if (cc.ActionInterval.prototype.initWithDuration.call(this, duration)) {
            this._toOpacity = opacity;
            return true;
        }
        return false;
    },

    clone:function () {
        var action = new FillTo();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration, this._toOpacity);
        return action;
    },

    update:function (time) {
        time = this._computeEaseTime(time);
        var fromOpacity = this._fromOpacity !== undefined ? this._fromOpacity : 255;
        let sprite = this.target.getComponent(cc.Sprite)
        if (sprite == null) return
        sprite.fillRange = fromOpacity + (this._toOpacity - fromOpacity) * time;
    },

    startWithTarget:function (target) {
        let sprite = target.getComponent(cc.Sprite)
        if (sprite == null) return
        cc.ActionInterval.prototype.startWithTarget.call(this, target);
        this._fromOpacity = sprite.fillRange;
    }
});

/**
 * !#en
 * Fills an object that implements the cc.RGBAProtocol protocol.
 * It modifies the opacity from the current value to a custom one.
 * !#zh 修改fillrange到指定值。
 * @method fillTo
 * @param {Number} duration
 * @param {Number} fillrange 0-1, 0 is empty
 * @return {ActionInterval}
 * @example
 * // example
 * var action = cce.fillTo(1.0, 0);
 */
cce.fillTo = function (duration, fillrange) {
    return new FillTo(duration, fillrange);
};

/* Fills In an object that implements the cc.RGBAProtocol protocol. It modifies the opacity from 0 to 255.<br/>
 * The "reverse" of this action is FillOut
 * @class FillIn
 * @extends FillTo
 * @param {Number} duration duration in seconds
 */
var FillIn = cc.Class({
    name: 'cce.FillIn',
    extends: FillTo,
    
    ctor:function () {
        this._reverseAction = null
        
        var duration = arguments[0]
        if (duration == null)
            duration = 0;
        FillIn.prototype.initWithDuration.call(this, duration, 1);
    },

    reverse:function () {
        var action = new FillOut();
        action.initWithDuration(this._duration, 0);
        this._cloneDecoration(action);
        this._reverseEaseList(action);
        return action;
    },

    clone:function () {
        var action = new FillIn();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration, this._toOpacity);
        return action;
    },

    startWithTarget:function (target) {
        if(this._reverseAction)
            this._toOpacity = this._reverseAction._fromOpacity;
        FillTo.prototype.startWithTarget.call(this, target);
    }
});

/**
 * !#en Fills In an object that implements the cc.RGBAProtocol protocol. It modifies the opacity from 0 to 255.
 * !#zh 充满效果。
 * @method FillIn
 * @param {Number} duration duration in seconds
 * @return {ActionInterval}
 * @example
 * //example
 * var action = cc.FillIn(1.0);
 */
cce.fillIn = function (duration) {
    return new FillIn(duration);
};


/* Fills Out an object that implements the cc.RGBAProtocol protocol. It modifies the opacity from 255 to 0.
 * The "reverse" of this action is FillIn
 * @class FillOut
 * @extends FillTo
 * @param {Number} duration duration in seconds
 */
var FillOut = cc.Class({
    name: 'cce.FillOut',
    extends: FillTo,

    ctor:function () {
        
        var duration = arguments[0]
        if (duration == null)
            duration = 0;
        FillOut.prototype.initWithDuration.call(this, duration, 0);
    },

    reverse:function () {
        var action = new FillIn();
        action._reverseAction = this;
        action.initWithDuration(this._duration, 1);
        this._cloneDecoration(action);
        this._reverseEaseList(action);
        return action;
    },

    clone:function () {
        var action = new FillOut();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration, this._toOpacity);
        return action;
    }
});

/**
 * !#en Fills Out an object that implements the cc.RGBAProtocol protocol. It modifies the opacity from 255 to 0.
 * !#zh 去空效果。
 * @method FillOut
 * @param {Number} duration  duration in seconds
 * @return {ActionInterval}
 * @example
 * // example
 * var action = cc.FillOut(1.0);
 */
cce.fillOut = function (duration) {
    return new FillOut(duration);
};


//逐帧action
var UpdateValue = cc.Class({
    name: 'cce.UpdateValue',
    extends: cc.ActionInterval,

    ctor:function () {

        let [duration, callback] = [arguments[0], arguments[1]]

        this._t = 0
        this._callback = callback
        
        UpdateValue.prototype.initWithDuration.call(this, duration, this._callback);
    },

    initWithDuration:function (duration, callback) {
        if (cc.ActionInterval.prototype.initWithDuration.call(this, duration)) {
	        
            return true;
        }
        return false;
    },

    clone:function () {
        var action = new UpdateValue();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration, this._callback);
        return action;
    },

    startWithTarget:function (target) {
        cc.ActionInterval.prototype.startWithTarget.call(this, target);
    },

    update:function (dt) {
        dt = this._computeEaseTime(dt);
        if (this._callback) this._callback(dt - this._t, dt)
        this._t = dt
    },

    reverse:function () {
        var action = new UpdateValue(this._duration, this._callback);
        this._cloneDecoration(action);
        this._reverseEaseList(action);
        return action;
    }
});

cce.updateValue = function (duration, callback) {
    return new UpdateValue(duration, callback);
};