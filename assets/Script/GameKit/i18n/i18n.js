const Polyglot = require('polyglot');
let lang = cc.sys.language;

let supportList = ['en', 'es', 'de', 'fr', 'zh_tw', 'ja', 'ko', 'it', 'pt', 'he']
if (!supportList.includes(lang) || CC_EDITOR) {
    lang = 'en';
}

let user_lang = cc.sys.localStorage.getItem("user_language");
if (user_lang) {
    lang = user_lang
}

cc.Label.prototype.updateRightLanguage = function() {
    if (GameKit.i18n.isLangRight() && this.horizontalAlign == cc.Label.HorizontalAlign.LEFT && !this.ARABIC_Right) {
        this.ARABIC_Right = true
        this.horizontalAlign = cc.Label.HorizontalAlign.RIGHT
    }
    if (!GameKit.i18n.isLangRight() && this.ARABIC_Right) {
        this.ARABIC_Right = undefined
        this.horizontalAlign = cc.Label.HorizontalAlign.LEFT
    }
    this.RightLanguage = GameKit.i18n.isLangRight()
}
cc.RichText.prototype.updateRightLanguage = function() {
    if (GameKit.i18n.isLangRight() && this.horizontalAlign == cc.RichText.HorizontalAlign.LEFT && !this.ARABIC_Right) {
        this.ARABIC_Right = true
        this.horizontalAlign = cc.RichText.HorizontalAlign.RIGHT
    }
    if (!GameKit.i18n.isLangRight() && this.ARABIC_Right) {
        this.ARABIC_Right = undefined
        this.horizontalAlign = cc.RichText.HorizontalAlign.LEFT
    }
    this.RightLanguage = GameKit.i18n.isLangRight()
}

let data = require(lang); // update this to set your default displaying language in editor
// let polyglot = null;
let polyglot = new Polyglot({phrases: data, allowMissing: true});
let polyglotEn = new Polyglot({phrases: require("en"), allowMissing: true});


module.exports = {
    /**
     * This method allow you to switch language during runtime, language argument should be the same as your data file name
     * such as when language is 'zh', it will load your 'zh.js' data source.
     * @method init
     * @param language - the language specific data file name, such as 'zh' to load 'zh.js'
     */
    init (language) {
        lang = language;
        data = require(lang);
        polyglot.replace(data);
        cc.sys.localStorage.setItem("user_language", lang);
    },

    getLang() {
        return lang
    },
    
    changeto (nlang) {
        if (lang == nlang) return
        this.init(nlang)
        BigNumber.setLanguage()
        UIRoot.instance.getComponentsInChildren("LabelLocalized").forEach(x => {x.onLoad()})
        UIRoot.instance.getComponentsInChildren(cc.Label).forEach(x => {if (x.updateRightLanguage)x.updateRightLanguage()})
        UIRoot.instance.getComponentsInChildren(cc.RichText).forEach(x => {if (x.updateRightLanguage)x.updateRightLanguage()})
    },

    isLangRight() {
        return lang == "ar" || lang == "he"
    },

    /**
     * this method takes a text key as input, and return the localized string
     * Please read https://github.com/airbnb/polyglot.js for details
     * @method t
     * @return {String} localized string
     * @example
     *
     * var myText = i18n.t('MY_TEXT_KEY');
     *
     * // if your data source is defined as
     * // {"hello_name": "Hello, %{name}"}
     * // you can use the following to interpolate the text
     * var greetingText = i18n.t('hello_name', {name: 'nantas'}); // Hello, nantas
     */
    t (key, opt) {
        if (!this.has(key)) {
            return polyglotEn.t(key, opt)
        }
        return polyglot.t(key, opt)
    },

    has (key) {
        return polyglot.has(key)
    },
    
    sel (obj) {
        if (typeof obj != "object") return obj
        return obj[lang] || obj["en"] || (Object.keys(obj).length > 0 ? obj[Object.keys(obj)[0]] : "");
    },
};