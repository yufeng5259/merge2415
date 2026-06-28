import { sel } from "../../GameKit/i18n/i18n"

const { ccclass, property, executeInEditMode } = cc._decorator
const UIWindow = require("UIWindow")
@ccclass
export default class OtherPlayerWindow extends UIWindow{
    static windowPath = "Friends/OtherPlayerWindow"
    @property(require("UserInfoModel"))
    userInfoModel = null

    @property(cc.Node)
    userFb = null
    @property(cc.Label)
    userId = null
    @property(cc.Label)
    userMapId = null
    @property(cc.Node)
    userInfoNode = null
    @property(cc.Node)
    btnClose = null
    onShow(showParams){
        this.userInfo = showParams;
        this.userInfoNode.active =false;
        this.btnClose.active = false;
        this.enterA = this.node.getComponent("EnterCloseAnim");
        this.enterA.e_playAwake = false;
        var uid = this.userInfo.UserId()
        var req = SR.SRVillage.getPeopleUserVillage(uid);
        req.SetCallBack((res) => {
            let vil = new Game.UserVillage(uid);
            vil.updateData(res.userVillage);
            this.userInfo.updateData({star: res.star});

            this.showCallBack(vil);
        });
        req.Send();

        this.userInfoModel.show(this.userInfo)
    }
    showCallBack(showParams){
        // console.log(showParams);
        this.villageInfo = showParams;

        this.userMapId.string = this.villageInfo.MapId();

        this.userInfoModel.show(this.userInfo)
        if (this.enterA) {
            this.enterA.e_playAwake = true;
            this.enterA.enterAnim(()=>{
                this.userInfoNode.active = true;
                this.btnClose.active = true;
            })
        } else {
            this.userInfoNode.active = true;
            this.btnClose.active = true;
        }
    }
    close_window(){
        this.closeAnim(()=>{
            // console.log("windowClose");
        })
    }
}
