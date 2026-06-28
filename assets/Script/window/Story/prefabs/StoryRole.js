cc.Class({
    extends: cc.Component,

    properties: {
        levelNode:cc.Node,
        nameLab:cc.Label
    },


    start () {
    },
    init(){
        //5中状态
        for (let i = 1; i < 6; i++) {
            const element = this.levelNode.node.getChildByName(i+"");
            element.node.active = false;
            if(this.roleMeta.EType()==i){
                element.node.active = true;
            }
        }
        this.nameLab.string = GameKit.i18n.sel(this.roleMeta.Name());
    },

    showInfo(data){
        //this.storyMeta
        this.meta = data;
        this.roleMeta = this.meta.GetRoleMeata(this.meta.EId())
        this.init();
        
    }
});
