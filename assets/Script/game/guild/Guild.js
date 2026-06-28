//军团类
const i18n = require('i18n')

class Guild {

    constructor () {
        this.data = {
            legionId: 0,//军团id
            legionName:"",//军团名称
            legionBadge:"",//军团徽章
            legionExplain:"",//军团说明
            legionType:0,//军团类型
            legionDemand:0,//军团需求星星数
            legionStarsNumber:0,//军团需求星星数
            legionLevel:1,//军团等级
            legionNumber:[],//军团人数列表 [userId1,userId2...] userId1:默认下标为0的是团长
            establishEstablish:0,//军团创建时间
            legionSearchBadge:""//军团字符串ID
        }
        this.guildInfo = {}       //好友信息
    }

    //更新数据
    updateData(msg) {
        if (msg == null) return
        let data = msg
        for (let key in data) {
            this.data[key] = data[key]
        }
        return this
    }

    //获得数据
    getData() {
        let da = {}
        for (let key in this.data) {
            da[key] = this.data[key]
        }
        return da
    }

    //设置某项数据
    setData(key, value) {
        this.data[key] = value
        return this
    }
    //自己是否军团长
    isGuildMaster() {
        return this.data.legionNumber.length>0&&(Game.SUser.UserId()==this.data.legionNumber[0]);
    }
    //返回军团data
    //军团ID
    GuildId(){
        return this.data.legionId
    }
    GuildName(){
        return this.data.legionName
    }
     GuildlegionSearchBadge(){
        return this.data.legionSearchBadge
    }
    //军团徽章
    GuildBadge(){
        return this.data.legionBadge;
    }
    //军团需求星星
    GuildNeedStars(){
        return this.data.legionDemand;
    }
    //军团类型
    GuildLegionType(){
        return this.data.legionType;
    }
    //军团类型
    GuildlegionExplain(){
        return this.data.legionExplain;
    }
    //检查字符串
    CheckStr(str){
        return RegExp(/^([A-Z]|[a-z]|[\d]|[\s*]|[-,.?:;'"!`])*$/).test(str)
       // [-,.?:;'"!`]|(-{2})|(/.{3})|(/(/))|(/[/])|({})
     }
     getCurBossHp(){
        return this.data.legionBoss?this.data.legionBoss.bossHp:0;
     }
     getActivityActive(){
        return this.data.legionBoss
     }
     getBossRankData(){
        return this.data.legionBoss?this.data.legionBoss.bossRank:[];
     }
}

Guild.TEAMTYPE={
    OPEN:0,
    CLOSED:1
}
/**
 * 军团创建类型
 */
 Guild.CREATETYPE={
    CREATE:0,
    EDITOR:1
}
/**
 * 创建公会所需金币
 */
 Guild.CREATE_Money = 50000000
//  默认一级成员数
 Guild.MembersCount = {
     Lv1:30,
     Lv2:50
 }
 //  默认一级AP协助10-每次2点,15点,每次获得3点
 Guild.APMax = {
     Lv1:10,
     Lv2:15
 }
 /**
  * 徽章资源
  */
 Guild.Badge = []
 //功能数据
 Guild.msgList = {};
 Guild.askList = {};
 Guild.ApLimtTime = 12*60*60;
 Guild.CarLimtTime = 12*60*60;
global.Game.Guild = Guild