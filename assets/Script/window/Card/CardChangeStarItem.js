cce.Window({
    //具体兑换的卡牌
    extends: cc.Component,

    properties: {
        sp_border_normal: cc.Sprite,
        sp_border_golden: cc.Sprite,
        sp_border_subject:cc.Node,

        sp_card: cc.Sprite,
        label_name: cc.Label,
        
        sp_title_bg: cc.Sprite,
        layout_rare: cc.Node,
        
        label_more_count: cc.Label,
        label_more_sprite:cc.Sprite,

        //选取进度条
        ProgressBar : cc.Sprite,
        //进度条Label
        ProgressBarLabel:  cc.Label,
        //加减按钮
        AddButton : cc.Node,
        SubtractButton: cc.Node,

        CardTradeWindwo:require("CardTradeWindow")
    },

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {},

    start () {

    },
    show(id,num){        
        this.CardNum = 0
        this.id = id
        this.card_meta = Meta.MetaManager.GetMeta(Meta.MetaType.Card, id)
        this.set_meta = Meta.MetaManager.GetMeta(Meta.MetaType.CardSets, this.card_meta.SetId())
        this.show_border()
        this.show_card()
        this.show_name()
        this.show_bg_title()
        this.show_rare()
        this.updatePanel()
        this.onSetCardNum(num)
    },
    //卡牌边框
    show_border() {
        let f = this.card_meta.Golden()
        if (this.sp_border_normal) { this.sp_border_normal.active = !f }
        if (this.sp_border_golden) { this.sp_border_golden.active = f }
        if(this.set_meta.IsActivityCard()){
            if(!f){
                if(this.sp_border_subject){this.sp_border_subject.active=true}
                if(this.sp_border_subject_f){this.sp_border_subject_f.active=true}
                if (this.sp_border_normal) { this.sp_border_normal.active = false }
            }else{
                if(this.sp_border_subject){this.sp_border_subject.active=false}
                if(this.sp_border_subject_f){this.sp_border_subject_f.active=false}
            }
            
        }else{
            if(this.sp_border_subject){this.sp_border_subject.active=false}
            if(this.sp_border_subject_f){this.sp_border_subject_f.active=false}
        }
    },
    show_card() {
        if (!this.sp_card) { return }
        if (!this.spf_reset_card) { this.spf_reset_card = this.sp_card.spriteFrame }
        const f = () => {
            let resName = `${"Card/"}${this.set_meta.Res()}/${this.card_meta.Index()}`
            cce.loadRes(resName, cc.SpriteFrame, (err, res) => {
                if (!err && this.sp_card && res._resName == resName) {
                    this.sp_card.spriteFrame = res
                }
            })
        }
        cce.releaseSpriteFrame(this.sp_card)
        this.sp_card.spriteFrame = this.spf_reset_card // 初始化
        if(this.set_meta.IsActivityCard()){
            //限时卡片的默认底图
            if(CommonAssets.instance.cardLimitSkinAssets.cardDiBg){
                this.sp_card.spriteFrame=CommonAssets.instance.cardLimitSkinAssets.cardDiBg
            }
        }
        Game.SUserCard.HaveCard(this.card_meta.Id()) && f()        
    },

    show_name() {
        if (!this.label_name){ return }
        this.label_name.string = `${this.card_meta.Name()}`
    },

    show_bg_title() {
        if (!this.sp_title_bg) { return }
        if (!this.spf_reset_title_bg) { this.spf_reset_title_bg = this.sp_title_bg.spriteFrame }
        const f = () => {
            cce.loadRes(`${"Card/common/card-bg"}_${this.set_meta.Color()}`, cc.SpriteFrame, (err, res) => {
                cce.releaseSpriteFrame(this.sp_title_bg, res)
                if (!err && this.sp_title_bg) {
                    this.sp_title_bg.spriteFrame = res
                }
            })
        }
        this.sp_title_bg.spriteFrame = this.spf_reset_title_bg // 初始化
        Game.SUserCard.HaveCard(this.card_meta.Id()) && f()        
    },
    show_rare() {
        if (!this.layout_rare) { return }
        this.layout_rare.node.children.forEach((node, index) => {
            node.active = index < this.card_meta.Rare()
        })        
    },
    //初始面板展示
    updatePanel(){        
        this.count_check = Game.SUserCard.CardNum(this.card_meta.Id())-1
        this.ProgressBarLabel.string = `${this.CardNum}/${this.count_check}`
        this.ProgressBar.fillRange = this.CardNum/this.count_check

        this.SubtractButton.node.active = !(this.CardNum <= 0)
        this.AddButton.node.active = !(this.count_check <= this.CardNum)
        this.set_grey(this.node,1)
    },

    //卡牌增加按钮
    onAddButton(){
        if (this.count_check <= this.CardNum) return  
        this.CardTradeWindwo.onManuallyClick()
        this.onSetCardNum(1)        
        this.CardTradeWindwo.onManualSelect(1,this.id)
    },
    //卡牌减少按钮
    onSubtractButton(){        
        if (this.CardNum <= 0) return  
        this.CardTradeWindwo.onManuallyClick()
        this.onSetCardNum(-1)        
        this.CardTradeWindwo.onManualSelect(-1,this.id)
    },

    //通知trade界面记录更改
    onSetCardNum(num)
    {
        this.CardNum += num
        this.ProgressBarLabel.string = `${this.CardNum}/${this.count_check}`
        this.ProgressBar.fillRange = this.CardNum/this.count_check        
        this.SubtractButton.node.active = !(this.CardNum <= 0)
        this.AddButton.node.active = !(this.count_check<= this.CardNum)

        if (this.CardNum <= 0) 
            this.set_grey(this.node,1)
        else
            this.set_grey(this.node,0)
    },

    set_grey(node, state)
    {//图片置灰（0置灰，1正常）
        var s = node.getComponentsInChildren(cc.Sprite);
        for(var i = 0; i < s.length; i++)
        {
            s[i].setState(state);
        }
    }
});