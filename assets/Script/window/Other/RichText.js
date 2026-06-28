cc.Class({
    extends: cc.Component,

    privacyHandler(event) {
        cc.sys.openURL("https://getcoingang.com/privacy.html");
    },
    termHandler(event) {
        cc.sys.openURL("https://getcoingang.com/terms-android.html");
    },
});