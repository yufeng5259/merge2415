
cc.Class({
    extends: cc.Component,

    editor: CC_EDITOR && {
        menu:"GameKit/extentions/CCLabelMaxLines",
        executeInEditMode: true,
    },

    properties: {
        maxLines: {
            default: 0,
            
            range: [0, Number.MAX_VALUE, 1],
            notify: function () {
                this.setLines()
            }
        },

        actualFontSize: {
            displayName: 'Actual Font Size',
            animatable: false,
            readonly: true,
            get () {
                let label = this.getComponent(cc.Label)
                if (label) {
                    return label.actualFontSize || 0
                }

                let richText = this.getComponent(cc.RichText)
                if (richText) {
                    return richText.actualFontSize || 0
                }
                return 0;
            },
            tooltip: CC_DEV && 'i18n:COMPONENT.label.actualFontSize',
        },
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        this.setLines();
    },

    start () {

    },

    setLines() {

        let label = this.getComponent(cc.Label)
        if (label) {
            label.maxLines = this.maxLines
        }

        let richText = this.getComponent(cc.RichText)
        if (richText) {
            richText.maxLines = this.maxLines
        }
    },

    // update (dt) {},
});
