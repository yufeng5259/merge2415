//说明：
/**
 * 手机排行榜活动数据 27活动数据
 * http图片路径必须要先解密
 * 
 */


cc.Class({
    extends: cc.Component,
    editor: {
        menu:"Editor-Tools/ActivitySlotSymbolShowTester",
        executeInEditMode: true,
    }, 
    properties: {
        nodes: [cc.Node],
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
        imgNode:cc.Node,
        imageUrl:{
            default:"",
            tooltip:"插图"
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
        this.newStr=""
    },
    checkAndUpdate(){
        this.getParams()
        this.showImg2(this.imageUrl,this.imgNode)
    },
    showImg2(url,node){
        let sp=node.getComponent(cc.Sprite)
        if(!sp)return
        sp.spriteFrame=null

        if (url.startsWith("http")) {
            let urlArr=url.split('/')
            let newUrl="http://localhost/res/"+urlArr[urlArr.length-1]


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
            cce.loaderLoad({type: "uuid", uuid: uuid}, function (err, v) {
                if (err) {
                    cc.error(err.message || err);
                    return;
                }
                sp.spriteFrame=v
            }.bind(this));
        }
    },
    showImg(url,node){
        let sp=node.getComponent(cc.Sprite)
        if(!sp)return
        sp.spriteFrame=null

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
        this.nodes.forEach(x => {
            CCTools.SetNodeByParam(x, this.metaParam[x.name])
            if(x.name=='title'){
                this.showImg(this.metaParam[x.name].sprite.image,x)
            }
        })

        this.showSymbolId = this.metaParam.symbolId || this.metaParam.showSymbolId
    },
    getParams(){
        let str=this.readStr
        let dt=JSON.parse(str)
        Editor.log(dt.showSymbolId,dt.symbolId)
        if(dt.showSymbolId||dt.symbolId){
            let oldShowSymbolId=dt.showSymbolId||dt.symbolId
            const regex = new RegExp(`_${oldShowSymbolId}`,"ig");
            str=str.replace(regex,'_'+this.showSymbolId)
            dt=JSON.parse(str)
            if(dt.showSymbolId){
                dt.showSymbolId=this.showSymbolId
            }else if(dt.symbolId){
                dt.symbolId=this.showSymbolId
            }
        }

        if(dt.close){
            delete dt.close
        }

        this.nodes.forEach(x => {
            this.GetNodeParam(x,dt[x.name],dt)
            if(x.name=='title'){
                this.showImg(dt[x.name].sprite.image,x)
            }
        })

        this.newStr=JSON.stringify(dt)
        // Editor.log(str)
    },
    GetNodeParam(node,obj,dt){
        if(!obj)obj=dt[node.name]={}
        switch(node.name){
            case 'image':
                obj.y=node.y
            break
            case 'close':
                obj.y=node.y
                obj.active=node.active
            break
            case 'button':
                obj.y=node.y
                obj.width=node.width
            break
            case 'labelButton':

            break
            case 'timer':
                obj.y=node.y
            break
            case 'message':
                obj.y=node.y
                obj.width=node.width
                obj.height=node.height
                obj.label.fontSize=node.getComponent(cc.RichText).fontSize
                obj.label.maxWidth=node.getComponent(cc.RichText).maxWidth
            break
            case 'message_shadow':
                obj.y=node.y
                obj.width=node.width
                obj.height=node.height
                
            break
            case 'title':
                obj.x=node.x
                obj.y=node.y
                obj.active=node.active
                obj.sprite.image=this.titleUrl
            break
        }

    },
});
