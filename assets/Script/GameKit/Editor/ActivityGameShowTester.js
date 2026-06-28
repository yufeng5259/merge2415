//说明：
/**
 * 动态活动数据  25,28活动数据
 * http图片路径必须要先解密
 * 
 * 点击checkUpdate生成新的数据
 * 
 */
var LanguageItem = require('LanguageItem')
var MultiLanguage = require('MultiLanguage')
cc.Class({
    extends: cc.Component,
    editor: {
        menu: "Editor-Tools/ActivityGameShowTester",
        executeInEditMode: true,
    },
    properties: {
        nodes: [cc.Node],
        readStr: {
            default: "",
            tooltip: "初始数据"
        },
        reset: {
            get() {
                return false;
            },
            set(value) {
                CC_EDITOR && this.readStrShow()
            },
            tooltip: "显示初始数据"
        },
        isClearStage: {
            get() {
                return false;
            },
            set(value) {
                CC_EDITOR && this.clearStage()
            },
            tooltip: "清空舞台"
        },

        showSymbolId: {
            default: 0,
            tooltip: "物品Id"
        },
        updateSymbol: {
            get() {
                return false
            },
            set(value) {
                CC_EDITOR && this.updateSymbolHandler()
            },
            tooltip: "Symbol"
        },


        ImageURL: {
            default: "",
            tooltip: "背景图"
        },

        checkUpdate: {
            get() {
                return false
            },
            set(value) {
                CC_EDITOR && this.checkAndUpdate()
            },
            tooltip: "更新数据"
        },
        newStr: "",
    },
    clearStage() {
        this.spBg.spriteFrame = null
        // this.nodes[5].getComponent(cc.RichText).string=''
        // this.nodes[6].getComponent(cc.RichText).string=''
        this.nodes.forEach(x => {
            if (x.name == 'message' || x.name == 'message_shadow') {
                if (x.getComponent(cc.RichText)) {
                    x.getComponent(cc.RichText).string = ''
                } else if (x.getComponent(cc.Label)) {
                    x.getComponent(cc.Label).string = ''
                }
            }

        })
        this.newStr = ""
    },
    onLoad() {
        if (CC_EDITOR) {
            this.spBg = this.nodes[0].getComponent(cc.Sprite);
            this.readStrShow()
            this.showBg()
        }
    },
    //根据舞台配置更新数据
    checkAndUpdate() {
        this.showBg()

        this.getParams()
    },
    updateSymbolHandler() {
        if (this.showSymbolId < 0) return
        //更新多语言中含有SymbolId的地方
        this.nodes.forEach(node => {
            if (node.name == 'message' || node.name == 'message_shadow') {
                if (!node.getComponent(MultiLanguage)) {
                    node.addComponent(MultiLanguage)
                }
                let arr = node.getComponent(MultiLanguage).supportList
                arr.forEach(element => {
                    let oldShowSymbolId = this.showSymbolId
                    const regex = new RegExp(`_${oldShowSymbolId}`, "ig");
                    element.labelStr = element.labelStr.replace(regex, '_' + this.showSymbolId)

                });

            }
        })

    },
    showBg() {
        let url = this.ImageURL
        if (url.length < 4) return
        this.spBg = this.nodes[0].getComponent(cc.Sprite);
        this.spBg.spriteFrame = null
        let self = this
        if (url.startsWith("http")) {
            var loadImg = function () {
                let tex = new cc.RenderTexture()
                let img = new Image()
                function loadCallback() {
                    img.removeEventListener('load', loadCallback);
                    img.removeEventListener('error', errorCallback);

                    tex.initWithElement(img)
                    tex._rawUrl = url

                    self.spBg.spriteFrame = new cc.SpriteFrame(tex)

                    // if (cb) cb(null, tex)
                }
                function errorCallback(e) {
                    img.removeEventListener('load', loadCallback);
                    img.removeEventListener('error', errorCallback);

                    // Logs.Error("img src error", url, localUrl)
                    // if (cb) cb(e||"src error " + url)
                }

                img.addEventListener('load', loadCallback);
                img.addEventListener('error', errorCallback);
                img.src = url;
            }

            loadImg()

        } else {
            let url1 = `db://assets/resources/res/Activity/images/${url}.png/${url}`
            let uuid = Editor.remote.assetdb.urlToUuid(url1)
            // Editor.log(url)
            // Editor.log(uuid)
            cce.loaderLoad({ type: "uuid", uuid: uuid }, function (err, v) {
                if (err) {
                    cc.error(err.message || err);
                    return;
                }
                this.spBg.spriteFrame = v
            }.bind(this));
        }
    },
    // 读取数据
    readStrShow() {
        // Editor.log(this.readStr);
        this.metaParam = JSON.parse(this.readStr)
        this.newStr = ""
        this.spBg = this.nodes[0].getComponent(cc.Sprite);
        this.spBg.spriteFrame = null
        this.oldSymbolId = -1

        for (const key in this.metaParam) {
            if (Object.hasOwnProperty.call(this.metaParam, key)) {
                if (key == 'showSymbolId') {
                    this.oldSymbolId = this.metaParam[key]
                }
            }
        }

        this.showSymbolId = this.oldSymbolId

        this.nodes.forEach(x => {
            //根据数据显示
            CCTools.SetNodeByParam(x, this.metaParam[x.name])
            //根据解析label数据

            this.parserLabelNodeParam(x, this.metaParam[x.name])
        })




    },
    parserLabelNodeParam(node, dt) {
        // Editor.log(JSON.stringify(dt))
        switch (node.name) {
            case 'message':


                break
            case 'message_shadow':
                // Editor.log(JSON.stringify(dt.label.string))
                this.readLabelString(node, dt.label.string)

                break
            case 'labelButton':
                this.readLabelString(node, dt.label.string)
                break;


        }

    },
    readLabelString(node, dt) {
        let keys = Object.keys(dt)

        let arr = []
        for (const key in dt) {
            if (Object.hasOwnProperty.call(dt, key)) {
                const element = dt[key];
                let it = new LanguageItem()
                it.language = key
                it.labelStr = element
                arr.push(it)

            }
        }

        if (arr.length > 0) {
            if (!node.getComponent(MultiLanguage)) {
                node.addComponent(MultiLanguage)
            }
            node.getComponent(MultiLanguage).supportList = arr
        } else {
            if (node.getComponent(MultiLanguage)) {
                node.removeComponent(MultiLanguage)
            }
        }

    },
    // 更新数据
    getParams() {
        let str = this.readStr
        let dt = {}
        if (str != "") {
            dt = JSON.parse(str)
        }

        // let 
        if (dt.showSymbolId) {
            if (this.showSymbolId == -1) {
                delete dt.showSymbolId
            } else {
                dt.showSymbolId = this.showSymbolId
            }
            // let oldShowSymbolId=this.oldSymbolId
            // const regex = new RegExp(`_${oldShowSymbolId}`,"ig");
            // str=str.replace(regex,'_'+this.showSymbolId)
            // dt=JSON.parse(str)
            // dt.showSymbolId=this.showSymbolId
        }


        // 
        this.nodes.forEach(x => {
            // if(!x.active){
            //     delete dt[x.name]
            // }else{
            //     this.GetNodeParam(x,dt[x.name])
            // }
            if (x.active) {
                if (!dt[x.name]) dt[x.name] = {}
                this.GetNodeParam(x, dt[x.name])
            } else {
                if (dt[x.name]) delete dt[x.name]
            }
        })

        // this.nodes.forEach(x => {
        //     CCTools.SetNodeByParam(x, dt[x.name])
        // })

        this.newStr = JSON.stringify(dt)
        // Editor.log(str)
    },
    // 读取节点数据
    GetNodeParam(node, dt) {
        if (!dt) dt = {}
        // image
        // close
        // button
        // labelButton
        // timer
        // message
        // message_shadow
        // Editor.log(node.name);
        switch (node.name) {
            case 'image':
                dt.y = node.y
                dt.x = node.x
                break
            case 'close':
                dt.x = node.x
                dt.y = node.y
                dt.active = node.active
                break
            case 'button':
                dt.y = node.y
                dt.width = node.width
                break
            case 'labelButton':
                dt.y = node.y
                dt.width = node.width
                dt.height = node.height
                if (!dt.label) {
                    break
                }
                this.parserText(dt, node)

                break
            case 'timer':
                dt.y = node.y
                if (node.getComponent(cc.LabelOutline)) {
                    let color = node.getComponent(cc.LabelOutline).color
                    dt.outline = { color: [color.getR(), color.getG(), color.getB()], width: node.getComponent(cc.LabelOutline).width }
                }

                break
            case 'message':
                dt.y = node.y
                dt.width = node.width
                dt.height = node.height
                if (!dt.label) {
                    dt.label = {}
                }
                dt.label.fontSize = node.getComponent(cc.RichText).fontSize
                dt.label.maxWidth = node.getComponent(cc.RichText).maxWidth
                dt.label.lineHeight = node.getComponent(cc.RichText).lineHeight

                this.parserText(dt, node)
                break
            case 'message_shadow':
                dt.y = node.y
                dt.width = node.width
                dt.height = node.height

                if (!dt.label) {
                    dt.label = {}
                }
                dt.label.fontSize = node.getComponent(cc.RichText).fontSize
                dt.label.maxWidth = node.getComponent(cc.RichText).maxWidth
                dt.label.lineHeight = node.getComponent(cc.RichText).lineHeight

                this.parserText(dt, node)

                break
        }

    },
    parserText(dt, node) {
        if (!node.getComponent(MultiLanguage)) {
            node.addComponent(MultiLanguage)
        }
        if (node.getComponent(MultiLanguage)) {
            let arr = node.getComponent(MultiLanguage).supportList
            if (arr.length == 0) {
                let lga = ['en', 'de', 'es', 'fr']
                lga.forEach(key => {
                    let it = new LanguageItem()
                    it.language = key
                    if (node.getComponent(cc.Label)) {
                        it.labelStr = node.getComponent(cc.Label).string
                    }
                    if (node.getComponent(cc.RichText)) {
                        it.labelStr = node.getComponent(cc.RichText).string
                    }
                    arr.push(it)
                })
                node.getComponent(MultiLanguage).supportList = arr
            } else {

                arr.forEach(it => {

                    if (it.labelStr == '') {
                        if (node.getComponent(cc.Label)) {
                            it.labelStr = node.getComponent(cc.Label).string
                        }
                        if (node.getComponent(cc.RichText)) {
                            it.labelStr = node.getComponent(cc.RichText).string
                        }

                    }
                })
            }

            arr.forEach(element => {
                if (!dt.label.string) dt.label.string = {}
                dt.label.string[element.language] = element.labelStr
            });

        }
    },
});
