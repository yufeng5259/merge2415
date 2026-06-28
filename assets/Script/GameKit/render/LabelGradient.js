
cc.Class({
    extends: cc.Component,
    editor: CC_EDITOR && {
        executeInEditMode: true,
        requireComponent: cc.Label,
    },

    properties: {
        _colorFrom: cc.color(255,255,255,255),
        _colorTo: cc.color(255,255,255,255),
        _horizontal: false,

        colorFrom: {
            get: function () {
                return this._colorFrom;
            },
            set: function (value) {
                this._colorFrom = cc.color(value);
                this._updateRenderData();
            }
        },
        colorTo: {
            get: function () {
                return this._colorTo;
            },
            set: function (value) {
                this._colorTo = cc.color(value);
                this._updateRenderData();
            }
        },

        horizontal: {
            get: function () {
                return this._horizontal;
            },
            set: function (value) {
                this._horizontal = value;
                this._updateRenderData();
            }
        }
    },

    onLoad() {
        if (AppKit.SdkManager.IsNative()) this.enabled = false;
    },

    onEnable () {
        this._updateRenderData();
    },

    onDisable () {
        this._updateRenderData();
    },

    _updateRenderData () {
        let label = this.node.getComponent(cc.Label);
        if (label) {
            label._updateRenderData();
        }
    },
});
