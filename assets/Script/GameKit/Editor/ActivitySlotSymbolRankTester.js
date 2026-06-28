//说明：
/**
 * 手机排行榜活动数据 25,28活动数据
 * http图片路径必须要先解密
 * 
 */


cc.Class({
    extends: cc.Component,
    editor: {
        menu:"Editor-Tools/ActivitySlotSymbolRankTester",
        executeInEditMode: true,
    }, 
    properties: {
        spTitle:cc.Node,
        readStr: {
            default:"",
            tooltip:"初始数据"
        },
        reset: {
            get () {
                return false;
            },
            set (value) {
                CC_EDITOR && this.readStrShow()
            },
            tooltip:"显示初始数据"
        },
        isClearStage:{
            get () {
                return false;
            },
            set (value) {
                CC_EDITOR && this.clearStage()
            },
            tooltip:"清空舞台"
        },

        showSymbolId:{
            default:0,
            tooltip:"物品Id"
        },
        titleUrl:{
            default:"",
            tooltip:"title图片"
        },
        
        checkUpdate:{
            get(){
                return false
            },
            set (value){
                CC_EDITOR&&this.checkAndUpdate()
            },
            tooltip:"更新数据"
        },
        newStr:"",
    },
    clearStage(){
        this.spTitle.getComponent(cc.Sprite).spriteFrame=null
        this.newStr=""
    },
    checkAndUpdate(){
        this.showImg(this.titleUrl,this.spTitle)
        this.getParams()
    },
    showImg(url,node){
        let sp=node.getComponent(cc.Sprite)
        sp.spriteFrame=null

        // Editor.log(url);

        if (url.startsWith("http")) {
            let urlArr=url.split('/')
            let newUrl="http://localhost/res/"+urlArr[urlArr.length-1]

            this.titleUrl='https://cg-cdn.goldaxe.net/mergeTown/event/img/'+urlArr[urlArr.length-1]


            var loadImg = function() {
                let tex = new cc.RenderTexture()
                let img = new Image()
                function loadCallback () {
                    img.removeEventListener('load', loadCallback);
                    img.removeEventListener('error', errorCallback);
        
                    tex.initWithElement(img)
                    tex._rawUrl = newUrl

                    sp.spriteFrame=new cc.SpriteFrame(tex)
                }
                function errorCallback (e) {
                    img.removeEventListener('load', loadCallback);
                    img.removeEventListener('error', errorCallback);
                }
        
                img.addEventListener('load', loadCallback);
                img.addEventListener('error', errorCallback);
                img.src = newUrl;
            }

            loadImg()
        } else {
            let url1=`db://assets/resources/res/Activity/images/${url}.png/${url}`
            let uuid=Editor.remote.assetdb.urlToUuid(url1)

            // Editor.log(uuid,url1);
            cce.loaderLoad({type: "uuid", uuid: uuid}, function (err, v) {
                if (err) {
                    cc.error(err.message || err);
                    return;
                }
                sp.spriteFrame=v
            }.bind(this));

            this.titleUrl=url
        }
    },
    
    readStrShow(){
        // Editor.log(this.readStr);
        this.metaParam=JSON.parse(this.readStr)
        this.newStr=""
        let __info=this.metaParam.__info
        CCTools.SetNodeByParam(this.spTitle, __info.title)
        this.showImg(__info.title.sprite.image,this.spTitle)

        this.showSymbolId = this.metaParam.symbolId || this.metaParam.showSymbolId
        
    },
    getParams(){
        let str=this.readStr
        let dt=JSON.parse(str)
        if(dt.showSymbolId){
            let oldShowSymbolId=dt.showSymbolId
            const regex = new RegExp(`_${oldShowSymbolId}`,"ig");
            str=str.replace(regex,'_'+this.showSymbolId)
            dt=JSON.parse(str)
            dt.showSymbolId=this.showSymbolId
        }

        let __info=dt.__info
        this.GetNodeParam(this.spTitle, __info.title)
        this.showImg(__info.title.sprite.image,this.spTitle)

        this.newStr=JSON.stringify(dt)
        // Editor.log(str)
    },
    GetNodeParam(node,dt){
        if(!dt)dt={}
        switch(node.name){
            case 'image':
                dt.y=node.y
            break
            case 'close':
                dt.x=node.x
                dt.y=node.y
                dt.active=node.active
            break
            case 'button':
                dt.y=node.y
                dt.width=node.width
            break
            case 'labelButton':

            break
            case 'timer':
                dt.y=node.y
                if(node.getComponent(cc.LabelOutline)){
                    let color=node.getComponent(cc.LabelOutline).color
                    dt.outline={color:[color.getR(),color.getG(),color.getB()],width:node.getComponent(cc.LabelOutline).width}
                }
            break
            case 'message':
                dt.y=node.y
                dt.width=node.width
                dt.height=node.height
                dt.label.fontSize=node.getComponent(cc.RichText).fontSize
                dt.label.maxWidth=node.getComponent(cc.RichText).maxWidth
            break
            case 'message_shadow':
                dt.y=node.y
                dt.width=node.width
                dt.height=node.height
                
            break
            case 'title':
                dt.x=node.x
                dt.y=node.y
                dt.active=node.active
                dt.sprite.image=this.titleUrl
            break
        }

    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    start () {

    },

    // update (dt) {},
});
