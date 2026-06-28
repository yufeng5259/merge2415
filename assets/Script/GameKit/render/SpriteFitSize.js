//保持长宽比

var ratioType = cc.Enum({
    // free: 0,
    width: 1,
    height: 2,
    box:3
})

var SpriteFitSize = cc.Class({
    extends: cc.Component,
    requiresComponent: cc.Sprite,

    properties: {
        type: {
            default: ratioType.box,
            type: ratioType,
        },
        maxSize:{
            default:cc.v2(),
            type:cc.v2,
            animatable: false,
            notify: function () {
                this.updateSize()
            }
        },
        do:{
            get() {
                return false
            },
            set(v) {
                CC_EDITOR && this.updateSize()
            }
        }
    },

    editor: {
        executionOrder: -1,
        executeInEditMode: true
    },

    start () {
        if (this.inited) return
        this.sprite = this.getComponent(cc.Sprite)
        this.spriteFrame = this.sprite.spriteFrame

        // console.log(this.spriteFrame);
        
        this.inited = true
        if(CC_EDITOR)return;
        this.updateSize()
    },
    lateUpdate (dt) {
        if (!this.sprite) return;
        
        // 检查 spriteFrame 是否变化
        if (this.sprite.spriteFrame !== this.spriteFrame) {
            this.spriteFrame = this.sprite.spriteFrame;
            this.updateSize();
            return;
        }

        // if (!this.isSizeMatched()) {
        //     this.updateSize();
        // }
    },
    isSizeMatched(){
        let targetSize = this.getTargetSize();
        if (!targetSize) return true;

        return Math.abs(this.node.width - targetSize.x) < 0.01
            && Math.abs(this.node.height - targetSize.y) < 0.01;
    },
    getTargetSize(){
        if(!this.inited)return null;
        if(!this.spriteFrame)return null;
        

        var originalWidth = this.spriteFrame._originalSize.width;
        var originalHeight = this.spriteFrame._originalSize.height;
        if(originalWidth <= 0 || originalHeight <= 0) return null;

        let maxWidth=this.maxSize.x;
        let maxHeight=this.maxSize.y;
        let scale=1;

        if(this.type === ratioType.width){
            scale=maxWidth/originalWidth;
            return cc.v2(originalWidth*scale*this.node.scaleX, originalHeight*scale*this.node.scaleY);
        }else if(this.type === ratioType.height){
            scale=maxHeight/originalHeight;
            return cc.v2(originalWidth*scale*this.node.scaleX, originalHeight*scale*this.node.scaleY);
        }else if(this.type === ratioType.box){
            if(maxWidth <= 0 && this.node.parent) {
                maxWidth = this.node.parent.width;
            }
            if(maxHeight <= 0 && this.node.parent) {
                maxHeight = this.node.parent.height;
            }
            if(maxWidth <= 0) {
                maxWidth = this.node.width;
            }
            if(maxHeight <= 0) {
                maxHeight = this.node.height;
            }

            var scaleX = maxWidth / originalWidth;
            var scaleY = maxHeight / originalHeight;
            scale = Math.min(scaleX, scaleY);
            return cc.v2(originalWidth * scale*this.node.scaleX, originalHeight * scale*this.node.scaleY);
        }

        return null;
    },
    updateSize(){
        if(!this.inited)return;
        if(!this.spriteFrame)return;
        
        
        // 获取原始 sprite 尺寸
        var originalWidth = this.spriteFrame.getRect().width;
        var originalHeight = this.spriteFrame.getRect().height;
        if(originalWidth <= 0 || originalHeight <= 0) return;
        let maxWidth=this.maxSize.x;
        let maxHeight=this.maxSize.y;
        let scale=1;
        
        if(this.type === ratioType.width){
            scale=maxWidth/originalWidth;
            this.node.width = originalWidth*scale*this.node.scaleX;
            this.node.height = originalHeight*scale*this.node.scaleY;
        }else if(this.type === ratioType.height){
            scale=maxHeight/originalHeight;
            this.node.width = originalWidth*scale*this.node.scaleX;
            this.node.height = originalHeight*scale*this.node.scaleY;
        }else if(this.type === ratioType.box){
            // box 类型：按 maxSize 尺寸等比缩放，确保不超过 maxSize
            // 如果 maxSize 为 0，使用父节点的尺寸
            if(maxWidth <= 0 && this.node.parent) {
                maxWidth = this.node.parent.width;
            }
            if(maxHeight <= 0 && this.node.parent) {
                maxHeight = this.node.parent.height;
            }
            // 如果仍然为 0，使用当前节点尺寸
            if(maxWidth <= 0) {
                maxWidth = this.node.width;
            }
            if(maxHeight <= 0) {
                maxHeight = this.node.height;
            }
            
            // 计算缩放比例，取较小的值确保两个方向都不超过 maxSize
            var scaleX = maxWidth / originalWidth;
            var scaleY = maxHeight / originalHeight;
            scale = Math.min(scaleX, scaleY);
            
            // 等比缩放
            this.node.width = originalWidth * scale*this.node.scaleX;
            this.node.height = originalHeight * scale*this.node.scaleY;
        }
    }
});
