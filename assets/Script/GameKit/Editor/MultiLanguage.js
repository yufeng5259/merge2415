const LanguageItem = require('LanguageItem');
var MultiLanguage=cc.Class({
    extends: cc.Component,
    // editor: {
    //     menu:"Editor-Tools/MultiLanguage",
    //     executeInEditMode: true,
    // }, 
    properties: {
        supportList: {
            default: [],
            type:LanguageItem,
            tooltip:"多语言配置"
        },
    },
});
