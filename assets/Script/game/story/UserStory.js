//大地图数据管理
class UserStory {

    constructor (userId) {
        this.data = {
            userId: userId,
        }
        this._talkData={}
    }

    //更新数据
    updateData(data) {
        for (var key in data) {
            this.data[key] = data[key]
        }
        return this
    }

    //获得数据
    getData() {
        let data = {}
        for (var key in this.data) {
            data[key] = data[key]
        }
        return data
    }

    //设置某项数据
    setData(key, value) {
        this.data[key] = value
        return this
    }
    //初始化数据
    initData(data,typeKey){
        //Meta.MetaType.MapStory
        let metaData = {};
        typeKey = Meta.MetaType.MapStory+typeKey
        metaData[typeKey] = {};
        let rawData = data;
        let keys = rawData.keys;
        if (keys) {
            for (let kid in rawData) {
                if (kid != "keys") {
                    let id = kid;
                    metaData[typeKey][id] = {}
                    for (let i = 0; i < keys.length; i++) {
                        metaData[typeKey][id][keys[i]] = rawData[kid][i]
                    }
                }
            }
        }
        Meta.MetaManager.InitTypeStoryData(typeKey,Meta.MapStoryMeta.MakeEntity,metaData[typeKey]);
    }
    //加载剧情
    getStoryPortal(){
        let portal = G.GameConfig.storyPortal
        if (G.GameConfig.GAME_TEST === true) {
            portal = "resources://res/Story/mapstory/mapstory"
        }
        return portal
    }
    getStoryUrl(bid){
        let portal = this.getStoryPortal()
        return portal + bid + ".txt"
    }
    loadStory(url,bid,callback){
        if(Meta.MetaManager.GetMetas(Meta.MetaType.MapStory+bid)){
            console.log("story loaded",bid);
            if(callback)callback(true)
            return
        }
        
        url = this.getStoryUrl(bid)
        let portal = this.getStoryPortal()
        if (portal && portal.indexOf("resources://") === 0) {
            this.loadLocalStory(url, bid, callback)
            return
        }

        let req = null
        if (portal.contains("//10.0.") || portal.contains("//192.168.") || portal.contains("127.0.0.1") || portal.contains("//localhost")) {
            req = new GameKit.NetRequest(url)
            req.SetSilence(true)
            req.SetCallBack(function(res) {
                if(callback)callback(true)
            }.bind(this))
        } else {
            req = new GameKit.DownloadRequest(url)
            req.SetCallBack(function(_res) {
                try {
                    let res = JSON.parse(_res)
                    Game.SUserStory.initData(res,bid);
                    if(callback)callback(true)
                } catch(e) {
                    if(callback)callback(false)
                    Logs.Error("story JSON.parse error", url)
                    return
                }
            }.bind(this))
        }
        req.SetErrorCallBack(function(res) {
            if(callback)callback(false)
            Logs.Error("load story data error", url)
        }.bind(this))
        req.Send()
    }
    loadLocalStory(url,bid,callback){
        let resName = url.replace("resources://", "")
        resName = resName.replace(/\.(txt|json)$/i, "")
        cce.loadRes(resName, cc.TextAsset, function(err, asset) {
            if (err || !asset) {
                if(callback)callback(false)
                Logs.Error("load local story data error", url)
                return
            }
            try {
                let text = asset.text || asset.toString()
                let res = JSON.parse(text)
                Game.SUserStory.initData(res,bid);
                if(callback)callback(true)
            } catch(e) {
                if(callback)callback(false)
                Logs.Error("local story JSON.parse error", url)
            }
        }.bind(this))
    }
    //获得历史所有对话
    getContenListAll(bid){
        var obj = Meta.MetaManager.GetMetas(Meta.MetaType.MapStory+bid);
        var list = []
        for(var i in obj){
            let element = obj[i];
            list.push(element);
        }
        return list;
    }
    //获得历史到至今对话
    getContenListNow(m,b,l){
        
    }
    //获得剧情对话
    getContentList(m,b,l,s){
        let storyIds = this.getStoryBlIds(b, l, s);
        let key = m+"_"+storyIds.join("|");
        let bid = m+"_"+b;
        if(!this._talkData.Clist){
            this._talkData.Clist={}
        }
        if(this._talkData.Clist[key]){
            return this._talkData.Clist[key];
        }
        this._talkData.Clist[key] = [];
        var obj = Meta.MetaManager.GetMetas(Meta.MetaType.MapStory+bid);

        for(var i in obj){
            let element = obj[i];
            if(storyIds.indexOf(element.BlID()) >= 0){
                this._talkData.Clist[key].push(element);
            }
        }
        // if(!Game.SUserMap.IsFullLevel(bid)){
        //     this._talkData.Clist[key].push()
        // }
        return this._talkData.Clist[key];
    }
    getStoryBlIds(b,l,s){
        let baseId = b+"_"+l
        let ids = []
        let hasStage = s != null && s !== ""
        if (hasStage) {
            let stage = Number(s)
            if (isNaN(stage)) stage = s
            ids.push(baseId+"_"+stage)
            if (stage === 0) ids.push(baseId)
        } else {
            ids.push(baseId)
            ids.push(baseId+"_0")
        }
        return ids
    }
}

global.Game.UserStory = UserStory

