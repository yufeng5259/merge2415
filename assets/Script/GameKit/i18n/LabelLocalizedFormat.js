const i18n = require('i18n');
cc.Class({
    extends: cc.Component,

    editor: CC_EDITOR && {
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

        args: {
            default: [],
            type: [cc.String],
            notify: function () {
                this.onLoad()
            }
        },
    },

    onLoad () {
        let label = this.getComponent(cc.Label)
        if (label != null) {
            label.string = String.format(i18n.t(this.textKey), ...this.args)
            label.cacheMode = cc.Label.CacheMode.BITMAP
        }
        label = this.getComponent(cc.RichText)
        if (label != null) {
            label.string = String.format(i18n.t(this.textKey), ...this.args)
            if (this.isBold) label.string = '<b>' + label.string + '</b>'
        }
    },
});
