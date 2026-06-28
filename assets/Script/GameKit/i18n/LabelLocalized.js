const i18n = require('i18n');
cc.Class({
    extends: cc.Component,

    editor: CC_EDITOR && {
        menu:"GameKit/Editor/LabelLocalized",
        executeInEditMode: true,
    },

    properties: {
        textKey: {
            default: 'TEXT_KEY',
            multiline: true,
            tooltip: 'Enter i18n key here',
            notify: function () {
                this.onLoad()
            }
        },
        isBold: false,
    },

    setTextData(textData) {
        this._runtimeTextData = textData
        this.onLoad()
    },

    onLoad () {
        let text = this._runtimeTextData != null ? i18n.sel(this._runtimeTextData) : i18n.t(this.textKey)
        let label = this.getComponent(cc.Label)
        if (label != null) {
            label.string = text
            label.cacheMode = cc.Label.CacheMode.BITMAP
        }
        label = this.getComponent(cc.RichText)
        if (label != null) {
            label.string = text
            if (this.isBold) label.string = '<b>' + label.string + '</b>'
        }
    },
});
