const ContentModel = require("ContentModel")
cce.Window({

    statics: {
        windowPath: "Shop/ShopBuySucessWindow",
    },

    properties: {
        rewardNodeParent:       cc.Node,
        rewardNode:       cc.Node,
        SpineTop:       cc.Node,
    },
    
    onShow (showParams) {
        this.data= showParams.rewards
        console.log("购买成功",this.data);
        this.playTopSpine()
        this.initNode()
    },
   
    findNodeByName(root, nodeName) {
        if (!root) return null
        if (root.name === nodeName) return root

        for (let i = 0; i < root.children.length; i++) {
            let found = this.findNodeByName(root.children[i], nodeName)
            if (found) return found
        }
        return null
    },

    playTopSpine() {
        let spineNode = this.SpineTop
        if (!spineNode) return

        let skeleton = spineNode.getComponent(sp.Skeleton)
        if (!skeleton) return

        if (skeleton.setCompleteListener) {
            skeleton.setCompleteListener(null)
        }

        let entry = null
        try {
            entry = skeleton.setAnimation(0, "show", false)
        } catch (e) {
            skeleton.setAnimation(0, "idel", true)
            return
        }

        if (!entry) {
            skeleton.setAnimation(0, "idel", true)
            return
        }

        if (skeleton.setCompleteListener) {
            skeleton.setCompleteListener(() => {
                if (!cc.isValid(this.node) || !cc.isValid(spineNode)) return
                skeleton.setCompleteListener(null)
                skeleton.setAnimation(0, "idel", true)
            })
        }
    },
    initNode(){
        let rewards=Game.Content.FromContents(this.data)
        rewards.forEach(reward => {
            let reward_node = cc.instantiate(this.rewardNode)
            reward_node.parent = this.rewardNodeParent
            reward_node.active = true
            reward_node.getComponent(ContentModel).show(reward)
        });
    },
    onClose() {
        let spineNode = this.findNodeByName(this.node, "SpineTop")
        let skeleton = spineNode && spineNode.getComponent(sp.Skeleton)
        if (skeleton && skeleton.setCompleteListener) {
            skeleton.setCompleteListener(null)
        }
    },
    callClose() {
        UIRoot.instance.openChildWindow("ShopWindow")
        this.closeAnim()
    },

});
