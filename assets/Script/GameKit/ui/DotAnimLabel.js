const i18n = require('i18n');

cc.Class({
    extends: cc.Component,

    editor: CC_EDITOR && {
        executeInEditMode: true,
    },

    properties: {
        delay: 1,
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

    onLoad () {
        let label = this.getComponent(cc.Label)
        if (label != null) {
            label.string = i18n.t(this.textKey)
        }
        label = this.getComponent(cc.RichText)
        if (label != null) {
            label.string = i18n.t(this.textKey)
            if (this.isBold) label.string = '<b>' + label.string + '</b>'
        }
        this.dotCount = 0
        this.dotT = 0
    },

    update(dt) {
        this.dotT += dt
        if (this.dotT >= this.delay) {
            this.dotCount++
            if (this.dotCount > 3) this.dotCount -= 4
            this.dotT = 0

            let dotstr = ""
            for(let i = 0; i < this.dotCount; i++) {dotstr += "."}

            let label = this.getComponent(cc.Label)
            if (label != null) {
                label.string = i18n.t(this.textKey) + dotstr
            }
            label = this.getComponent(cc.RichText)
            if (label != null) {
                label.string = i18n.t(this.textKey)
                if (this.isBold) label.string = '<b>' + label.string + dotstr + '</b>'
            }
        }
    },
});
